console.log("it front works");
var current_user;
displayGlobalFrontPage();
async function displayGlobalFrontPage() {
	document.body.innerHTML = `<div id="list_of_links"></div>`;
	var list_of_links = document.getElementById("list_of_links");
	page_data = await fetch("/frontpagedata");
	
	var page_data_text = await page_data.text();
	var page_data_object = JSON.parse(page_data_text);
	console.log(page_data_object);
	if (page_data_object.logged_in_user != "none") {
		current_user = page_data_object.logged_in_user;
		for (const link_item of page_data_object.info) {
			var single_link = document.createElement("div");
			var clickable_link = document.createElement("a");
			clickable_link.setAttribute("href", link_item.link);
			clickable_link.setAttribute("data-linkid", link_item.id);
			clickable_link.textContent = link_item.title;
			
			var posting_user_name = document.createElement("p");
			posting_user_name.textContent = link_item.posting_user;
			var catpoints = document.createElement("p");
			catpoints.textContent = link_item.catpoints;
			var rating_count = document.createElement("p");
			rating_count.textContent = link_item.rating_count;
			single_link.append(clickable_link);
			single_link.append(posting_user_name);
			single_link.append(catpoints);
			single_link.append(rating_count);
			if (page_data_object.logged_in_user != "none") {
				for (var i = 1; i < 6; i++) {
					console.log("test lloop");
					var rating_button = document.createElement("button");
					rating_button.textContent = i;
					rating_button.setAttribute("data-linkid", link_item.id);
					rating_button.setAttribute("data-posting_user_id", link_item.posting_user_id);
					rating_button.setAttribute("data-catpoints", link_item.catpoints);
					if (i == link_item.currently_loggedin_user_rating) {
						rating_button.disabled = true;
					} else {
						rating_button.addEventListener("click", sendRating);
					}
					single_link.append(rating_button);
				}
			} 
			
			if (link_item.posting_user_id == page_data_object.logged_in_user) {
				var hide_button = document.createElement("button");
				if (link_item.status_of_hidden == false) {
					hide_button.textContent = "Hide link";
					hide_button.addEventListener("click", hideLink);
				}
				else if (link_item.status_of_hidden == true) {
					hide_button.textContent = "Unhide link";
					hide_button.addEventListener("click", unhideLink);
				}
				hide_button.setAttribute("data-linkid", link_item.id);
				single_link.append(hide_button);
			}
				
			document.getElementById("list_of_links").append(single_link);
		
		}
		create_link_button=document.createElement("button");
		create_link_button.addEventListener("click", displayPostNewLinkPage);
		create_link_button.textContent = "Share new link";
		create_link_button.setAttribute("id", "create_link_button");
		document.body.appendChild(create_link_button);
		var go_to_favourites = document.createElement("button");
		go_to_favourites.textContent = "Go to my favourites";
		go_to_favourites.addEventListener("click", displayFavourites);
		document.body.appendChild(go_to_favourites);
	
	}

	else {
		document.body.innerHTML =``;
		var go_to_login_page=document.createElement("button");
		go_to_login_page.textContent = "Go to login";
		go_to_login_page.addEventListener("click", displayLoginPage);
		document.body.append(go_to_login_page);
		var go_to_createuser=document.createElement("button");
		go_to_createuser.textContent = "Create account";
		go_to_createuser.addEventListener("click", displayCreateUserPage);
		document.body.append(go_to_createuser);
		var linkdiv = document.createElement("div");
		linkdiv.setAttribute("id", "list_of_links");
		document.body.append(linkdiv);
		for (const link_item of page_data_object.info) {
			var single_link = document.createElement("div");
			var clickable_link = document.createElement("a");
			clickable_link.setAttribute("href", link_item.link);
			clickable_link.setAttribute("data-linkid", link_item.id);
			clickable_link.textContent = link_item.title;
			var posting_user_name = document.createElement("p");
			posting_user_name.textContent = link_item.posting_user;
			var catpoints = document.createElement("p");
			var rating_count = document.createElement("p");
			rating_count.textContent = link_item.rating_count;
			catpoints.textContent = link_item.catpoints;
			single_link.append(clickable_link);
			single_link.append(posting_user_name);
			single_link.append(catpoints);
			single_link.append(rating_count);
			console.log(single_link);
			linkdiv.append(single_link);
		}
		
	}
}

