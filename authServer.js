const express = require("express");
const sql = require("mssql");
require("dotenv").config();
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const cookieParser = require("cookie-parser");
const swagger = require("./swagger");

const app = express();
const port = process.env.authport || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(cookieParser());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Credentials", true);
    res.header("Access-Control-Allow-Origin", "http://localhost:3000");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204); // respond to preflight
    }
    next();
});


const PatronController = require("./controllers/PatronController");
const VendorController = require("./controllers/VendorController");
const LogInController = require("./controllers/LogInController");

app.post("/Patrons/login", PatronController.LogInPatron);
app.post("/Vendors/login", VendorController.LogInVendor);
app.post("/Guests/login", LogInController.LogInGuest);
app.post("/token", LogInController.SessionRefresh);
app.post("/Email/Verify", LogInController.EmailVerification)
app.post("/Email/Code", LogInController.VerifyCode)
app.delete("/logout", LogInController.LogOutUser);
app.get("/User", LogInController.GetUser);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
