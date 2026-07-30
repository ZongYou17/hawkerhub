const sql = require("mssql");
const dbConfig = require("../dbConfig");

// ordersData: array of { stallId, partonId, customerName, Email, totalAmount, items: [{menuItemId, itemName, unitPrice, quantity, subtotal}] }
// Creates one order per stall, all within a single atomic transaction.
async function createOrders(ordersData) {
    let connection;
    let transaction;
    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const createdOrders = [];

        for (const order of ordersData) {
            const orderRequest = new sql.Request(transaction);
            const orderResult = await orderRequest
                .input("stallId", sql.Int, order.stallId)
                .input("patronId", sql.Int, order.patronId || null)
                .input("customerName", sql.NVarChar, order.customerName)
                .input("customerEmail", sql.NVarChar, order.customerEmail)
                .input("totalAmount", sql.Decimal(10, 2), order.totalAmount)
                .query(`INSERT INTO Orders (StallID, PatronID, CustomerName, Email, TotalAmount)
                        OUTPUT INSERTED.OrderID, INSERTED.OrderDateTime, INSERTED.OrderStatus
                        VALUES (@stallId, @patronId, @customerName, @customerEmail, @totalAmount)`);

            const newOrderId = orderResult.recordset[0].OrderID;

            for (const item of order.items) {
                const itemRequest = new sql.Request(transaction);
                await itemRequest
                    .input("orderId", sql.Int, newOrderId)
                    .input("menuItemId", sql.Int, item.menuItemId)
                    .input("itemName", sql.NVarChar, item.itemName)
                    .input("unitPrice", sql.Decimal(10, 2), item.unitPrice)
                    .input("quantity", sql.Int, item.quantity)
                    .input("subtotal", sql.Decimal(10, 2), item.subtotal)
                    .query(`INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal)
                            VALUES (@orderId, @menuItemId, @itemName, @unitPrice, @quantity, @subtotal)`);
            }

            createdOrders.push({
                orderId: newOrderId,
                stallId: order.stallId,
                totalAmount: order.totalAmount,
                orderDateTime: orderResult.recordset[0].OrderDateTime,
                orderStatus: orderResult.recordset[0].OrderStatus
            });
        }

        await transaction.commit();
        return createdOrders;
    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error("Error rolling back transaction:", rollbackErr);
            }
        }
        console.error("Error in createOrders:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

async function getOrderById(orderId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const orderResult = await connection.request()
            .input("orderId", sql.Int, orderId)
            .query(`SELECT o.OrderID, o.StallID, s.StallName, o.CustomerName, o.Email,
                           o.OrderStatus, o.TotalAmount, o.OrderDateTime
                    FROM Orders o
                    JOIN Stall s ON o.StallID = s.StallID
                    WHERE o.OrderID = @orderId`);

        const order = orderResult.recordset[0];
        if (!order) {
            return null;
        }

        const itemsResult = await connection.request()
            .input("orderId", sql.Int, orderId)
            .query(`SELECT OrderItemID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal
                    FROM OrderItems
                    WHERE OrderID = @orderId`);

        order.items = itemsResult.recordset;
        return order;
    } catch (err) {
        console.error("Error in getOrderById:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

// client sends back the OrderIDs it has stored in localStorage
async function getOrdersByIds(orderIds) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        const paramNames = orderIds.map((id, index) => {
            const paramName = `orderId${index}`;
            request.input(paramName, sql.Int, id);
            return `@${paramName}`;
        });

        const result = await request.query(`
            SELECT o.OrderID, o.StallID, s.StallName, s.Location, o.CustomerName, o.Email,
                   o.OrderStatus, o.TotalAmount, o.OrderDateTime
            FROM Orders o
            JOIN Stall s ON o.StallID = s.StallID
            WHERE o.OrderID IN (${paramNames.join(", ")})
            ORDER BY o.OrderDateTime DESC
        `);

        const orders = result.recordset;

        for (const order of orders) {
            const itemsResult = await connection.request()
                .input("orderId", sql.Int, order.OrderID)
                .query(`SELECT ItemName, Quantity FROM OrderItems WHERE OrderID = @orderId`);
            order.items = itemsResult.recordset;
        }
        
        return orders;
    } catch (err) {
        console.error("Error in getOrdersByIds:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

async function cancelOrder(orderId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("orderId", sql.Int, orderId)
            .query(`UPDATE Orders
                    SET OrderStatus = 'Cancelled'
                    OUTPUT INSERTED.OrderID, INSERTED.OrderStatus
                    WHERE OrderID = @orderId AND OrderStatus = 'Pending'`);

        if (result.recordset.length > 0) {
            return { success: true, order: result.recordset[0] };
        }

        // No rows updated — figure out why, for a clear error message
        const checkResult = await connection.request()
            .input("orderId", sql.Int, orderId)
            .query(`SELECT OrderID, OrderStatus FROM Orders WHERE OrderID = @orderId`);

        if (checkResult.recordset.length === 0) {
            return { success: false, reason: "NOT_FOUND" };
        }

        return { success: false, reason: "NOT_PENDING", currentStatus: checkResult.recordset[0].OrderStatus };
    } catch (err) {
        console.error("Error in cancelOrder:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

// newItems: [{menuItemId, itemName, unitPrice, quantity, subtotal}]
async function updateOrderItems(orderId, newItems) {
    let connection;
    let transaction;
    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const statusRequest = new sql.Request(transaction);
        const statusResult = await statusRequest
            .input("orderId", sql.Int, orderId)
            .query(`SELECT OrderStatus FROM Orders WHERE OrderID = @orderId`);

        if (statusResult.recordset.length === 0) {
            await transaction.rollback();
            return { success: false, reason: "NOT_FOUND" };
        }

        if (statusResult.recordset[0].OrderStatus !== "Pending") {
            await transaction.rollback();
            return { success: false, reason: "NOT_PENDING", currentStatus: statusResult.recordset[0].OrderStatus };
        }

        const deleteRequest = new sql.Request(transaction);
        await deleteRequest
            .input("orderId", sql.Int, orderId)
            .query(`DELETE FROM OrderItems WHERE OrderID = @orderId`);

        let totalAmount = 0;
        for (const item of newItems) {
            totalAmount += item.subtotal;
            const itemRequest = new sql.Request(transaction);
            await itemRequest
                .input("orderId", sql.Int, orderId)
                .input("menuItemId", sql.Int, item.menuItemId)
                .input("itemName", sql.NVarChar, item.itemName)
                .input("unitPrice", sql.Decimal(10, 2), item.unitPrice)
                .input("quantity", sql.Int, item.quantity)
                .input("subtotal", sql.Decimal(10, 2), item.subtotal)
                .query(`INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal)
                        VALUES (@orderId, @menuItemId, @itemName, @unitPrice, @quantity, @subtotal)`);
        }

        const updateRequest = new sql.Request(transaction);
        const updateResult = await updateRequest
            .input("orderId", sql.Int, orderId)
            .input("totalAmount", sql.Decimal(10, 2), totalAmount)
            .query(`UPDATE Orders
                    SET TotalAmount = @totalAmount
                    OUTPUT INSERTED.OrderID, INSERTED.TotalAmount, INSERTED.OrderStatus
                    WHERE OrderID = @orderId`);

        await transaction.commit();
        return { success: true, order: updateResult.recordset[0] };
    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error("Error rolling back transaction:", rollbackErr);
            }
        }
        console.error("Error in updateOrderItems:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

/*async function deleteOrder(orderId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("orderId", sql.Int, orderId)
            .query(`DELETE FROM Orders WHERE OrderID = @orderId`);
    } catch (err) {
        console.error("Error in deleteOrder:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}
*/

async function getOrdersByPatronId(patronId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("patronId", sql.Int, patronId)
            .query(`SELECT o.OrderID, o.StallID, s.StallName, s.Location, o.CustomerName, o.Email,
                           o.OrderStatus, o.TotalAmount, o.OrderDateTime
                    FROM Orders o
                    JOIN Stall s ON o.StallID = s.StallID
                    WHERE o.PatronID = @patronId
                    ORDER BY o.OrderDateTime DESC`);
        
        const orders = result.recordset;
        
        for (const order of orders) {
            const itemsResult = await connection.request()
                .input("orderId", sql.Int, order.OrderID)
                .query(`SELECT ItemName, Quantity FROM OrderItems WHERE OrderID = @orderId`);
            order.items = itemsResult.recordset;
        }

        return orders;
    } catch (err) {
        console.error("Error in getOrdersByPatronId:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}


module.exports = {
    createOrders,
    getOrderById,
    getOrdersByIds,
    cancelOrder,
    updateOrderItems,
    getOrdersByPatronId
    // deleteOrder
};