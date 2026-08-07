const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "HawkerHub API",
            version: "1.0.0",
            description: "Food ordering API for Maxwell Food Centre, Lau Pa Sat, and Chinatown Complex"
        },
        servers: [
            { url: "http://localhost:3000", description: "Local dev server" },
            { url: "http://localhost:4000", description: "Authentication Server" }
        ]
    },
    // Point this at every file containing your JSDoc @swagger comments
    apis: ["./app.js", "./controllers/*.js", "./middlewares/*.js"]
};

module.exports = swaggerJsdoc(options);