const vendorOrderModel = require("../models/vendorOrderModel");

// GET /stalls/:stallId/orders/incoming
async function getIncomingOrders(req, res, next) {
    try {
        const orders = await vendorOrderModel.getOrdersByStall(req.params.stallId);
        res.json({ success: true, data: orders });
    } catch (err) {
        next(err);
    }
}

// PUT /orders/:id/status  body: { status }
async function updateOrderStatus(req, res, next) {
    try {
        const { status } = req.body;
        if (!vendorOrderModel.VALID_VENDOR_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `status must be one of: ${vendorOrderModel.VALID_VENDOR_STATUSES.join(", ")}`,
            });
        }

        const existing = await vendorOrderModel.getOrderById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (existing.OrderStatus === "Cancelled") {
            return res.status(409).json({ success: false, message: "Cannot update status of a cancelled order" });
        }

        const updated = await vendorOrderModel.updateOrderStatus(req.params.id, status);
        res.json({ success: true, message: "Order status updated", data: updated });
    } catch (err) {
        next(err);
    }
}

// POST /orders/:id/refund
// Amount is always auto-filled from the order's own TotalAmount - no body needed.
async function processRefund(req, res, next) {
    try {
        const existing = await vendorOrderModel.getOrderById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (existing.OrderStatus !== "Cancelled") {
            return res.status(409).json({ success: false, message: "Only cancelled orders can be refunded" });
        }

        const alreadyRefunded = await vendorOrderModel.getRefundByOrderId(req.params.id);
        if (alreadyRefunded) {
            return res.status(409).json({ success: false, message: "This order has already been refunded" });
        }

        const newRefundId = await vendorOrderModel.createRefund(req.params.id);
        res.status(201).json({
            success: true,
            message: "Refund processed",
            refundId: newRefundId,
            amount: existing.TotalAmount,
        });
    } catch (err) {
        next(err);
    }
}

// GET /stalls/:stallId/refunds
async function getRefunds(req, res, next) {
    try {
        const refunds = await vendorOrderModel.getRefundsByStall(req.params.stallId);
        res.json({ success: true, data: refunds });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getIncomingOrders,
    updateOrderStatus,
    processRefund,
    getRefunds,
};
