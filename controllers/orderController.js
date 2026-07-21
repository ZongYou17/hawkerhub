const menuModel = require("../models/menuModel");
const orderModel = require("../models/orderModel");
const emailService = require("../services/emailService");

// POST /orders/checkout
async function checkout(req, res) {
    try {
        const { customerName, customerEmail, items } = req.body;
        const patronId = req.user?.patronId || null;

        const stallGroups = {};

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

            const subtotal = menuItem.Price * cartItem.quantity;

            stallGroups[menuItem.StallID].items.push({
                menuItemId: menuItem.MenuItemID,
                itemName: menuItem.ItemName,
                unitPrice: menuItem.Price,
                quantity: cartItem.quantity,
                subtotal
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

            const subtotal = menuItem.Price * cartItem.quantity;
            newItems.push({
                menuItemId: menuItem.MenuItemID,
                itemName: menuItem.ItemName,
                unitPrice: menuItem.Price,
                quantity: cartItem.quantity,
                subtotal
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
        //req.user = { patronId: 1 };   // TEMPORARY - remove once real auth exists
        const patronId = req.user?.patronId;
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


async function getOrderHistory(req, res) {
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
}

module.exports = {
    checkout,
    getOrder,
    getOrderHistory,
    updateOrder,
    cancelOrder,
    getMyOrderHistory
};