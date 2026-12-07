const { TokenExpiredError } = require("jsonwebtoken");
const LogInModel = require("../models/LogInModel");
const emailService = require("../services/emailService");
const bcrypt = require("bcrypt");

async function GetUser(req, res) {
    try {
        const authHeader = req.headers['authorization']
        const token = authHeader && authHeader.split(' ')[1]

        if (token == null) {
            console.log("token not found");
            return res.status(404).send("Token not found");
        }

        const User = await LogInModel.GetUser(token);
        if (!User) {
            console.log("User not found")
            return res.status(404).send("User Not Found");
        }
        
        res.status(200).json(User);
    } catch (error) {
        if (error = TokenExpiredError) {
            const refresh = req.cookies.refreshToken;
            if (!refresh) {
                console.log("Cookie not found")
                return res.status(404).send("Cookie not found");
            }

            const token = await LogInModel.SessionRefresh(refresh);

            const User = await LogInModel.GetUser(token);
            if (!User) {
                console.log("User not found")
                return res.status(404).send("User Not Found");
            } else {
                console.log("token refreshed")
                return res.status(200).json(User);
            }
        }
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Getting User" });
    }
};

async function SessionRefresh(req, res) {
    try {
        const Token = req.cookies.refreshToken
        if (Token == null) {
            return res.status(404).send("Token not found");
        }

        const anoToken = await LogInModel.SessionRefresh(Token);

        if (!anoToken) {
            return res.status(404).send("Token not found");
        }

        if (anoToken === Error) {
            console.log(anoToken);
            return res.status(403).send("Unauthorised");
        }
        
        res.status(200).json(anoToken);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Refreshing Session "});
    }
};

async function LogOutUser(req, res) {
    try {
        const Token = req.body.Token;
        const result = await LogInModel.LogOutUser(Token);

        res.cookie("refreshToken", "this shouldn't exist", {
            httpOnly: true,
            sameSite: "lax",
            maxAge: -1,
            })
            .status(204).json({ message : "Logged User Out Successfully" });
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Logging User Out" });
    }
};

async function LogInGuest(req, res) {
    try {
        const tokens = await LogInModel.LogInGuest();

        if (!tokens) {
            return res.status(404).send()
        }
        const AT = tokens.AT;
        const RT = tokens.RT;

        res.cookie("refreshToken", RT, {
            httpOnly : true,
            sameSite : "lax",
            maxAge : 24 * 60 * 60 * 1000
        }).status(200).json(AT);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Logging Guest In "});
    }
};

async function EmailVerification(req, res) {
    const customerEmail = req.body.customerEmail;
    const customerName = req.body.customerName;
    const code = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    try {
        const hashedCode = await bcrypt.hash(code, 10);
        try {
            await emailService.sendEmailVerify(
                customerEmail, customerName, code
            );
        } catch (emailErr) {
            console.error("Error sending verification email:", emailErr);
            console.error("SendGrid error details:", JSON.stringify(emailErr.response?.body, null, 2));   
        }

        res.status(203).json({ code : hashedCode });
    } catch (error) {
        console.log(error);
        res.status(500).json("Internal Server Error");
    }
};

async function VerifyCode(req, res) {
    const code = req.body.code
    const hashedcode = req.body.hashedCode
    try {
        if (await bcrypt.compare(code, hashedcode)) {
            res.status(200).json("")
        } else {
            res.status(403).send("Incorrect Code");
        }
    } catch (error) {
        console.log(error);
        res.status(500).json("Internal Server Error")
    }
};

module.exports = {
    GetUser,
    SessionRefresh,
    LogOutUser,
    LogInGuest,
    EmailVerification,
    VerifyCode,
}