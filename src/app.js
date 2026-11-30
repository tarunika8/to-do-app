
import express from "express"; // Importing the Express module with var = express and it is telling to search for a package named "express"


const app = express(); // creates an express application and assigns it to the variable app. This app variable will be used to define routes, middleware, and other configurations for the web application.
app.use(express.json());// Postman send JSON data and our express needs to understand it. So, we need to use express.json() middleware to parse incoming JSON data in the request body. This middleware allows us to access the data sent in the request body as a JavaScript object.
app.get("/", (req, res) => {
    res.send("Welcome to our To-Do List Backend!");
});

export default app;
