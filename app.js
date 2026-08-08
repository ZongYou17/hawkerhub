// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const express = require("express");
const sql = require("mssql");
require("dotenv").config();
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const cookieParser = require("cookie-parser");

const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(cookieParser());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Credentials", true);
    res.header("Access-Control-Allow-Origin", "http://localhost:3000");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204); // respond to preflight
    }
    next();
});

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
const { authenticateToken } = require("./middlewares/LogInValidation");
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
/**
 * @swagger
 * /Patrons/search?searchTerm:
 *   get:
 *     summary: Get the Patrons by the searchTerm of Email or username
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: searchTerm
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Patron Found
 *       404:
 *         description: Patron Not Found
 *       500:
 *         description: Internal Server Error
 */
app.get("/Patrons/search", validatePatronSearch, PatronController.searchPatrons);
/**
 * @swagger
 * /Patrons/:id:
 *   get:
 *     summary: Get the Patron by the Patronid
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Patron Found
 *       404:
 *         description: Patron Not Found or Invalid PatronId
 *       500:
 *         description: Internal Server Error
 */
app.get("/Patrons/:id", validatePatronSearch, PatronController.getPatronbyId);
/**
 * @swagger
 * /Patrons:
 *   get:
 *     summary: Get all Patrons
 *     tags: [Patrons]
 *     responses:
 *       200:
 *         description: List of Patrons returned successfully
 *       500: 
 *         description: Internal Server Error
 */
app.get("/Patrons", authenticateToken, PatronController.getAllPatrons);
/**
 * @swagger
 * /Patrons/:id:
 *   post:
 *     summary: Create a Patron
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronContactNo:
 *                 type: integer
 *               AvatarURL:
 *                 type: string
 *               DOB:
 *                 type: datetime2
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       201:
 *         description: Patron created successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.post("/Patrons", validatePatron, PatronController.createPatron);
/**
 * @swagger
 * /Patrons/forgetPass/:id:
 *   put:
 *     summary: Reset a Patron's Password if they forgot the original
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail, PatronPassword]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.put("/Patrons/forgetPass/:id", validatePatron, PatronController.forgetPass);
/**
 * @swagger
 * /Patrons/:id:
 *   put:
 *     summary: Update a Patron
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [PatronName, PatronEmail]
 *             properties:
 *               PatronName:
 *                 type: string
 *               PatronEmail:
 *                 type: string
 *               PatronContactNo:
 *                 type: integer
 *               AvatarURL:
 *                 type: string
 *               DOB:
 *                 type: datetime2
 *               PatronPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patron Updated successfully
 *       401:
 *         description: Unauthorised
 *       403: 
 *         description: Unauthorised
 *       404:
 *         description: Missing or invalid Patron Detail
 *       500:
 *         description: Internal Server Error
 */
app.put("/Patrons/:id", authenticateToken, validatePatronSearch, validatePatron, PatronController.updatePatron);
/**
 * @swagger
 * /Patrons/:id:
 *   delete:
 *     summary: Delete a Patron
 *     tags: [Patrons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Patron Deleted successfully
 *       401:
 *         description: Unauthorised
 *       403: 
 *         description: Unauthorised
 *       404:
 *         description: Missing or invalid PatronId
 *       500:
 *         description: Internal Server Error
 */
app.delete("/Patrons/:id", authenticateToken, validatePatronSearch, PatronController.deletePatron);

//Vendor routes - Taylon
/**
 * @swagger
 * /Vendors/search?searchTerm:
 *   get:
 *     summary: Get the Vendor by the searchTerm of Email or username
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: searchTerm
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vendor Found
 *       404:
 *         description: Vendor Not Found
 *       500:
 *         description: Internal Server Error
 */
app.get("/Vendors/search", validateVendorSearch, VendorController.searchVendors);
/**
 * @swagger
 * /Vendors/:id:
 *   get:
 *     summary: Get the Vendor by the Patronid
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: VendorFound
 *       404:
 *         description: Invalid VendorId or Vendor Not Found
 *       500:
 *         description: Internal Server Error
 */
app.get("/Vendors/:id", validateVendorSearch, VendorController.getVendorbyId);
/**
 * @swagger
 * /Vendors:
 *   get:
 *     summary: Get all Vendors
 *     tags: [Vendors]
 *     responses:
 *       200:
 *         description: List of Vendors returned successfully
 *       500: 
 *         description: Internal Server Error
 */
