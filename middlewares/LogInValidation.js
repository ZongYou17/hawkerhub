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
    console.log("authentication entered");
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if (token == null) {
        return res.status(401).send("Unauthorized");
        console.log("Token is null");
    }
    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            return res.status(403).send("Unauthorized");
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
<<<<<<< HEAD
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '1m' });
=======
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '5m' });
>>>>>>> main
};

function generateRefreshToken(user) {
    return jswt.sign(user, process.env.REFRESH_TOKEN_SECRET);
};

function attachUserIfPresent(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return next(); // guest — proceed with no req.user
    }

    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (!err) {
            req.user = user; // logged-in — attach user
        }
        next(); // proceed either way (bad/expired token = treated as guest)
    });
}

module.exports = {
    checkRole,
    authenticateToken,
    attachUserIfPresent,
    generateAccessToken,
    generateRefreshToken,
};