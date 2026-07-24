const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// FIXED: this used to query non-existent [Order]/OrderItem tables with an OrderDate
// column. The real schema (Database-Schema.sql) is:
//   dbo.Orders (OrderID, PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
//   dbo.OrderItems (OrderItemID, OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal)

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
            `);

        const topItemResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 mi.ItemName, SUM(oi.Quantity) AS TotalQuantitySold
                FROM dbo.OrderItems oi
                JOIN dbo.Orders o ON oi.OrderID = o.OrderID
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
    }
}

// Returns all 7 days of the CURRENT calendar week (Monday -> Sunday), including
// days with zero orders, so the chart always shows a full week starting Monday.
async function getDailySales(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            DECLARE @WeekStart DATE = DATEADD(DAY, DATEDIFF(DAY, 0, GETDATE()) / 7 * 7, 0);

            ;WITH Days AS (
                SELECT 0 AS N UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
                UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
            ),
            WeekDates AS (
                SELECT DATEADD(DAY, N, @WeekStart) AS SaleDate FROM Days
            )
            SELECT
                wd.SaleDate,
                ISNULL(COUNT(o.OrderID), 0) AS OrderCount,
                ISNULL(SUM(o.TotalAmount), 0) AS Revenue
            FROM WeekDates wd
            LEFT JOIN dbo.Orders o
                ON CAST(o.OrderDateTime AS DATE) = wd.SaleDate AND o.StallID = @StallID
            GROUP BY wd.SaleDate
            ORDER BY wd.SaleDate ASC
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
                WHERE StallID = @StallID AND OrderDateTime >= DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
            `);

        const lastWeekResult = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM dbo.Orders
                WHERE StallID = @StallID
                    AND OrderDateTime >= DATEADD(DAY, -13, CAST(GETDATE() AS DATE))
                    AND OrderDateTime < DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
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

// Analytics & Reporting: most popular menu items by quantity sold
async function getPopularItems(stallId, limit) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("Limit", sql.Int, limit)
        .query(`
            DECLARE @WeekStart DATE = DATEADD(DAY, DATEDIFF(DAY, 0, GETDATE()) / 7 * 7, 0);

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
                AND o.OrderDateTime >= @WeekStart
                AND o.OrderDateTime < DATEADD(DAY, 7, @WeekStart)
            GROUP BY mi.MenuItemID, mi.ItemName, mi.Price
            ORDER BY TotalQuantitySold DESC
        `);
    return result.recordset;
}

// Analytics & Reporting: order volume grouped by hour of day, to find peak hours
async function getPeakHours(stallId, limit) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("Limit", sql.Int, limit)
        .query(`
            DECLARE @WeekStart DATE = DATEADD(DAY, DATEDIFF(DAY, 0, GETDATE()) / 7 * 7, 0);

            SELECT TOP (@Limit)
                DATEPART(HOUR, OrderDateTime) AS HourOfDay,
                COUNT(*) AS OrderCount,
                SUM(TotalAmount) AS Revenue
            FROM dbo.Orders
            WHERE StallID = @StallID
                AND OrderDateTime >= @WeekStart
                AND OrderDateTime < DATEADD(DAY, 7, @WeekStart)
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