app.get("/Vendors", VendorController.getAllVendors);
/**
 * @swagger
 * /Vendors/:id:
 *   post:
 *     summary: Create a Vendor
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [VendorName, VendorEmail, VendorContactNo, VendorPassword]
 *             properties:
 *               VendorName:
 *                 type: string
 *               VendorEmail:
 *                 type: string
 *               VendorContactNo:
 *                 type: integer
 *               AvatarURL:
 *                 type: string
 *               DOB:
 *                 type: datetime2
 *               VendorPassword:
 *                 type: string
 *     responses:
 *       201:
 *         description: Vendor created successfully
 *       404:
 *         description: Missing or invalid Vendor Detail
 *       500:
 *         description: Internal Server Error
 */
app.post("/Vendors", validateVendor, VendorController.createVendor);
/**
 * @swagger
 * /Vendors/forgetPass/:id:
 *   put:
 *     summary: Reset a Vendor's Password if they forot the original
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [VendorName, VendorEmail, VendorPassword]
 *             properties:
 *               VendorName:
 *                 type: string
 *               VendorEmail:
 *                 type: string
 *               VendorPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password Reset Successfully
 *       404:
 *         description: Missing or invalid Vendor Detail
 *       500:
 *         description: Internal Server Error
 */
app.put("/Vendors/forgetPass/:id", validateVendor, VendorController.forgetPass);
/**
 * @swagger
 * /Vendors/:id:
 *   put:
 *     summary: Update a Vendor
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [VendorName, VendorEmail]
 *             properties:
 *               VendorName:
 *                 type: string
 *               VendorEmail:
 *                 type: string
 *               VendorContactNo:
 *                 type: integer
 *               AvatarURL:
 *                 type: string
 *               DOB:
 *                 type: datetime2
 *               VendorPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vendor Updated successfully
 *       401:
 *         description: Unauthorised
 *       403: 
 *         description: Unauthorised
 *       404:
 *         description: Missing or invalid Vendor Detail
 *       500:
 *         description: Internal Server Error
 */
app.put("/Vendors/:id", authenticateToken, validateVendorSearch, validateVendor, VendorController.updateVendor);
/**
 * @swagger
 * /Vendors/:id:
 *   delete:
 *     summary: Delete a Vendor
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Vendor Deleted successfully
 *       401:
 *         description: Unauthorised
 *       403: 
 *         description: Unauthorised
 *       404:
 *         description: Missing or invalid VendorId
 *       500:
 *         description: Internal Server Error
 */
app.delete("/Vendors/:id", authenticateToken, validateVendorSearch, VendorController.deleteVendor);

// USE NPM RUN authStart to actually log in...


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
app.post("/orders/checkout", authenticateToken, validateCheckout, orderController.checkout);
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
 *   delete:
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
/**
 * @swagger
 * /patrons/{patronId}/orders/tracking:
 *   get:
 *     summary: Get every order still in progress for a patron
 *     description: Powers the "Orders in Progress" section on MainPage - returns every order not yet Completed/Cancelled, each with its items and the server-computed ReadyBy countdown timestamp. Meant to be polled every few seconds by the frontend.
 *     tags: [Tracking]
 *     parameters:
 *       - in: path
 *         name: patronId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Active orders returned (empty array if none in progress)
 *       400:
 *         description: Invalid patron ID
 */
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
/**
 * @swagger
 * /stalls/{stallId}/menu-items:
 *   get:
 *     summary: Get all menu items for a stall (vendor management view)
 *     tags: [MenuItems]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu items returned successfully
 *       400:
 *         description: Invalid stallId
 */
app.get("/stalls/:stallId/menu-items", authenticateToken, validateIdParam("stallId"), menuItemController.getMenuItems);
/**
 * @swagger
 * /menu-items/cuisines:
 *   get:
 *     summary: Get all available cuisine types
 *     tags: [MenuItems]
 *     responses:
 *       200:
 *         description: Cuisine list returned successfully
 */
app.get("/menu-items/cuisines", authenticateToken, menuItemController.getCuisines);
/**
 * @swagger
 * /menu-items/{id}:
 *   get:
 *     summary: Get a single menu item by ID
 *     tags: [MenuItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu item found
 *       404:
 *         description: Menu item not found
 */
