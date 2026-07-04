import * as djwt from "https://deno.land/x/djwt@v2.4/mod.ts";
import { Client } from "https://deno.land/x/postgres/mod.ts";
import { dbuser } from "./dbuser.js";
import sodium from "https://deno.land/x/sodium/basic.ts";
import {secretKey, algorithm} from "./jwt_parameters.js";

await sodium.ready;

const dbclient = new Client(dbuser);
await dbclient.connect();





//sends authentication cookie to the client
export async function sendAuthCookie(context) {
	const creds = JSON.parse(await context.request.body().value);
	console.log(await creds);
	const test_username = await creds.username;
	const test_password = await creds.password;
	const cred_db_query = `SELECT id, username, password FROM users WHERE username='${test_username}'`;
	
	const results = await dbclient.queryObject(cred_db_query);
	
	if (results.rows.length != 1) {
		console.log("error find user");
	} else {
		console.log("welcome");
		const password_matches = sodium.crypto_pwhash_str_verify(results.rows[0].password, test_password,);
		if (!password_matches) {
			console.log("wrong password");
		} else {
			console.log("login successful");
			const authInfo = {username: results.rows[0].username, id: results.rows[0].id,} 
			const jwt = await djwt.create(
				{ alg: algorithm, typ: "JWT" }, 
				{
					exp: djwt.getNumericDate(600), // set it to expire in 10 minutes
					auth: authInfo,            
				},
			secretKey,
			);
			
			await context.cookies.set("jwt", jwt, { sameSite: "strict" });
			context.response.body = "set";
		}
	}
}
//instructs the client to display a member version of the front page if authentication succeeds otherwise instructs the client to display general public facing page
export async function getFrontPageData(context) {
	
try {
	const jwt = await context.cookies.get("jwt");
console.log(await jwt);
const payload = await djwt.verify(jwt, secretKey, algorithm);
console.log(payload.auth.id);


    
	const logged_in_user = payload.auth.id;
	const fill_data = await dbclient.queryObject(`SELECT links.id, links.link, links.title, links.status_of_hidden, links.posting_user_id, users.username AS posting_user, users.catpoints, c.rating AS currently_loggedin_user_rating, CAST(AVG(b.id) AS INTEGER) AS rating_count
FROM links
LEFT JOIN users ON links.posting_user_id = users.id
LEFT JOIN ratings b ON links.id = b.link_id
LEFT JOIN ratings c ON links.id = c.link_id AND c.rating_user_id = ${logged_in_user}
WHERE links.status_of_hidden = FALSE OR posting_user_id = ${logged_in_user}
GROUP BY links.id, links.link, links.posting_user_id, users.catpoints, posting_user, c.rating
ORDER BY rating_count ASC`
);

const response_info = {logged_in_user: logged_in_user, info: await fill_data.rows}
console.log(response_info);
context.response.body = response_info;

    
  
  

} catch {
	const fill_data = await dbclient.queryObject(`SELECT links.id, links.title, links.link, links.status_of_hidden, links.posting_user_id, users.username AS posting_user, users.catpoints, CAST(AVG(b.id) AS INTEGER) AS rating_count
FROM links
LEFT JOIN users ON links.posting_user_id = users.id
LEFT JOIN ratings b ON links.id = b.link_id
WHERE links.status_of_hidden = FALSE
GROUP BY links.id, links.link, links.posting_user_id, users.catpoints, posting_user
ORDER BY rating_count ASC`);
const response_info = {logged_in_user: "none", info: await fill_data.rows}
	context.response.body = response_info;
}
}

export async function insertNewLink(context) {
	try {
		const jwt = await context.cookies.get("jwt");
		console.log(await jwt);
		const payload = await djwt.verify(jwt, secretKey, algorithm);
		//console.log(payload.auth.id);
		const info_for_db = JSON.parse(await context.request.body().value);
		


		const send_to_db = await dbclient.queryObject(`INSERT INTO links (title, link, posting_user_id) VALUES ('${info_for_db.title}', '${info_for_db.link}', ${payload.auth.id});`);
		context.response.body = "inserted";
	} catch {
		context.response.body = "failedauth";
	}
}

