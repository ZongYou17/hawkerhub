const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

async function getFeedbackByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT * FROM Feedback
                WHERE StallID = @StallID
                ORDER BY CreatedAt DESC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

async function getById(feedbackId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("FeedbackID", sql.Int, feedbackId)
            .query(`SELECT * FROM Feedback WHERE FeedbackID = @FeedbackID`);
        return result.recordset[0];
    } finally {
        await connection.close();
    }
}

// Satisfaction dashboard summary: average rating + complaint/feedback counts
async function getSatisfactionSummary(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT
                    ISNULL(AVG(CAST(Rating AS FLOAT)), 0) AS AverageRating,
                    COUNT(CASE WHEN Type = 'Feedback' THEN 1 END) AS FeedbackCount,
                    COUNT(CASE WHEN Type = 'Complaint' THEN 1 END) AS ComplaintCount,
                    COUNT(CASE WHEN VendorReply IS NULL THEN 1 END) AS UnrepliedCount
                FROM Feedback
                WHERE StallID = @StallID
            `);
        return result.recordset[0];
    } finally {
        await connection.close();
    }
}

// Create (customer submits feedback or a complaint)
async function create({ stallId, type, customerName, content, rating }) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .input("Type", sql.VarChar, type)
            .input("CustomerName", sql.VarChar, customerName)
            .input("Content", sql.VarChar, content)
            .input("Rating", sql.Int, rating || null)
            .query(`
                INSERT INTO Feedback (StallID, Type, CustomerName, Content, Rating)
                OUTPUT INSERTED.FeedbackID
                VALUES (@StallID, @Type, @CustomerName, @Content, @Rating)
            `);
        return result.recordset[0].FeedbackID;
    } finally {
        await connection.close();
    }
}

// Update (vendor replies to a piece of feedback/complaint)
async function reply(feedbackId, replyMessage) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("FeedbackID", sql.Int, feedbackId)
            .input("VendorReply", sql.VarChar, replyMessage)
            .query(`
                UPDATE Feedback
                SET VendorReply = @VendorReply, RepliedAt = GETDATE()
                WHERE FeedbackID = @FeedbackID
            `);
        return result.rowsAffected[0] > 0;
    } finally {
        await connection.close();
    }
}

async function remove(feedbackId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("FeedbackID", sql.Int, feedbackId)
            .query(`DELETE FROM Feedback WHERE FeedbackID = @FeedbackID`);
        return result.rowsAffected[0] > 0;
    } finally {
        await connection.close();
    }
}

module.exports = { getFeedbackByStall, getById, getSatisfactionSummary, create, reply, remove };