app.get("/menu-items/:id", authenticateToken, validateIdParam("id"), menuItemController.getMenuItemById);
/**
 * @swagger
 * /menu-items:
 *   post:
 *     summary: Create a new menu item
 *     tags: [MenuItems]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [stallId, itemName, price]
 *             properties:
 *               stallId:
 *                 type: integer
 *               itemName:
 *                 type: string
 *               price:
 *                 type: number
 *               cuisineIds:
 *                 type: string
 *                 description: JSON array string, e.g. "[1,3]"
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Menu item created successfully
 *       400:
 *         description: Missing or invalid itemName/price
 */
app.post("/menu-items", authenticateToken, upload.single("image"), validateMenuItemBody, menuItemController.createMenuItem);
/**
 * @swagger
 * /menu-items/{id}:
 *   put:
 *     summary: Update an existing menu item (price, name, cuisines, and/or image)
 *     tags: [MenuItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               itemName:
 *                 type: string
 *               price:
 *                 type: number
 *               cuisineIds:
 *                 type: string
 *                 description: JSON array string, e.g. "[1,3]"
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *       404:
 *         description: Menu item not found
 */
app.put("/menu-items/:id", authenticateToken, validateIdParam("id"), upload.single("image"), menuItemController.updateMenuItem);
/**
 * @swagger
 * /menu-items/{id}:
 *   delete:
 *     summary: Soft-delete a menu item (sets IsAvailable to false; past orders referencing it are preserved)
 *     tags: [MenuItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu item removed successfully
 *       404:
 *         description: Menu item not found
 */
app.delete("/menu-items/:id", authenticateToken, validateIdParam("id"), menuItemController.deleteMenuItem);

// Rental agreements (active details + history + renew) - Zong You
/**
 * @swagger
 * /stalls/{stallId}/rentals/active:
 *   get:
 *     summary: Get the stall's current active rental agreement
 *     tags: [Rentals]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Active rental agreement returned
 *       404:
 *         description: No active rental agreement for this stall
 */
app.get("/stalls/:stallId/rentals/active", authenticateToken, validateIdParam("stallId"), rentalController.getActiveRental);
/**
 * @swagger
 * /stalls/{stallId}/rentals/history:
 *   get:
 *     summary: Get the stall's full rental agreement history
 *     tags: [Rentals]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Rental history returned successfully
 */
app.get("/stalls/:stallId/rentals/history", authenticateToken, validateIdParam("stallId"), rentalController.getRentalHistory);
/**
 * @swagger
 * /rentals/{id}:
 *   get:
 *     summary: Get a single rental agreement by ID
 *     tags: [Rentals]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Rental agreement found
 *       404:
 *         description: Rental agreement not found
 */
app.get("/rentals/:id", authenticateToken, validateIdParam("id"), rentalController.trackRental);

// Dashboard: sales summary, daily chart, popular items, peak hours - Zong You
/**
 * @swagger
 * /stalls/{stallId}/dashboard/summary:
 *   get:
 *     summary: Get the stall's overall sales dashboard summary
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dashboard summary returned successfully
 */
app.get("/stalls/:stallId/dashboard/summary", authenticateToken, validateIdParam("stallId"), dashboardController.getSummary);
/**
 * @swagger
 * /stalls/{stallId}/dashboard/daily-sales:
 *   get:
 *     summary: Get the stall's daily sales for the current rolling 7-day window
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Daily sales data returned successfully
 */
app.get("/stalls/:stallId/dashboard/daily-sales", authenticateToken, validateIdParam("stallId"), dashboardController.getDailySales);
/**
 * @swagger
 * /stalls/{stallId}/dashboard/weekly-performance:
 *   get:
 *     summary: Compare this week's sales against last week's for the stall
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Weekly performance comparison returned successfully
 */
app.get("/stalls/:stallId/dashboard/weekly-performance", authenticateToken, validateIdParam("stallId"), dashboardController.getWeeklyPerformance);
/**
 * @swagger
 * /stalls/{stallId}/dashboard/popular-items:
 *   get:
 *     summary: Get the stall's best-selling menu items
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 5
 *     responses:
 *       200:
 *         description: Popular items returned successfully
 */
