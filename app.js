// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const express = require("express");
const sql = require("mssql");
require("dotenv").config();
const path = require("path");

const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Controllers - Savion
const stallController = require("./controllers/stallController");
const menuController = require("./controllers/menuController");
const orderController = require("./controllers/orderController");
const favoriteController = require("./controllers/favoriteController");
// Controllers - Taylon
const PatronController = require("./controllers/PatronController");
const VendorController = require("./controllers/VendorController");
// Controllers - Zong You
const menuItemController = require("./controllers/menuItemController");
const rentalController = require("./controllers/rentalController");
const dashboardController = require("./controllers/dashboardController");
const hygieneController = require("./controllers/hygieneController");
const feedbackController = require("./controllers/feedbackController");
const homeController = require("./controllers/homeController");
// Controllers - Jeffy
const promotionController = require("./controllers/promotionController");
const notificationController = require("./controllers/notificationController");
const menuItemFeedbackController = require("./controllers/menuItemFeedbackController");

const vendorOrderController = require("./controllers/vendorOrderController");
// Middlewares - Taylon
const { validatePatron, validatePatronSearch } = require("./middlewares/PatronValidation");
const { validateVendor, validateVendorSearch } = require("./middlewares/vendorValidation");
const { authenticateToken, attachUserIfPresent } = require("./middlewares/LogInValidation");
// Middlewares - Savion
const {
    validateCheckout,
    validateIdParam,
    validateOrderHistoryQuery,
    validateUpdateOrder,
} = require("./middlewares/orderValidation");
const { validateFavorite } = require("./middlewares/favoriteValidation");
// Middlewares - Zong You
const upload = require("./middlewares/upload");
const {
    validateMenuItemBody,
    validateFeedbackSubmit,
    validateFeedbackReply,
    validatePromotionBody,
    validatePromotionUpdate,
    validateOrderStatus,
} = require("./middlewares/vendorValidation");
const { validateFeedbackBody } = require("./middlewares/menuItemFeedbackValidation");

// Routes Start Here vv

//Patron routes - Taylon
app.get("/Patrons/search", validatePatronSearch, PatronController.searchPatrons);
app.get("/Patrons/:id", validatePatronSearch, PatronController.getPatronbyId);
app.get("/Patrons", authenticateToken, PatronController.getAllPatrons);
app.post("/Patrons", validatePatron, PatronController.createPatron);
app.put("/Patrons/:id", validatePatronSearch, validatePatron, PatronController.updatePatron);
app.delete("/Patrons/:id", validatePatronSearch, PatronController.deletePatron);

//Vendor routes - Taylon
app.get("/Vendors/search", validateVendorSearch, VendorController.searchVendors);
app.get("/Vendors/:id", validateVendorSearch, VendorController.getVendorbyId);
app.get("/Vendors", VendorController.getAllVendors);
app.post("/Vendors", validateVendor, VendorController.createVendor);
app.put("/Vendors/:id", validateVendorSearch, validateVendor, VendorController.updateVendor);
app.delete("/Vendors/:id", validateVendorSearch, VendorController.deleteVendor);

// Jeffy: mounting the existing (working) vendor login here too, since it
// only lived on authServer.js (a separate server on port 4000) which
// nothing in the frontend actually points at. My vendor pages need a real
// token to call authenticateToken-protected routes below, so this makes
// that login usable from the same server (port 3000) everything else runs on.
app.post("/Vendors/login", VendorController.LogInVendor);

//Stalls routes - Savion
app.get("/stalls", stallController.getAllStalls);
app.get("/stalls/vendorid", authenticateToken, stallController.getStallByVendorId);
app.get("/stalls/:id", validateIdParam("id"), stallController.getStallById);


//Menu routes - Savion
app.get("/stalls/:stallId/menu", validateIdParam("stallId"), menuController.getMenuByStall);

//orders routes - Savion
app.post("/orders/checkout", attachUserIfPresent, validateCheckout, orderController.checkout);
app.get("/orders/history", validateOrderHistoryQuery, orderController.getOrderHistory);
app.get("/orders/my-history", authenticateToken, orderController.getMyOrderHistory);
app.get("/orders/:id", validateIdParam("id"), orderController.getOrder);
app.put("/orders/:id", validateIdParam("id"), validateUpdateOrder, orderController.updateOrder);
app.put("/orders/:id/cancel", validateIdParam("id"), orderController.cancelOrder);

// Multi-order tracking (real-time status, polled by the frontend) - Kyran/Jeffy
app.get("/patrons/:patronId/orders/tracking", validateIdParam("patronId"), orderController.trackOrders);
app.put("/orders/:id/status", authenticateToken, validateIdParam("id"), validateOrderStatus, orderController.updateOrderStatus);
app.get("/stalls/:stallId/orders/active", validateIdParam("stallId"), orderController.getActiveOrdersForStall);

// Menu item feedback (1-4 stars) - Jeffy, deliberately separate from Zong You's stall-level Feedback
app.post("/feedback", validateFeedbackBody, menuItemFeedbackController.createFeedback);
app.get("/menu-items/:id/feedback", validateIdParam("id"), menuItemFeedbackController.getFeedbackByMenuItem);
app.get("/stalls/:stallId/feedback/items", validateIdParam("stallId"), menuItemFeedbackController.getFeedbackByStall);

