const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

const VALID_VENDOR_STATUSES = ["Preparing", "Ready", "Completed"];

// Read: vendor's incoming orders for their stall, with refund status attached
async function getOrdersByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT o.*,
                   CASE WHEN r.RefundID IS NOT NULL THEN 1 ELSE 0 END AS IsRefunded
            FROM Orders o
            LEFT JOIN Refund r ON r.OrderID = o.OrderID
            WHERE o.StallID = @StallID
            ORDER BY o.OrderDateTime DESC
        `);
    return result.recordset;
}

async function getOrderById(orderId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("OrderID", sql.Int, orderId)
        .query(`SELECT * FROM Orders WHERE OrderID = @OrderID`);
    return result.recordset[0];
}

// Update: vendor progresses order status. Only Preparing/Ready/Completed are
// allowed here - vendors never set Pending (automatic on checkout) or
// Cancelled (that's the patron's own action, via Savion's cancelOrder).
async function updateOrderStatus(orderId, status) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("OrderID", sql.Int, orderId)
        .input("OrderStatus", sql.VarChar, status)
        .query(`
            UPDATE Orders
            SET OrderStatus = @OrderStatus
            OUTPUT INSERTED.OrderID, INSERTED.OrderStatus
            WHERE OrderID = @OrderID
        `);
    return result.recordset[0];
}

async function getRefundByOrderId(orderId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("OrderID", sql.Int, orderId)
        .query(`SELECT * FROM Refund WHERE OrderID = @OrderID`);
    return result.recordset[0];
}

// Create: vendor presses "Refund" on a cancelled order. Amount is ALWAYS pulled
// directly from the order's own TotalAmount - never entered manually.
async function createRefund(orderId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("OrderID", sql.Int, orderId)
        .query(`
            INSERT INTO Refund (OrderID, Amount)
            OUTPUT INSERTED.RefundID
            SELECT OrderID, TotalAmount
            FROM Orders WHERE OrderID = @OrderID
        `);
    return result.recordset[0].RefundID;
}

async function getRefundsByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT r.*, o.TotalAmount AS OrderTotalAmount, o.CustomerName
            FROM Refund r
            JOIN Orders o ON r.OrderID = o.OrderID
            WHERE o.StallID = @StallID
            ORDER BY r.RefundID DESC
        `);
    return result.recordset;
}

module.exports = {
    VALID_VENDOR_STATUSES,
    getOrdersByStall,
    getOrderById,
    updateOrderStatus,
    getRefundByOrderId,
    createRefund,
    getRefundsByStall,
};
