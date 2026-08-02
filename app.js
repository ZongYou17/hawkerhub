// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const express = require("express");
const sql = require("mssql");
require("dotenv").config();
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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

const vendorOrderController = require("./controllers/vendorOrderController");
// Middlewares - Taylon
const { validatePatron, validatePatronSearch } = require("./middlewares/PatronValidation");
const { validateVendor, validateVendorSearch } = require("./middlewares/vendorValidation");
const { authenticateToken, attachUserIfPresent, checkRole } = require("./middlewares/LogInValidation");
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
// (menu-item-level feedback/likes feature and its validation middleware
// were removed elsewhere in the project - this import was accidentally
// left behind pointing at a file that no longer exists, crashing the
// server on startup. Stall-level feedback below is a separate, still-
// active system using validateFeedbackSubmit/validateFeedbackReply.)
const swagger = require("./swagger");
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

// Same reasoning as the Vendor login above: the Patron login page (Patron.js)
// needs a real token from this same server, and only had a route on the
// separate authServer.js (port 4000, which nothing points at either).
app.post("/Patrons/login", PatronController.LogInPatron);

// Same reasoning again: MainPage.js calls this right after login to decide
// which navbar to show, but it also only ever lived on authServer.js/4000.
app.get("/UserRole", checkRole);

//Stalls routes - Savion
/**
 * @swagger
 * /stalls:
 *   get:
 *     summary: Get all hawker stalls
 *     tags: [Stalls]
 *     responses:
 *       200:
 *         description: List of stalls returned successfully
 */
app.get("/stalls", stallController.getAllStalls);
/**
 * @swagger
 * /stalls/vendorid:
 *   get:
 *     summary: Get the stall owned by the currently authenticated vendor
 *     tags: [Stalls]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stall found for this vendor
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: No stall found for this vendor
 */
app.get("/stalls/vendorid", authenticateToken, stallController.getStallByVendorId);
/**
 * @swagger
 * /stalls/{id}:
 *   get:
 *     summary: Get a single stall by ID
 *     tags: [Stalls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Stall found
 *       404:
 *         description: Stall not found
 */
app.get("/stalls/:id", validateIdParam("id"), stallController.getStallById);


//Menu routes - Savion
/**
 * @swagger
 * /stalls/{stallId}/menu:
 *   get:
 *     summary: Get the menu for a stall
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu items returned
 *       404:
 *         description: Stall not found
 */
app.get("/stalls/:stallId/menu", validateIdParam("stallId"), menuController.getMenuByStall);

//orders routes - Savion
/**
 * @swagger
 * /orders/checkout:
 *   post:
 *     summary: Submit a new order for checkout
 *     description: Works for both guest and logged-in patrons. If a valid auth token is present, the order is linked to the patron's account.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerName
 *               - customerEmail
 *               - items
 *             properties:
 *               customerName:
 *                 type: string
 *               customerEmail:
 *                 type: string
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   properties:
 *                     menuItemId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Order(s) created successfully
 *       400:
 *         description: Validation error
 */
app.post("/orders/checkout", attachUserIfPresent, validateCheckout, orderController.checkout);
/**
 * @swagger
 * /orders/history:
 *   get:
 *     summary: Get order details for a set of order IDs
 *     description: Used after checkout to retrieve full details (stall location, items) for the orders just placed.
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: orderIds
 *         required: true
 *         schema:
 *           type: string
 *         example: "12,13,14"
 *     responses:
 *       200:
 *         description: Orders returned successfully
 *       400:
 *         description: Missing or invalid orderIds query parameter
 */
app.get("/orders/history", validateOrderHistoryQuery, orderController.getOrderHistory);
/**
 * @swagger
 * /orders/my-history:
 *   get:
 *     summary: Get the order history for the authenticated patron
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order history returned
 *       401:
 *         description: Not authenticated
 */
app.get("/orders/my-history", authenticateToken, orderController.getMyOrderHistory);
/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Get a single order by ID
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order found
 *       404:
 *         description: Order not found
 *   put:
 *     summary: Update the items in an existing order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - menuItemId
 *                     - quantity
 *                   properties:
 *                     menuItemId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Order updated successfully
 *       400:
 *         description: Invalid order ID or validation error on items
 *       404:
 *         description: Order not found
 */
app.get("/orders/:id", validateIdParam("id"), orderController.getOrder);
app.put("/orders/:id", validateIdParam("id"), validateUpdateOrder, orderController.updateOrder);
/**
 * @swagger
 * /orders/{id}/cancel:
 *   put:
 *     summary: Cancel a pending order (soft delete via status change)
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order cancelled
 *       400:
 *         description: Invalid order ID, or order is not in Pending status
 *       404:
 *         description: Order not found
 */
app.delete("/orders/:id/cancel", validateIdParam("id"), orderController.cancelOrder);

// Multi-order tracking (real-time status, polled by the frontend) - Kyran/Jeffy
app.get("/patrons/:patronId/orders/tracking", validateIdParam("patronId"), orderController.trackOrders);
app.put("/orders/:id/status", authenticateToken, validateIdParam("id"), validateOrderStatus, orderController.updateOrderStatus);
app.get("/stalls/:stallId/orders/active", validateIdParam("stallId"), orderController.getActiveOrdersForStall);


//favorites routes - Savion
/**
 * @swagger
 * /favorites:
 *   post:
 *     summary: Add a stall to the authenticated patron's favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stallId
 *             properties:
 *               stallId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Favorite added
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 *   get:
 *     summary: Get all favorite stalls for the authenticated patron
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of favorite stalls returned
 *       401:
 *         description: Not authenticated
 */
app.post("/favorites", authenticateToken, validateFavorite, favoriteController.addFavorite);
app.get("/favorites", authenticateToken, favoriteController.getFavorites);
/**
 * @swagger
 * /favorites/{stallId}:
 *   delete:
 *     summary: Remove a stall from the authenticated patron's favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Favorite removed
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Favorite not found
 */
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
// (Order status updates go through /orders/:id/status registered earlier -
// a duplicate registration of this same route used to exist here pointing
// at a second, unreachable controller. Removed since Express only ever
// runs the first-registered match for a given path+method anyway.)
app.post("/orders/:id/refund", validateIdParam("id"), vendorOrderController.processRefund);
app.get("/stalls/:stallId/refunds", validateIdParam("stallId"), vendorOrderController.getRefunds);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

// Global error handler - MUST be registered last, after every route.
// Without this, any route that calls next(err) (feedbackController,
// promotionController, etc.) falls through to Express's default handler,
// which returns an HTML error page instead of JSON. The frontend always
// does `await res.json()` on its responses, so an HTML page there throws
// a JSON-parse SyntaxError client-side - which is exactly what surfaces
// as generic "Failed to load ..." messages with no real information about
// what actually went wrong. This returns a proper JSON error instead, and
// logs the real error server-side so it's visible in the terminal too.
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ success: false, error: err.message || "Internal server error" });
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
