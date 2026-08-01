const LogInModel = require("../models/LogInModel");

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
    } catch (err) {
        console.log("Controller Error: ", err);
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

        res.cookie("RefreshToken", RT, {
            httpOnly : true,
            sameSite : "lax",
            maxAge : 24 * 60 * 60 * 1000
        }).status(200).json(AT);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Logging Guest In "});
    }
};

module.exports = {
    SessionRefresh,
    LogOutUser,
    LogInGuest,
}