async function displayFavourites() {
	document.body.innerHTML = `<h1>My Favourites</h1><div id="list_of_links"></div>`;
	var list_of_links = document.getElementById("list_of_links");
	page_data = await fetch("/frontpagedata");
	
	var page_data_text = await page_data.text();
	var page_data_object = JSON.parse(page_data_text);
	console.log(page_data_object);
		current_user = page_data_object.logged_in_user;
		for (const link_item of page_data_object.info) {
			if (link_item.currently_loggedin_user_rating > 2) {
			var single_link = document.createElement("div");
			var clickable_link = document.createElement("a");
			clickable_link.setAttribute("href", link_item.link);
			clickable_link.setAttribute("data-linkid", link_item.id);
			clickable_link.textContent = link_item.title;
			
			var posting_user_name = document.createElement("p");
			posting_user_name.textContent = link_item.posting_user;
			var catpoints = document.createElement("p");
			catpoints.textContent = link_item.catpoints;
			var rating_count = document.createElement("p");
			rating_count.textContent = link_item.rating_count;
			single_link.append(clickable_link);
			single_link.append(posting_user_name);
			single_link.append(catpoints);
			single_link.append(rating_count);
			document.getElementById("list_of_links").append(single_link);
			}
		}
		var go_to_main = document.createElement("button");
		go_to_main.textContent = "Go back to main page";
		go_to_main.addEventListener("click", displayGlobalFrontPage);
		document.body.appendChild(go_to_main);
	
}



async function getAuthToken() {
	var passwordinput = document.getElementById("password");
	var usernameinput = document.getElementById("username");
	
	const to_send = {username:usernameinput.value, password:passwordinput.value};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/login", {
    method: "POST", 
    mode: "cors", 
    cache: "no-cache", 
    credentials: "same-origin",
    headers: {
      "Content-Type": "text/plain",
      
    },
    redirect: "follow", 
    referrerPolicy: "no-referrer", 
    body: send_text, 
  });
displayGlobalFrontPage();
}


function displayLoginPage() {
	document.body.innerHTML = `<p>Username:</p><textarea id="username"></textarea>
	<p>Password</p><textarea id="password"></textarea><button id="submit">Submit</button>`;
	var submitbutton = document.getElementById("submit");
	submitbutton.addEventListener("click", getAuthToken);
}

async function sendRating(evt) {
	
	var linkid = evt.target.getAttribute("data-linkid");
	var rating = parseInt(evt.target.textContent);
	var posting_user_id = evt.target.getAttribute("data-posting_user_id");
	const to_send = {linkid:linkid, rating:rating, posting_user_id:posting_user_id};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/newrating", {
    method: "POST", 
    mode: "cors", 
    cache: "no-cache", 
    credentials: "same-origin", 
    headers: {
      "Content-Type": "text/plain",
      // 'Content-Type': 'application/x-www-form-urlencoded',
    },
    redirect: "follow", 
    referrerPolicy: "no-referrer", 
    body: send_text, 
  });
  var response_text = await response.text();
	if (response_text == "ok") {
		displayGlobalFrontPage();
	} else if (response_text == "failedauth") {
		displayLoginPage();
	}
  
}

async function sendNewPost() {
	var titleinput = document.getElementById("title");
	var linkinput = document.getElementById("link");
	//console.log(textar.value);
	const to_send = {title:titleinput.value, link:linkinput.value};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/newlink", {
    method: "POST", 
    mode: "cors", 
    cache: "no-cache", 
    credentials: "same-origin", 
    headers: {
      "Content-Type": "text/plain",
      // 'Content-Type': 'application/x-www-form-urlencoded',
    },
    redirect: "follow", // manual, *follow, error
    referrerPolicy: "no-referrer", 
    body: send_text, 
  });
	var response_text = await response.text();
	if (response_text == "inserted") {
		displayGlobalFrontPage();
	} else if (response_text == "failedauth") {
		displayLoginPage();
	}
}

