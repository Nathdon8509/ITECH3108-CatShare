import { Application, Router } from "https://deno.land/x/oak/mod.ts";
import { sendAuthCookie, getFrontPageData, insertNewLink, insertNewRating, hideLink, createNewUser, unhideLink  } from "./catfunctions.js";

const app = new Application();
const router = new Router();
const port = 8000;

router.get("/", async (context) => {
	context.response.body = await Deno.readFile("./frontend/publicfrontpage.html");  
  context.response.type = 'html';
  //context.response.body = await Deno.readFile("./test.css");  
  //context.response.type = 'css';
  
});

router.get("/frontpagedata", getFrontPageData);

router.get("/frontend.js", async (context) => {
	//context.response.body = await Deno.readFile("./front.html");  
  //context.response.type = 'html';
  context.response.body = await Deno.readFile("./frontend/frontend.js");  
  context.response.type = 'javascript';
  
});

router.get("/catimages.jpg", async (context) => {
	//context.response.body = await Deno.readFile("./front.html");  
  //context.response.type = 'html';
  context.response.body = await Deno.readFile("./frontend/catimages.jpg");  
  context.response.type = 'image';
  
});

router.get("/caticon.ico", async (context) => {
	//context.response.body = await Deno.readFile("./front.html");  
  //context.response.type = 'html';
  context.response.body = await Deno.readFile("./frontend/caticon.ico");  
  context.response.type = 'image';
  
});

router.get("/style.css", async (context) => {
	//context.response.body = await Deno.readFile("./front.html");  
  //context.response.type = 'html';
  context.response.body = await Deno.readFile("./frontend/style.css");  
  context.response.type = 'css';
  
});

router.post("/login", sendAuthCookie);

router.post("/newlink", insertNewLink);

router.post("/newrating", insertNewRating);

router.post("/hidelink", hideLink);

router.post("/unhidelink", unhideLink);

router.post("/createuser", createNewUser);





app.use(router.routes());

app.addEventListener("error", (e) => console.log(e));
app.addEventListener("listen", (e) => console.log(`Listening on port ${e.port}`));

await app.listen({ port: port });

// deno run --allow-net --allow-read --allow-env catapp.js