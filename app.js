// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const express = require("express");
const sql = require("mssql");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Routes Start Here vv
//format is here too if you need it :D
//app.{whichever http req}("/{your url path eg. Users}/(:id - depends)", Any middleware u need, controller functions);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGNIT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