app.get("/stalls/:stallId/dashboard/popular-items", authenticateToken, validateIdParam("stallId"), dashboardController.getPopularItems);
/**
 * @swagger
 * /stalls/{stallId}/dashboard/peak-hours:
 *   get:
 *     summary: Get the stall's order volume broken down by hour of day
 *     tags: [Dashboard]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Peak hours data returned successfully
 */
app.get("/stalls/:stallId/dashboard/peak-hours", authenticateToken, validateIdParam("stallId"), dashboardController.getPeakHours);

// Inspection history + hygiene grade trends - Zong You
/**
 * @swagger
 * /stalls/{stallId}/inspections:
 *   get:
 *     summary: Get the stall's NEA inspection history
 *     tags: [Hygiene]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Inspection history returned successfully
 */
app.get("/stalls/:stallId/inspections", authenticateToken, validateIdParam("stallId"), hygieneController.getInspectionHistory);
/**
 * @swagger
 * /stalls/{stallId}/hygiene-grades:
 *   get:
 *     summary: Get the stall's historical hygiene grades
 *     tags: [Hygiene]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Hygiene grade history returned successfully
 */
app.get("/stalls/:stallId/hygiene-grades", authenticateToken, validateIdParam("stallId"), hygieneController.getHygieneGradeHistory);
/**
 * @swagger
 * /stalls/{stallId}/hygiene-grades/current:
 *   get:
 *     summary: Get the stall's current (most recent, still-valid) hygiene grade
 *     tags: [Hygiene]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Current hygiene grade returned successfully
 *       404:
 *         description: No hygiene grade on record for this stall
 */
app.get("/stalls/:stallId/hygiene-grades/current", authenticateToken, validateIdParam("stallId"), hygieneController.getCurrentHygieneGrade);

// Satisfaction dashboard: ratings, complaints, feedback submission + multiple vendor replies - Zong You
/**
 * @swagger
 * /stalls/{stallId}/feedback:
 *   get:
 *     summary: Get all feedback and complaints submitted for a stall, with any vendor replies
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Feedback list returned successfully
 */
app.get("/stalls/:stallId/feedback", validateIdParam("stallId"), feedbackController.getFeedbackList);
/**
 * @swagger
 * /stalls/{stallId}/feedback/summary:
 *   get:
 *     summary: Get the stall's satisfaction summary (average rating, feedback/complaint counts, unreplied count)
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Satisfaction summary returned successfully
 */
app.get("/stalls/:stallId/feedback/summary", validateIdParam("stallId"), feedbackController.getSatisfactionSummary);
/**
 * @swagger
 * /stalls/{stallId}/feedback:
 *   post:
 *     summary: Submit feedback or a complaint for a stall
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [type, customerName, content]
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [Feedback, Complaint]
 *               customerName:
 *                 type: string
 *               content:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 description: Required when type is Feedback
 *               menuItemId:
 *                 type: integer
 *                 description: Optional - omit for general stall feedback not tied to one dish
 *     responses:
 *       201:
 *         description: Feedback submitted successfully
 *       400:
 *         description: Missing or invalid fields
 */
app.post("/stalls/:stallId/feedback", validateIdParam("stallId"), validateFeedbackSubmit, feedbackController.submitFeedback);
/**
 * @swagger
 * /feedback/replies/{replyId}:
 *   get:
 *     summary: Get a single vendor reply by ID
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: replyId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reply found
 *       404:
 *         description: Reply not found
 */
app.get("/feedback/replies/:replyId", validateIdParam("replyId"), feedbackController.getReply);
/**
 * @swagger
 * /feedback/{id}/replies:
 *   post:
 *     summary: Add a vendor reply to a piece of feedback or a complaint
 *     tags: [Feedback]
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
 *             required: [replyMessage]
 *             properties:
 *               replyMessage:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reply added successfully
 *       400:
 *         description: replyMessage is required
 */
app.post("/feedback/:id/replies", authenticateToken, validateIdParam("id"), validateFeedbackReply, feedbackController.addReply);
/**
 * @swagger
 * /feedback/replies/{replyId}:
 *   put:
 *     summary: Edit an existing vendor reply
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: replyId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [replyMessage]
 *             properties:
 *               replyMessage:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reply updated successfully
 *       404:
 *         description: Reply not found
 */
