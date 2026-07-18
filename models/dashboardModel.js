const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// ASSUMPTION: this queries an Order(OrderID, StallID, OrderDate, TotalAmount,
// PaymentStatus) and OrderItem(OrderItemID, OrderID, MenuItemID, Quantity, Subtotal)
// table, matching the case study. If your teammate's checkout/order tables use
// different column names, update the column names below to match theirs.

async function getSalesSummary(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const summaryResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT
                    COUNT(*) AS TotalOrders,
                    ISNULL(SUM(TotalAmount), 0) AS TotalRevenue,
                    ISNULL(AVG(TotalAmount), 0) AS AverageOrderValue
                FROM [Order]
                WHERE StallID = @StallID
            `);

        const topItemResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 mi.ItemName, SUM(oi.Quantity) AS TotalQuantitySold
                FROM OrderItem oi
                JOIN [Order] o ON oi.OrderID = o.OrderID
                JOIN MenuItem mi ON oi.MenuItemID = mi.MenuItemID
                WHERE o.StallID = @StallID
                GROUP BY mi.ItemName
                ORDER BY TotalQuantitySold DESC
            `);

        return {
            ...summaryResult.recordset[0],
            topItem: topItemResult.recordset[0] || null,
        };
    } finally {
        await connection.close();
    }
}

async function getDailySales(stallId, days) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .input("Days", sql.Int, days)
            .query(`
                SELECT
                    CAST(OrderDate AS DATE) AS SaleDate,
                    COUNT(*) AS OrderCount,
                    SUM(TotalAmount) AS Revenue
                FROM [Order]
                WHERE StallID = @StallID
                    AND OrderDate >= DATEADD(DAY, -@Days, CAST(GETDATE() AS DATE))
                GROUP BY CAST(OrderDate AS DATE)
                ORDER BY SaleDate ASC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

async function getWeeklyPerformance(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const thisWeekResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM [Order]
                WHERE StallID = @StallID AND OrderDate >= DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
            `);

        const lastWeekResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM [Order]
                WHERE StallID = @StallID
                    AND OrderDate >= DATEADD(DAY, -13, CAST(GETDATE() AS DATE))
                    AND OrderDate < DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
            `);

        const thisWeekRevenue = thisWeekResult.recordset[0].Revenue;
        const lastWeekRevenue = lastWeekResult.recordset[0].Revenue;
        const weeklyAverage = thisWeekRevenue / 7;

        let performanceChangePercent = 0;
        if (lastWeekRevenue > 0) {
            performanceChangePercent = ((thisWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100;
        } else if (thisWeekRevenue > 0) {
            performanceChangePercent = 100;
        }

        return {
            thisWeekRevenue,
            lastWeekRevenue,
            weeklyAverage,
            performanceChangePercent: Math.round(performanceChangePercent * 10) / 10,
        };
    } finally {
        await connection.close();
    }
}

// Analytics & Reporting: most popular menu items by quantity sold
async function getPopularItems(stallId, limit) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .input("Limit", sql.Int, limit)
            .query(`
                SELECT TOP (@Limit)
                    mi.MenuItemID,
                    mi.ItemName,
                    mi.Price,
                    SUM(oi.Quantity) AS TotalQuantitySold,
                    SUM(oi.Subtotal) AS TotalRevenue
                FROM OrderItem oi
                JOIN [Order] o ON oi.OrderID = o.OrderID
                JOIN MenuItem mi ON oi.MenuItemID = mi.MenuItemID
                WHERE o.StallID = @StallID
                GROUP BY mi.MenuItemID, mi.ItemName, mi.Price
                ORDER BY TotalQuantitySold DESC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

// Analytics & Reporting: order volume grouped by hour of day, to find peak hours
async function getPeakHours(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT
                    DATEPART(HOUR, OrderDate) AS HourOfDay,
                    COUNT(*) AS OrderCount,
                    SUM(TotalAmount) AS Revenue
                FROM [Order]
                WHERE StallID = @StallID
                GROUP BY DATEPART(HOUR, OrderDate)
                ORDER BY HourOfDay ASC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

module.exports = {
    getSalesSummary,
    getDailySales,
    getWeeklyPerformance,
    getPopularItems,
    getPeakHours,
};
