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

/**
 * @swagger
 * /Patrons/login:
 *   post:
 *     summary: Log a Patron in
 *     tags: [Patrons]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronEmail, PatronPassword]
 *             properties:
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Logged In Successfully
 *         headers:
 *           Set-Cookie:
 *             schema:
 *               type: string
 *               example: JSESSIONID=abcde12345; Path=/; HttpOnly
 *       404:
 *         description: Missing or invalid Patron Detail / Wrong Credentials
 *       500:
 *         description: Internal Server Error
 */
app.post("/Patrons/login", PatronController.LogInPatron);
/**
 * @swagger
 * /Patrons/login:
 *   post:
 *     summary: Log a Vendor In
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [VendorEmail, VendorPassword]
 *             properties:
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vendor logged In Successfully
 *       404:
 *         description: Missing or invalid Patron Detail / Wrong Credentials
 *       500:
 *         description: Internal Server Error
 */
app.post("/Vendors/login", VendorController.LogInVendor);
/**
 * @swagger
 * /Guests/login:
 *   post:
 *     summary: Create an Anonymous
 *     tags: [Guests]
 *     responses:
 *       200:
 *         description: Guest Logged In Successfully
 *       404:
 *         description: Tokens missing
 *       500:
 *         description: Internal Server Error
 */
app.post("/Guests/login", LogInController.LogInGuest);
/**
 * @swagger
 * /token:
 *   post:
 *     summary: Refresh a Session 
 *     tags: [Tokens]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Access Token refreshed Successfully
 *       403: 
 *         description: Unauthorised
 *       404:
 *         description: Missing Cookie or Tokens
 *       500:
 *         description: Internal Server Error
 */
app.post("/token", LogInController.SessionRefresh);
/**
 * @swagger
 * /Patrons/forgetPass/:id:
 *   put:
 *     summary: Reset a Patron's Password if they forgot the original
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.post("/Email/Verify", LogInController.EmailVerification)
/**
 * @swagger
 * /Patrons/forgetPass/:id:
 *   put:
 *     summary: Reset a Patron's Password if they forgot the original
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.post("/Email/Code", LogInController.VerifyCode)
/**
 * @swagger
 * /Patrons/forgetPass/:id:
 *   put:
 *     summary: Reset a Patron's Password if they forgot the original
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.delete("/logout", LogInController.LogOutUser);
/**
 * @swagger
 * /Patrons/forgetPass/:id:
 *   put:
 *     summary: Reset a Patron's Password if they forgot the original
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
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
