const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

const VALID_VENDOR_STATUSES = ["Preparing", "Ready", "Completed"];

// Read: vendor's incoming orders for their stall, with refund status and
// each order's line items (for the "Order" column) attached
async function getOrdersByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const ordersResult = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT o.*,
                   CASE WHEN r.RefundID IS NOT NULL THEN 1 ELSE 0 END AS IsRefunded
            FROM Orders o
            LEFT JOIN Refund r ON r.OrderID = o.OrderID
            WHERE o.StallID = @StallID
            ORDER BY o.OrderDateTime DESC
        `);

    const itemsResult = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT oi.OrderID, oi.ItemName, oi.Quantity
            FROM OrderItems oi
            JOIN Orders o ON oi.OrderID = o.OrderID
            WHERE o.StallID = @StallID
            ORDER BY oi.OrderItemID ASC
        `);

    const itemsByOrderId = {};
    for (const item of itemsResult.recordset) {
        if (!itemsByOrderId[item.OrderID]) itemsByOrderId[item.OrderID] = [];
        itemsByOrderId[item.OrderID].push(item);
    }

    return ordersResult.recordset.map(order => ({
        ...order,
        Items: itemsByOrderId[order.OrderID] || [],
    }));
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
// Also moves OrderStatus from Cancelled to Refunded, atomically with the
// Refund row insert, so "refunded" is a real order state, not just an
// inferred fact from a row existing in the Refund table.
async function createRefund(orderId) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    try {
        await transaction.begin();

        const insertRequest = new sql.Request(transaction);
        const result = await insertRequest
            .input("OrderID", sql.Int, orderId)
            .query(`
                INSERT INTO Refund (OrderID, Amount)
                OUTPUT INSERTED.RefundID
                SELECT OrderID, TotalAmount
                FROM Orders WHERE OrderID = @OrderID
            `);

        const statusRequest = new sql.Request(transaction);
        await statusRequest
            .input("OrderID", sql.Int, orderId)
            .query(`UPDATE Orders SET OrderStatus = 'Refunded' WHERE OrderID = @OrderID`);

        await transaction.commit();
        return result.recordset[0].RefundID;
    } catch (err) {
        try { await transaction.rollback(); } catch (rollbackErr) {
            console.error("Error rolling back refund transaction:", rollbackErr);
        }
        throw err;
    }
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
