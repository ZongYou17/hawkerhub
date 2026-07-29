const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// Vendor Management: active rental agreement + days until it expires
async function getRentalAlert(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 RentalID, EndDate,
                       DATEDIFF(DAY, CAST(GETDATE() AS DATE), EndDate) AS DaysUntilExpiry
                FROM RentalAgreement
                WHERE StallID = @StallID AND Status = 'Active'
                ORDER BY StartDate DESC
            `);
        return result.recordset[0] || null;
    } finally {
    }
}

// Vendor Management / Analytics: current hygiene grade + how many days it's valid for
async function getHygieneAlert(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 Grade, EndDate,
                       DATEDIFF(DAY, CAST(GETDATE() AS DATE), EndDate) AS DaysRemaining
                FROM HygieneGrade
                WHERE StallID = @StallID
                ORDER BY StartDate DESC
            `);
        return result.recordset[0] || null;
    } finally {
    }
}

// Analytics & Reporting: count of feedback/complaints that haven't been replied to yet.
// "Unreplied" means a feedback with ZERO rows in FeedbackReply (replies now live in
// their own table, not a VendorReply column on Feedback).
async function getUnrepliedFeedbackCount(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT COUNT(*) AS UnrepliedCount
                FROM Feedback f
                LEFT JOIN (SELECT DISTINCT FeedbackID FROM FeedbackReply) fr
                    ON fr.FeedbackID = f.FeedbackID
                WHERE f.StallID = @StallID AND fr.FeedbackID IS NULL
            `);
        return result.recordset[0].UnrepliedCount;
    } finally {
    }
}

// Analytics & Reporting: today's order count + revenue for this stall
async function getTodaySales(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT
                    COUNT(*) AS OrderCount,
                    ISNULL(SUM(TotalAmount), 0) AS Revenue
                FROM dbo.Orders
                WHERE StallID = @StallID
                    AND CAST(OrderDateTime AS DATE) = CAST(GETDATE() AS DATE)
            `);
        return result.recordset[0];
    } finally {
    }
}

module.exports = { getRentalAlert, getHygieneAlert, getUnrepliedFeedbackCount, getTodaySales };
