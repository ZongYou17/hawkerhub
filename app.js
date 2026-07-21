// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const sql = require("mssql");
const path = require("path");

const stallController = require("./controllers/stallController");
const menuController = require("./controllers/menuController");
const orderController = require("./controllers/orderController");
const {
    validateCheckout,
    validateIdParam,
    validateOrderHistoryQuery,
    validateUpdateOrder
} = require("./middlewares/orderValidation");


const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Routes Start Here vv
//format is here too if you need it :D
//app.{whichever http req}("/{your url path eg. Users}/(:id - depends)", Any middleware u need, controller functions);

//Savion
//Stalls
app.get("/stalls", stallController.getAllStalls);
app.get("/stalls/:id", validateIdParam("id"), stallController.getStallById);
//Menu
app.get("/stalls/:stallId/menu", validateIdParam("stallId"), menuController.getMenuByStall);
//orders
app.post("/orders/checkout", validateCheckout, orderController.checkout);
app.get("/orders/history", validateOrderHistoryQuery, orderController.getOrderHistory);
app.get("/orders/my-history", orderController.getMyOrderHistory);
app.get("/orders/:id", validateIdParam("id"), orderController.getOrder);
app.put("/orders/:id", validateIdParam("id"), validateUpdateOrder, orderController.updateOrder);
app.put("/orders/:id/cancel", validateIdParam("id"), orderController.cancelOrder);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
