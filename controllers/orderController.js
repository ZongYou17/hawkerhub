// NOTE (Jeffy): swapped Savion's menuModel for menuItemModel - menuModel.js
// still SELECTs mi.Description/mi.Category/mi.Likes, columns that don't
// exist on MenuItem (Zong You already hit + fixed the same bug in
// menuItemModel.js). menuModel.getMenuItemById would throw on every real
// checkout call, so this wasn't optional to leave alone - flagged to Savion.
const menuModel = require("../models/menuItemModel");
const orderModel = require("../models/orderModel");
const emailService = require("../services/emailService");
const jswt = require("jsonwebtoken");
// Jeffy - auto-apply active promotions at checkout
const promotionModel = require("../models/promotionModel");
const { applyPromotion } = require("../utils/promotionUtils");

function getUserFromToken(req) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    console.log("Raw auth header:", authHeader);
    console.log("Extracted token:", token);
    if (!token) return null;

    try {
        return jswt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
        console.error("Token verification failed:", err.message);
        return null;
    }
}

// POST /orders/checkout
async function checkout(req, res) {
    try {
        const { customerName, customerEmail, items } = req.body;
        console.log("Decoded user from token:", req.user);
        let patronId;
        if (req.user.role === "Guest") {
            patronId = null;
        } else {
            patronId = req.user.userID;
        }
        

        const stallGroups = {};

        // Fetch active promotions for every item in the cart in one go, so
        // we don't hit the DB per-item just to check for a discount
        const activePromotions = await promotionModel.getActivePromotionsForMenuItems(
            items.map((cartItem) => cartItem.menuItemId)
        );
        const promotionByMenuItemId = {};
        for (const promo of activePromotions) {
            promotionByMenuItemId[promo.MenuItemID] = promo;
        }

        for (const cartItem of items) {
            const menuItem = await menuModel.getMenuItemById(cartItem.menuItemId);

            if (!menuItem) {
                return res.status(400).json({
                    error: `Menu item ${cartItem.menuItemId} is unavailable or does not exist`
                });
            }

            if (!stallGroups[menuItem.StallID]) {
                stallGroups[menuItem.StallID] = {
                    stallId: menuItem.StallID,
                    patronId,
                    customerName,
                    customerEmail,
                    items: [],
                    totalAmount: 0
                };
            }

            // Auto-apply the item's active promo (if any) - this is the
            // whole point of the promotions feature: the customer never has
            // to enter a code, it just applies at checkout.
            const promo = promotionByMenuItemId[menuItem.MenuItemID];
            let subtotal = menuItem.Price * cartItem.quantity;
            let discountAmount = 0;
            let promotionId = null;

            if (promo) {
                const result = applyPromotion(promo.PromoType, menuItem.Price, cartItem.quantity);
                subtotal = result.discountedSubtotal;
                discountAmount = result.discountAmount;
                promotionId = promo.PromotionID;
            }

            stallGroups[menuItem.StallID].items.push({
                menuItemId: menuItem.MenuItemID,
                itemName: menuItem.ItemName,
                unitPrice: menuItem.Price,
                quantity: cartItem.quantity,
                subtotal,
                discountAmount,
                promotionId
            });

            stallGroups[menuItem.StallID].totalAmount += subtotal;
        }

        const ordersData = Object.values(stallGroups);
        const createdOrders = await orderModel.createOrders(ordersData);

        try {
            await emailService.sendOrderReceipt(
                customerEmail, customerName, ordersData
            );
        } catch (emailErr) {
            console.error("Error sending order receipt email:", emailErr);
            console.error("SendGrid error details:", JSON.stringify(emailErr.response?.body, null, 2));   
        }

        res.status(201).json({
            message: "Order placed successfully",
            orders: createdOrders
        });
    } catch (err) {
        console.error("Error during checkout:", err);
        res.status(500).json({ error: "Failed to place order" });
    }
}

// GET /orders/:id
async function getOrder(req, res) {
    try {
        const orderId = parseInt(req.params.id);
        const order = await orderModel.getOrderById(orderId);
        if (!order) {
            return res.status(404).json({ error: "Order not found" });
        }
        res.status(200).json(order);
    } catch (err) {
        console.error("Error fetching order:", err);
        res.status(500).json({ error: "Failed to fetch order" });
    }
}

// GET /orders/history?orderIds=1,2,3
async function getOrderHistory(req, res) {
    try {
        const orderIds = (req.query.orderIds || "")
            .split(",")
            .map((id) => parseInt(id.trim()))
            .filter((id) => !isNaN(id));

        if (orderIds.length === 0) {
            return res.status(200).json([]);
        }

        const orders = await orderModel.getOrdersByIds(orderIds);
        res.status(200).json(orders);
    } catch (err) {
        console.error("Error fetching order history:", err);
        res.status(500).json({ error: "Failed to fetch order history" });
    }
}

