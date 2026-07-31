const jswt = require("jsonwebtoken");

function checkRole(req, res) {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (token == null) {
        return res.status(401).send("Unauthorized");
    }

    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            return res.status(403).send("Unauthorised");
        }
        const userRole = user.role;
        req.user = user;
        res.status(200).json(userRole);
    })
};

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if (token == null) {
        return res.status(401).send("Unauthorized");
    }
    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            return res.status(403).send("Unauthorized");
        }
        req.user = user
        next()
    })
};

function generateAccessToken(user) {
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '5m' });
};

function generateRefreshToken(user) {
    return jswt.sign(user, process.env.REFRESH_TOKEN_SECRET);
};

module.exports = {
    checkRole,
    authenticateToken,
    generateAccessToken,
    generateRefreshToken,
};