const jswt = require("jsonwebtoken");
const { SessionRefresh } = require("../models/LogInModel");

function authenticateRole(method, url, role) {
    const authorizedRoles = {
        "GET /Patrons": ["Patron", "Vendor"], 
        "Get /Patrons/[0-9]+":["Patron", "Vendor"],
        "PUT /Patrons/[0-9]+": ["Patron"],  
        "DELETE /Patrons/[0-9]+": ["Patron"],
        "GET /Vendors": ["Vendor"],
        "GET /Vendors/[0-9]+": ["Vendor"],
        "PUT /Vendors/[0-9]+": ["Vendor"],
        "GET /orders/my-history": ["Patron", "Vendor"],
        "GET /favorites":["Patron", "Vendor"],
        "POST /favorites":["Patron", "Vendor"],
        "DELETE /favorites/[0-9]+":["Patron", "Vendor"],
        "GET /stalls/vendorid": ["Vendor"],
        "POST /promotions": ["Vendor"],
        "PUT /promotions/[0-9]+": ["Vendor"],
        "DELETE /promotions/[0-9]+": ["Vendor"],
        "PUT /orders/[0-9]+/status": ["Patron", "Vendor"],
        "POST /orders/checkout": ["Patron", "Vendor", "Guest"],
        // Vendor Management + Analytics & Reporting - Zong You
        "GET /stalls/[0-9]+/menu-items": ["Vendor"],
        "GET /menu-items/cuisines": ["Vendor"],
        "GET /menu-items/[0-9]+": ["Vendor"],
        "POST /menu-items": ["Vendor"],
        "PUT /menu-items/[0-9]+": ["Vendor"],
        "DELETE /menu-items/[0-9]+": ["Vendor"],
        "GET /stalls/[0-9]+/rentals/active": ["Vendor"],
        "GET /stalls/[0-9]+/rentals/history": ["Vendor"],
        "GET /rentals/[0-9]+": ["Vendor"],
        "GET /stalls/[0-9]+/dashboard/summary": ["Vendor"],
        "GET /stalls/[0-9]+/dashboard/daily-sales": ["Vendor"],
        "GET /stalls/[0-9]+/dashboard/weekly-performance": ["Vendor"],
        "GET /stalls/[0-9]+/dashboard/popular-items": ["Vendor"],
        "GET /stalls/[0-9]+/dashboard/peak-hours": ["Vendor"],
        "GET /stalls/[0-9]+/inspections": ["Vendor"],
        "GET /stalls/[0-9]+/hygiene-grades": ["Vendor"],
        "GET /stalls/[0-9]+/hygiene-grades/current": ["Vendor"],
        "POST /feedback/[0-9]+/replies": ["Vendor"],
        "PUT /feedback/replies/[0-9]+": ["Vendor"],
        "DELETE /feedback/replies/[0-9]+": ["Vendor"],
        "GET /stalls/[0-9]+/home-summary": ["Vendor"],
        "GET /stalls/[0-9]+/orders/incoming": ["Vendor"],
        "POST /orders/[0-9]+/refund": ["Vendor"],
        "GET /stalls/[0-9]+/refunds": ["Vendor"],
    };

    const requestedEndpoint = `${method} ${url}`; // Include method in endpointl;
    const userRole = role;

    console.log(requestedEndpoint)
    console.log(userRole)
    const authorizedRole = Object.entries(authorizedRoles).find(
        ([endpoint, roles]) => {
            const regex = new RegExp(`^${endpoint}$`); // Create RegExp from endpoint
            return regex.test(requestedEndpoint) && roles.includes(userRole);
        }
    );
    return authorizedRole;
};

function authenticateToken(req, res, next) {
    console.log("authentication entered");
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if (token == null) {
        console.log("Token is null");
        return res.status(401).send("Unauthorized");
    }

    const refresh = req.cookies.refreshToken;

    if (refresh == null) {
        console.log("cookie not found")
        return res.status(401).send("Cookie Not found")
    }

    jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, user) => {
        if (err) {


            const AnoToken = await SessionRefresh(refresh);
            if (!AnoToken) {
                return res.status(403).send("Unauthorised");
            } else {
                jswt.verify(AnoToken, process.env.ACCESS_TOKEN_SECRET, (Anoerr, Anouser) => {
                    if (Anoerr) {
                        return res.status(403).send("Unauthorized");
                    } else {
                        const authorizedRole = authenticateRole(req.method, req.url, Anouser.role);
                        if (!authorizedRole) {
                            return res.status(403).json({ message: "Forbidden" });
                        } else {
                            req.user = Anouser
                            console.log("Anouser: ", Anouser)
                            next();
                        }
                    }
                })
            }
        } else {
            const authorizedRole = authenticateRole(req.method, req.url, user.role);
            if (!authorizedRole) {
                return res.status(403).json({ message: "Forbidden" });
            } else {
                req.user = user
                console.log(user)
                next()
            }
        }
    })
};

module.exports = {
    authenticateToken,
};