// PUT /orders/:id
async function updateOrder(req, res) {
    try {
        const orderId = parseInt(req.params.id);
        const { items } = req.body;

        const existingOrder = await orderModel.getOrderById(orderId);
        if (!existingOrder) {
            return res.status(404).json({ error: "Order not found" });
        }

        if (existingOrder.OrderStatus !== "Pending") {
            return res.status(409).json({
                error: `Order cannot be edited because it is already ${existingOrder.OrderStatus}`
            });
        }

        const newItems = [];
        let totalAmount = 0;

        const activePromotions = await promotionModel.getActivePromotionsForMenuItems(
            items.map((cartItem) => cartItem.menuItemId)
        );
        const promotionByMenuItemId = {};
        for (const promo of activePromotions) {
            promotionByMenuItemId[promo.MenuItemID] = promo;
        }

        for (const cartItem of items) {
            const menuItem = await menuModel.getMenuItemById(cartItem.menuItemId);

            if (!menuItem) {
                return res.status(400).json({
                    error: `Menu item ${cartItem.menuItemId} is unavailable or does not exist`
                });
            }

            if (menuItem.StallID !== existingOrder.StallID) {
                return res.status(400).json({
                    error: `Menu item ${cartItem.menuItemId} does not belong to this order's stall`
                });
            }

            const promo = promotionByMenuItemId[menuItem.MenuItemID];
            let subtotal = menuItem.Price * cartItem.quantity;
            let discountAmount = 0;
            let promotionId = null;

            if (promo) {
                const result = applyPromotion(promo.PromoType, menuItem.Price, cartItem.quantity);
                subtotal = result.discountedSubtotal;
                discountAmount = result.discountAmount;
                promotionId = promo.PromotionID;
            }

            newItems.push({
                menuItemId: menuItem.MenuItemID,
                itemName: menuItem.ItemName,
                unitPrice: menuItem.Price,
                quantity: cartItem.quantity,
                subtotal,
                discountAmount,
                promotionId
            });
            totalAmount += subtotal;
        }

        const result = await orderModel.updateOrderItems(orderId, newItems);

        if (!result.success) {
            if (result.reason === "NOT_FOUND") {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(409).json({
                error: `Order cannot be edited because it is already ${result.currentStatus}`
            });
        }

        res.status(200).json({
            message: "Order updated successfully",
            order: result.order
        });
    } catch (err) {
        console.error("Error updating order:", err);
        res.status(500).json({ error: "Failed to update order" });
    }
}

// PUT /orders/:id/cancel
async function cancelOrder(req, res) {
    try {
        const orderId = parseInt(req.params.id);
        const result = await orderModel.cancelOrder(orderId);

        if (!result.success) {
            if (result.reason === "NOT_FOUND") {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(409).json({
                error: `Order cannot be cancelled because it is already ${result.currentStatus}`
            });
        }

        res.status(200).json({
            message: "Order cancelled successfully",
            order: result.order
        });
    } catch (err) {
        console.error("Error cancelling order:", err);
        res.status(500).json({ error: "Failed to cancel order" });
    }
}

/*
async function deleteOrder(req, res) {
    try {
        const orderId = parseInt(req.params.id);
        const result = await orderModel.deleteOrder(orderId);
        res.status(204).json({
            message: "Order deleted successfully"
        });
    } catch (err) {
        console.error("Error deleting order:", err);
        res.status(500).json({ error: "Failed to delete order" });
    }
};
*/
// GET /orders/my-history
async function getMyOrderHistory(req, res) {
    try {
        //req.user = { patronId: 1 };   // TEMPORARY (Testing)
        const patronId = req.user.userID;
        if (!patronId) {
            return res.status(401).json({ error: "Authentication required" });
        }
        const orders = await orderModel.getOrdersByPatronId(patronId);
        res.status(200).json(orders);
    } catch (err) {
        console.error("Error fetching patron order history:", err);
        res.status(500).json({ error: "Failed to fetch order history" });
    }
}


/*async function getOrderHistory(req, res) {
    try {
        const patronId = req.user?.patronId;
        if (!patronId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const ordrs = await orderModel.getOrdersByPatronId(patronId);
        res.status(200).json(ordrs);
    } catch (err) {
        console.error("Error fetching order history:", err);
        res.status(500).json({ error: "Failed to fetch order history" });
    }
}*/

// Kyran/Jeffy
// GET /patrons/:patronId/orders/tracking
// Returns all of a patron's active (not yet Completed/Cancelled) orders with items.
// Frontend polls this every few seconds for near real-time multi-order tracking.
async function trackOrders(req, res) {
    try {
        const patronId = parseInt(req.params.patronId);
        const orders = await orderModel.getActiveOrdersByPatron(patronId);
        res.status(200).json(orders);
    } catch (err) {
        console.error("Error fetching order tracking:", err);
        res.status(500).json({ error: "Failed to fetch order tracking" });
    }
}

// Kyran/Jeffy
// PUT /orders/:id/status  body: { status }
// Vendor-side endpoint to advance an order through Pending -> Preparing -> Ready -> Completed.
async function updateOrderStatus(req, res) {
    try {
        const orderId = parseInt(req.params.id);
        const { status } = req.body;

        const result = await orderModel.updateOrderStatus(orderId, status);

        if (!result.success) {
            if (result.reason === "NOT_FOUND") {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(409).json({
                error: `Order status cannot be changed because it is already ${result.currentStatus}`
            });
        }

        res.status(200).json({
            message: "Order status updated successfully",
            order: result.order
        });
    } catch (err) {
        console.error("Error updating order status:", err);
        res.status(500).json({ error: "Failed to update order status" });
    }
}

// Kyran/Jeffy
// GET /stalls/:stallId/orders/active - vendor-side order queue
async function getActiveOrdersForStall(req, res) {
    try {
        const stallId = parseInt(req.params.stallId);
        const orders = await orderModel.getActiveOrdersByStall(stallId);
        res.status(200).json({ success: true, data: orders });
    } catch (err) {
        console.error("Error fetching stall's active orders:", err);
        res.status(500).json({ success: false, message: "Failed to fetch active orders" });
    }
}



module.exports = {
    checkout,
    getOrder,
    getOrderHistory,
    updateOrder,
    cancelOrder,
    getMyOrderHistory,
    trackOrders,
    updateOrderStatus,
    getActiveOrdersForStall
};