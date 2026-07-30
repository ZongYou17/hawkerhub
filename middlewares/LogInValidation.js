const jswt = require("jsonwebtoken");

<<<<<<< HEAD
=======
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

>>>>>>> main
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
<<<<<<< HEAD
        req.user = user
        next()
=======
        const authorizedRoles = {
            "GET /Patrons": ["Patron", "Vendor", "Admin"], 
            "PUT /Patrons/[0-9]+": ["Patron"], 
            "GET /orders/my-history": ["Patron"],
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
>>>>>>> main
    })
};

function generateAccessToken(user) {
<<<<<<< HEAD
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '5m' });
=======
    return jswt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '10m' });
>>>>>>> main
};

function generateRefreshToken(user) {
    return jswt.sign(user, process.env.REFRESH_TOKEN_SECRET);
};

module.exports = {
<<<<<<< HEAD
=======
    checkRole,
>>>>>>> main
    authenticateToken,
    generateAccessToken,
    generateRefreshToken,
};