async function createUser() {
	var passwordinput = document.getElementById("password");
	var usernameinput = document.getElementById("username");
	//console.log(textar.value);
	const to_send = {username:usernameinput.value, password:passwordinput.value};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/createuser", {
    method: "POST", // *GET, POST, PUT, DELETE, etc.
    mode: "cors", // no-cors, *cors, same-origin
    cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
    credentials: "same-origin", // include, *same-origin, omit
    headers: {
      "Content-Type": "text/plain",
      // 'Content-Type': 'application/x-www-form-urlencoded',
    },
    redirect: "follow", // manual, *follow, error
    referrerPolicy: "no-referrer", // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
    body: send_text, // body data type must match "Content-Type" header
  });
	const response_text = await response.text();
	if (response_text == "ok") {
		displayLoginPage();
	} else if (response_text == "failed") {
		window.alert(response_text);
	}
}

function displayPostNewLinkPage() {
	document.body.innerHTML = '';

    // Create title textarea
    var titleInput = document.createElement('textarea');
    titleInput.setAttribute('id', 'title');
    titleInput.setAttribute('placeholder', 'Enter post title');
    document.body.appendChild(titleInput);

    // Create link textarea
    var linkInput = document.createElement('textarea');
    linkInput.setAttribute('id', 'link');
    linkInput.setAttribute('placeholder', 'Enter post link');
    document.body.appendChild(linkInput);

    // Create a button with an event listener
    var sendButton = document.createElement('button');
    sendButton.textContent = 'Send New Post';
    sendButton.addEventListener('click', sendNewPost);
    document.body.appendChild(sendButton);
	
}
//runs when the hide button is clicked, takes the id of the link and sends that to the server
async function hideLink(evt) {
	console.log("hide link");
	var link_to_hide = evt.target.getAttribute("data-linkid");
	const to_send = {link_to_hide:link_to_hide};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/hidelink", {
    method: "POST", // *GET, POST, PUT, DELETE, etc.
    mode: "cors", // no-cors, *cors, same-origin
    cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
    credentials: "same-origin", // include, *same-origin, omit
    headers: {
      "Content-Type": "text/plain",
      // 'Content-Type': 'application/x-www-form-urlencoded',
    },
    redirect: "follow", // manual, *follow, error
    referrerPolicy: "no-referrer", // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
    body: send_text, // body data type must match "Content-Type" header
  });
  var response_text = await response.text();
  if (response_text == "ok") {
	  displayGlobalFrontPage();
  } else if (response_text == "failedauth") {
	  displayLoginPage();
  }
}

async function unhideLink(evt) {
	console.log("unhide link");
	var link_to_unhide = evt.target.getAttribute("data-linkid");
	const to_send = {link_to_unhide:link_to_unhide};
	const send_text = JSON.stringify(to_send);
	const response = await fetch("/unhidelink", {
    method: "POST", // *GET, POST, PUT, DELETE, etc.
    mode: "cors", // no-cors, *cors, same-origin
    cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
    credentials: "same-origin", // include, *same-origin, omit
    headers: {
      "Content-Type": "text/plain",
      // 'Content-Type': 'application/x-www-form-urlencoded',
    },
    redirect: "follow", // manual, *follow, error
    referrerPolicy: "no-referrer", // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
    body: send_text, // body data type must match "Content-Type" header
  });
  var response_text = await response.text();
  if (response_text == "ok") {
	  displayGlobalFrontPage();
  } else if (response_text == "failedauth") {
	  displayLoginPage();
  }
}
//displays a panel for the visitor to create an account and become a member
async function displayCreateUserPage() {
	document.body.innerHTML = '';

    // Create username textarea
    var usernameInput = document.createElement('textarea');
    usernameInput.setAttribute('id', 'username');
    usernameInput.setAttribute('placeholder', 'Enter your username');
    document.body.appendChild(usernameInput);

    // Create password textarea
    var passwordInput = document.createElement('textarea');
    passwordInput.setAttribute('id', 'password');
    passwordInput.setAttribute('placeholder', 'Enter your password');
    document.body.appendChild(passwordInput);

    // Create a button with an event listener
    var createButton = document.createElement('button');
    createButton.textContent = 'Create User';
    createButton.addEventListener('click', createUser);
    document.body.appendChild(createButton);
}