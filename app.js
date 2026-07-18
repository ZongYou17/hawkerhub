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

// Controllers for Vendor Management + Analytics & Reporting features
const menuItemController = require("./controllers/menuItemController");
const rentalController = require("./controllers/rentalController");
const dashboardController = require("./controllers/dashboardController");
const inspectionController = require("./controllers/inspectionController");
const feedbackController = require("./controllers/feedbackController");

// Middleware for image upload + input validation on routes
const upload = require("./middlewares/upload");
const {
    validateMenuItemBody,
    validateRentalRenew,
    validateFeedbackSubmit,
    validateFeedbackReply
} = require("./middlewares/vendorValidation");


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
app.get("/orders/:id", validateIdParam("id"), orderController.getOrder);
app.put("/orders/:id", validateIdParam("id"), validateUpdateOrder, orderController.updateOrder);
app.delete("/orders/:id/cancel", validateIdParam("id"), orderController.cancelOrder);

// ============================================================
// Vendor Management routes
// ============================================================

// Menu item CRUD (add/edit/delete + image upload + multi-select cuisine tagging)
app.get("/stalls/:stallId/menu-items", validateIdParam("stallId"), menuItemController.getMenuItems);
app.get("/menu-items/cuisines", menuItemController.getCuisines);
app.get("/menu-items/:id", validateIdParam("id"), menuItemController.getMenuItemById);
app.post("/menu-items", upload.single("image"), validateMenuItemBody, menuItemController.createMenuItem);
app.put("/menu-items/:id", validateIdParam("id"), upload.single("image"), menuItemController.updateMenuItem);
app.delete("/menu-items/:id", validateIdParam("id"), menuItemController.deleteMenuItem);

// Rental agreements (active details + history + renew)
app.get("/stalls/:stallId/rentals/active", validateIdParam("stallId"), rentalController.getActiveRental);
app.get("/stalls/:stallId/rentals/history", validateIdParam("stallId"), rentalController.getRentalHistory);
app.post("/stalls/:stallId/rentals/renew", validateIdParam("stallId"), validateRentalRenew, rentalController.renewRental);

// ============================================================
// Analytics & Reporting routes
// ============================================================

// Dashboard: sales summary, daily chart, popular items, peak hours
app.get("/stalls/:stallId/dashboard/summary", validateIdParam("stallId"), dashboardController.getSummary);
app.get("/stalls/:stallId/dashboard/daily-sales", validateIdParam("stallId"), dashboardController.getDailySales);
app.get("/stalls/:stallId/dashboard/weekly-performance", validateIdParam("stallId"), dashboardController.getWeeklyPerformance);
app.get("/stalls/:stallId/dashboard/popular-items", validateIdParam("stallId"), dashboardController.getPopularItems);
app.get("/stalls/:stallId/dashboard/peak-hours", validateIdParam("stallId"), dashboardController.getPeakHours);

// Inspection history + hygiene grade trends
app.get("/stalls/:stallId/inspections", validateIdParam("stallId"), inspectionController.getInspectionHistory);
app.get("/stalls/:stallId/hygiene-grades", validateIdParam("stallId"), inspectionController.getHygieneGradeHistory);
app.get("/stalls/:stallId/hygiene-grades/current", validateIdParam("stallId"), inspectionController.getCurrentHygieneGrade);

// Satisfaction dashboard: ratings, complaints, feedback submission + vendor reply
app.get("/stalls/:stallId/feedback", validateIdParam("stallId"), feedbackController.getFeedbackList);
app.get("/stalls/:stallId/feedback/summary", validateIdParam("stallId"), feedbackController.getSatisfactionSummary);
app.post("/stalls/:stallId/feedback", validateIdParam("stallId"), validateFeedbackSubmit, feedbackController.submitFeedback);
app.put("/feedback/:id/reply", validateIdParam("id"), validateFeedbackReply, feedbackController.replyToFeedback);
app.delete("/feedback/:id", validateIdParam("id"), feedbackController.deleteFeedback);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGNIT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