app.put("/feedback/replies/:replyId", authenticateToken, validateIdParam("replyId"), validateFeedbackReply, feedbackController.updateReply);
/**
 * @swagger
 * /feedback/replies/{replyId}:
 *   delete:
 *     summary: Delete a vendor reply
 *     tags: [Feedback]
 *     parameters:
 *       - in: path
 *         name: replyId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reply deleted successfully
 *       404:
 *         description: Reply not found
 */
app.delete("/feedback/replies/:replyId", authenticateToken, validateIdParam("replyId"), feedbackController.deleteReply);

// Home page overview (Alerts / Today's Sales / Upcoming widgets) - Zong You
/**
 * @swagger
 * /stalls/{stallId}/home-summary:
 *   get:
 *     summary: Get the vendor home page overview (alerts, today's sales, upcoming items)
 *     tags: [Home]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Home summary returned successfully
 */
app.get("/stalls/:stallId/home-summary", authenticateToken, validateIdParam("stallId"), homeController.getHomeSummary);

// Promotions: vendor creates/manages, checkout auto-applies - Jeffy
app.get("/promotions/active", promotionController.getActivePromotionsForItems);
app.get("/stalls/:stallId/promotions", validateIdParam("stallId"), promotionController.getPromotionsByStall);
app.post("/promotions", authenticateToken, validatePromotionBody, promotionController.createPromotion);
app.put("/promotions/:id", authenticateToken, validateIdParam("id"), validatePromotionUpdate, promotionController.setPromotionActive);
app.delete("/promotions/:id", authenticateToken, validateIdParam("id"), promotionController.deletePromotion);

// Pop-up notifications, pushed when a vendor creates a promotion - Jeffy/Kyran
/**
 * @swagger
 * /notifications/broadcast:
 *   get:
 *     summary: Get active broadcast notifications (visible to every patron)
 *     description: Polled every 15s by the frontend toast popup - returns currently-running promo notifications with no specific PatronID (i.e. sent to everyone).
 *     tags: [Notifications]
 *     responses:
 *       200:
 *         description: Broadcast notifications returned successfully
 */
app.get("/notifications/broadcast", notificationController.getBroadcastNotifications);
/**
 * @swagger
 * /patrons/{patronId}/notifications:
 *   get:
 *     summary: Get active notifications targeted at a specific patron, plus all broadcast notifications
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: patronId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notifications returned successfully
 *       400:
 *         description: Invalid patron ID
 */
app.get("/patrons/:patronId/notifications", validateIdParam("patronId"), notificationController.getNotifications);
/**
 * @swagger
 * /notifications/{id}/read:
 *   put:
 *     summary: Mark a notification as read
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       404:
 *         description: Notification not found
 */
app.put("/notifications/:id/read", validateIdParam("id"), notificationController.markRead);
// Vendor Orders + Refunds (Vendor Management) - Zong You
/**
 * @swagger
 * /stalls/{stallId}/orders/incoming:
 *   get:
 *     summary: Get every order for a stall (all statuses), used by the vendor Orders page
 *     tags: [VendorOrders]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Orders returned successfully
 */
app.get("/stalls/:stallId/orders/incoming", authenticateToken, validateIdParam("stallId"), vendorOrderController.getIncomingOrders);
// (Order status updates go through /orders/:id/status registered earlier -
// a duplicate registration of this same route used to exist here pointing
// at a second, unreachable controller. Removed since Express only ever
// runs the first-registered match for a given path+method anyway.)
/**
 * @swagger
 * /orders/{id}/refund:
 *   post:
 *     summary: Process a refund for a cancelled order (moves it to Refunded status)
 *     tags: [VendorOrders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Refund processed successfully
 *       400:
 *         description: Order is not in Cancelled status, or was already refunded
 *       404:
 *         description: Order not found
 */
app.post("/orders/:id/refund", authenticateToken, validateIdParam("id"), vendorOrderController.processRefund);
/**
 * @swagger
 * /stalls/{stallId}/refunds:
 *   get:
 *     summary: Get the stall's refund history
 *     tags: [VendorOrders]
 *     parameters:
 *       - in: path
 *         name: stallId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Refund history returned successfully
 */
app.get("/stalls/:stallId/refunds", authenticateToken, validateIdParam("stallId"), vendorOrderController.getRefunds);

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
