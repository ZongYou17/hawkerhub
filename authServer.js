const express = require("express");
const sql = require("mssql");
require("dotenv").config();
const jswt = require("jsonwebtoken");
const dbConfig = require("./dbConfig");
const cookieParser = require("cookie-parser");

const app = express();
const port = process.env.authport || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Credentials", true);
    res.header("Access-Control-Allow-Origin", "http://localhost:3000");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204); // respond to preflight
    }
    next();
});


const PatronController = require("./controllers/PatronController");
const VendorController = require("./controllers/VendorController");
const { generateAccessToken, checkRole } = require("./middlewares/LogInValidation");

app.get("/", cookieParser(), (req, res) => {
    console.log(req.cookies);
    console.log(req.cookie);
    res.json(req.cookies);
});
app.post("/Patrons/login", PatronController.LogInPatron);
app.post("/Vendors/login", VendorController.LogInVendor);
app.post("/token", SessionRefresh);
app.delete("/logout", LogOutUser);
app.get("/UserRole", checkRole);

async function SessionRefresh(req, res) {
    let connection;
    try {
        if (req.cookies.refreshToken == null) {
            return res.status(404).send("Token not found");
        }
        connection = await sql.connect(dbConfig);
        const query = `Select * From Tokens Where RefreshToken = @token;`;
        const request = await connection.request();
        request.input("token", req.cookies.refreshToken);
        const result = await request.query(query);
        if (result.recordset.length === 0) {
            return res.status(404).send();
        } else {
            jswt.verify(req.cookies.refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
                if (err) {
                    return res.status(403).send();
                } else {
                    const accessToken = generateAccessToken({ userID : user.userID , role : user.role });
                    res.json(accessToken);
                }
            })  
        }
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        } 
    }
};

async function LogOutUser(req, res) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const chkquery = `Select * From Tokens Where RefreshToken = @token`;
        const chkrequest = connection.request();
        chkrequest.input("token", req.body.Token);
        const chkresult = await chkrequest.query(chkquery);
        
        if (!chkresult) {
            return res.status(403).json({ message : "Token is invalid" });
        } else {
            const query = `Delete From Tokens Where RefreshToken = @token`;
            const request = connection.request();
            request.input("token", req.body.Token);
            const result = await request.query(query);
            
            return res.cookie("refreshToken", "this shouldn't exist", {
            httpOnly: true,
            sameSite: "lax",
            maxAge: -1,
            })
            .status(204).json({ message : "Content deleted Successfully" });
        }

    } catch (error) {
        console.log("Database Error: ", error);
        res.status(500).json({ message : "Error deleting Token" });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