export async function insertNewRating(context) {
	try {
		const jwt = await context.cookies.get("jwt");
		console.log(await jwt);
		const payload = await djwt.verify(jwt, secretKey, algorithm);
		
		const info_for_db = JSON.parse(await context.request.body().value);
		const test = await dbclient.queryObject(`SELECT id FROM ratings WHERE link_id = ${info_for_db.linkid} AND rating_user_id = ${payload.auth.id}`);
		if (test.rows.length > 0) {
			const send_to_db = await dbclient.queryObject(`UPDATE ratings SET rating = ${info_for_db.rating} WHERE link_id = ${info_for_db.linkid} AND rating_user_id = ${payload.auth.id}`);
		} else if (test.rows.length == 0) {
			const send_to_db = await dbclient.queryObject(`INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (${info_for_db.rating}, ${info_for_db.linkid}, ${payload.auth.id})`);
		}
		
		
		const number_of_positives = await dbclient.queryObject(`SELECT CAST(COUNT(ratings.id) AS INTEGER)
FROM ratings
JOIN links ON ratings.link_id = links.id
WHERE links.posting_user_id = ${info_for_db.posting_user_id} AND ratings.rating > 3;`);




const number_of_negatives = await dbclient.queryObject(`SELECT CAST(COUNT(ratings.id) AS INTEGER)
FROM ratings
JOIN links ON ratings.link_id = links.id
WHERE links.posting_user_id = ${info_for_db.posting_user_id} AND ratings.rating < 3;`);



const new_catpoints = 100 + 5 * await number_of_positives.rows[0].count - 5 * await number_of_negatives.rows[0].count;


const update_catpoints = dbclient.queryObject(`UPDATE users SET catpoints = ${new_catpoints} WHERE id = ${info_for_db.posting_user_id}`);



		
		context.response.body = "ok";
	} catch (ex) {
		console.log(ex);
		context.response.body = "failedauth";
	}
}


export async function hideLink(context) {
	try {
		const jwt = await context.cookies.get("jwt");
		console.log(await jwt);
		const payload = await djwt.verify(jwt, secretKey, algorithm);
		
		const info_for_db = JSON.parse(await context.request.body().value);
		


		const send_to_db = await dbclient.queryObject(`UPDATE links SET status_of_hidden = true WHERE id = ${info_for_db.link_to_hide}`);
		context.response.body = "ok";
	} catch {
		context.response.body = "failedauth";
	}
}

export async function createNewUser(context) {
	try {
		const creds = JSON.parse(await context.request.body().value);
		console.log(await creds);
		const test_username = await creds.username;
		const test_password = await creds.password;
		const password_to_insert = sodium.crypto_pwhash_str(test_password,
	    sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE,
	    sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE);

		const cred_db_query = `INSERT INTO users (username, password, catpoints) VALUES ('${test_username}', '${password_to_insert}', 100)`;
		
		const results = await dbclient.queryObject(cred_db_query);
		context.response.body = "ok";
		} catch (ex) {
			console.log(ex);
			context.response.body = "failed";
		}
}
//server side of unhiding a link, authenticates requests and then sends the query to the database
export async function unhideLink(context) {
	try {
		const jwt = await context.cookies.get("jwt");
		console.log(await jwt);
		const payload = await djwt.verify(jwt, secretKey, algorithm);
		//console.log(payload.auth.id);
		const info_for_db = JSON.parse(await context.request.body().value);
		


		const send_to_db = await dbclient.queryObject(`UPDATE links SET status_of_hidden = false WHERE id = ${info_for_db.link_to_unhide}`);
		context.response.body = "ok";
	} catch (ex) {
		console.log(ex);
		context.response.body = "failedauth";
	}
}