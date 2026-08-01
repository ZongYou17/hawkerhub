const jswt = require("jsonwebtoken");
const LogInController = require("../controllers/LogInController");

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

async function authenticateToken(req, res, next) {
    console.log("authentication entered");
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if (token == null) {
        return res.status(401).send("Unauthorized");
        console.log("Token is null");
    }
    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            const AnoToken = await LogInController.SessionRefresh();
            jswt.verify(AnoToken, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
                if (err) {
                    return res.status(403).send("Unauthorized");
                } else {
                    req.user() = user;
                    next(); 
                }
            })
        }
        const authorizedRoles = {
            "GET /Patrons": ["Patron", "Vendor", "Admin"], 
            "PUT /Patrons/[0-9]+": ["Patron"], 
            "GET /orders/my-history": ["Patron"],
            "GET /favorites":["Patron", "Vendor"],
            "POST /favorites":["Patron", "Vendor"],
            "DELETE /favorites/[0-9]+":["Patron", "Vendor"],
            "GET /stalls/vendorid": ["Vendor"],
            "POST /promotions": ["Vendor"],
            "PUT /promotions/[0-9]+": ["Vendor"],
            "DELETE /promotions/[0-9]+": ["Vendor"],
            "PUT /orders/[0-9]+/status": ["Patron", "Vendor"],
        };

        const requestedEndpoint = `${req.method} ${req.url}`; // Include method in endpointl;
        const userRole = user.role;

        const authorizedRole = Object.entries(authorizedRoles).find(
            ([endpoint, roles]) => {
                const regex = new RegExp(`^${endpoint}$`); // Create RegExp from endpoint
                return regex.test(requestedEndpoint) && roles.includes(userRole);
            }
        );

        if (!authorizedRole) {
            return res.status(403).json({ message: "Forbidden" });
        } else {
            req.user = user
            next()
        }
    })
};

function generateAccessToken(user) {
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '1m' });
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