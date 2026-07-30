const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// FIXED: this used to query non-existent [Order]/OrderItem tables with an OrderDate
// column. The real schema (Database-Schema.sql) is:
//   dbo.Orders (OrderID, PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
//   dbo.OrderItems (OrderItemID, OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal)
<<<<<<< HEAD
=======
//
// ZY ADDED: every query below now excludes refunded orders (via NOT IN against
// the Refund table), so sales figures automatically re-adjust downward the
// moment a vendor processes a refund - no manual re-sync needed since these
// are live queries.
>>>>>>> main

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
                FROM dbo.Orders
                WHERE StallID = @StallID
<<<<<<< HEAD
=======
                    AND OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
            `);

        const topItemResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 mi.ItemName, SUM(oi.Quantity) AS TotalQuantitySold
                FROM dbo.OrderItems oi
                JOIN dbo.Orders o ON oi.OrderID = o.OrderID
                JOIN MenuItem mi ON oi.MenuItemID = mi.MenuItemID
                WHERE o.StallID = @StallID
<<<<<<< HEAD
=======
                    AND o.OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
                GROUP BY mi.ItemName
                ORDER BY TotalQuantitySold DESC
            `);

        return {
            ...summaryResult.recordset[0],
            topItem: topItemResult.recordset[0] || null,
        };
    } finally {
    }
}

// Returns a rolling 7-day window ENDING TODAY (today back through exactly 6 days
// ago) - NOT a fixed Monday-Sunday calendar week. So if today is Sunday, the
// range starts last Monday; if today is Wednesday, it starts last Thursday.
// This guarantees every day shown has already happened - never a future day.
async function getDailySales(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            DECLARE @RangeStart DATE = DATEADD(DAY, -6, CAST(GETDATE() AS DATE));

            ;WITH Days AS (
                SELECT 0 AS N UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
                UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
            ),
            RangeDates AS (
                SELECT DATEADD(DAY, N, @RangeStart) AS SaleDate FROM Days
            )
            SELECT
                rd.SaleDate,
                ISNULL(COUNT(o.OrderID), 0) AS OrderCount,
                ISNULL(SUM(o.TotalAmount), 0) AS Revenue
            FROM RangeDates rd
            LEFT JOIN dbo.Orders o
<<<<<<< HEAD
                ON CAST(o.OrderDateTime AS DATE) = rd.SaleDate AND o.StallID = @StallID
=======
                ON CAST(o.OrderDateTime AS DATE) = rd.SaleDate
                AND o.StallID = @StallID
                AND o.OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
            GROUP BY rd.SaleDate
            ORDER BY rd.SaleDate ASC
        `);
    return result.recordset;
}

async function getWeeklyPerformance(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const thisWeekResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM dbo.Orders
<<<<<<< HEAD
                WHERE StallID = @StallID AND OrderDateTime >= DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
=======
                WHERE StallID = @StallID
                    AND OrderDateTime >= DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
                    AND OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
            `);

        const lastWeekResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM dbo.Orders
                WHERE StallID = @StallID
                    AND OrderDateTime >= DATEADD(DAY, -13, CAST(GETDATE() AS DATE))
                    AND OrderDateTime < DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
<<<<<<< HEAD
=======
                    AND OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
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
    }
}

// Analytics & Reporting: most popular menu items by quantity sold, over the
// same rolling 7-day window ending today (not a fixed Monday-Sunday week).
async function getPopularItems(stallId, limit) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("Limit", sql.Int, limit)
        .query(`
            DECLARE @RangeStart DATE = DATEADD(DAY, -6, CAST(GETDATE() AS DATE));

            SELECT TOP (@Limit)
                mi.MenuItemID,
                mi.ItemName,
                mi.Price,
                SUM(oi.Quantity) AS TotalQuantitySold,
                SUM(oi.Subtotal) AS TotalRevenue
            FROM dbo.OrderItems oi
            JOIN dbo.Orders o ON oi.OrderID = o.OrderID
            JOIN MenuItem mi ON oi.MenuItemID = mi.MenuItemID
            WHERE o.StallID = @StallID
                AND o.OrderDateTime >= @RangeStart
                AND o.OrderDateTime < DATEADD(DAY, 1, CAST(GETDATE() AS DATE))
<<<<<<< HEAD
=======
                AND o.OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
            GROUP BY mi.MenuItemID, mi.ItemName, mi.Price
            ORDER BY TotalQuantitySold DESC
        `);
    return result.recordset;
}

// Analytics & Reporting: order volume grouped by hour of day, to find peak hours,
// over the same rolling 7-day window ending today.
async function getPeakHours(stallId, limit) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("Limit", sql.Int, limit)
        .query(`
            DECLARE @RangeStart DATE = DATEADD(DAY, -6, CAST(GETDATE() AS DATE));

            SELECT TOP (@Limit)
                DATEPART(HOUR, OrderDateTime) AS HourOfDay,
                COUNT(*) AS OrderCount,
                SUM(TotalAmount) AS Revenue
            FROM dbo.Orders
            WHERE StallID = @StallID
                AND OrderDateTime >= @RangeStart
                AND OrderDateTime < DATEADD(DAY, 1, CAST(GETDATE() AS DATE))
<<<<<<< HEAD
=======
                AND OrderID NOT IN (SELECT OrderID FROM Refund)
>>>>>>> main
            GROUP BY DATEPART(HOUR, OrderDateTime)
            ORDER BY OrderCount DESC
        `);
    return result.recordset;
}

module.exports = {
    getSalesSummary,
    getDailySales,
    getWeeklyPerformance,
    getPopularItems,
    getPeakHours,
};