//favorites routes - Savion
app.post("/favorites", authenticateToken, validateFavorite, favoriteController.addFavorite);
app.get("/favorites", authenticateToken, favoriteController.getFavorites);
app.delete("/favorites/:stallId", authenticateToken, validateIdParam("stallId"), favoriteController.removeFavorite);



// Menu item CRUD (add/edit/delete + image upload + multi-select cuisine tagging) - Zong You
app.get("/stalls/:stallId/menu-items", validateIdParam("stallId"), menuItemController.getMenuItems);
app.get("/menu-items/cuisines", menuItemController.getCuisines);
app.get("/menu-items/:id", validateIdParam("id"), menuItemController.getMenuItemById);
app.post("/menu-items", upload.single("image"), validateMenuItemBody, menuItemController.createMenuItem);
app.put("/menu-items/:id", validateIdParam("id"), upload.single("image"), menuItemController.updateMenuItem);
app.delete("/menu-items/:id", validateIdParam("id"), menuItemController.deleteMenuItem);

// Rental agreements (active details + history + renew) - Zong You
app.get("/stalls/:stallId/rentals/active", validateIdParam("stallId"), rentalController.getActiveRental);
app.get("/stalls/:stallId/rentals/history", validateIdParam("stallId"), rentalController.getRentalHistory);
app.get("/rentals/:id", validateIdParam("id"), rentalController.trackRental);

// Dashboard: sales summary, daily chart, popular items, peak hours - Zong You
app.get("/stalls/:stallId/dashboard/summary", validateIdParam("stallId"), dashboardController.getSummary);
app.get("/stalls/:stallId/dashboard/daily-sales", validateIdParam("stallId"), dashboardController.getDailySales);
app.get("/stalls/:stallId/dashboard/weekly-performance", validateIdParam("stallId"), dashboardController.getWeeklyPerformance);
app.get("/stalls/:stallId/dashboard/popular-items", validateIdParam("stallId"), dashboardController.getPopularItems);
app.get("/stalls/:stallId/dashboard/peak-hours", validateIdParam("stallId"), dashboardController.getPeakHours);

// Inspection history + hygiene grade trends - Zong You
app.get("/stalls/:stallId/inspections", validateIdParam("stallId"), hygieneController.getInspectionHistory);
app.get("/stalls/:stallId/hygiene-grades", validateIdParam("stallId"), hygieneController.getHygieneGradeHistory);
app.get("/stalls/:stallId/hygiene-grades/current", validateIdParam("stallId"), hygieneController.getCurrentHygieneGrade);

// Satisfaction dashboard: ratings, complaints, feedback submission + multiple vendor replies - Zong You
app.get("/stalls/:stallId/feedback", validateIdParam("stallId"), feedbackController.getFeedbackList);
app.get("/stalls/:stallId/feedback/summary", validateIdParam("stallId"), feedbackController.getSatisfactionSummary);
app.post("/stalls/:stallId/feedback", validateIdParam("stallId"), validateFeedbackSubmit, feedbackController.submitFeedback);
app.get("/feedback/replies/:replyId", validateIdParam("replyId"), feedbackController.getReply);
app.post("/feedback/:id/replies", validateIdParam("id"), validateFeedbackReply, feedbackController.addReply);
app.put("/feedback/replies/:replyId", validateIdParam("replyId"), validateFeedbackReply, feedbackController.updateReply);
app.delete("/feedback/replies/:replyId", validateIdParam("replyId"), feedbackController.deleteReply);

// Home page overview (Alerts / Today's Sales / Upcoming widgets) - Zong You
app.get("/stalls/:stallId/home-summary", validateIdParam("stallId"), homeController.getHomeSummary);

// Promotions: vendor creates/manages, checkout auto-applies - Jeffy
app.get("/promotions/active", promotionController.getActivePromotionsForItems);
app.get("/stalls/:stallId/promotions", validateIdParam("stallId"), promotionController.getPromotionsByStall);
app.post("/promotions", authenticateToken, validatePromotionBody, promotionController.createPromotion);
app.put("/promotions/:id", authenticateToken, validateIdParam("id"), validatePromotionUpdate, promotionController.setPromotionActive);
app.delete("/promotions/:id", authenticateToken, validateIdParam("id"), promotionController.deletePromotion);

// Pop-up notifications, pushed when a vendor creates a promotion - Jeffy/Kyran
app.get("/notifications/broadcast", notificationController.getBroadcastNotifications);
app.get("/patrons/:patronId/notifications", validateIdParam("patronId"), notificationController.getNotifications);
app.put("/notifications/:id/read", validateIdParam("id"), notificationController.markRead);
// Vendor Orders + Refunds (Vendor Management) - Zong You
app.get("/stalls/:stallId/orders/incoming", validateIdParam("stallId"), vendorOrderController.getIncomingOrders);
app.put("/orders/:id/status", validateIdParam("id"), validateOrderStatus, vendorOrderController.updateOrderStatus);
app.post("/orders/:id/refund", validateIdParam("id"), vendorOrderController.processRefund);
app.get("/stalls/:stallId/refunds", validateIdParam("stallId"), vendorOrderController.getRefunds);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
