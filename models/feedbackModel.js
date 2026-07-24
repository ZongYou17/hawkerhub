const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

async function getFeedbackByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT * FROM Feedback
            WHERE StallID = @StallID
            ORDER BY FeedbackID DESC
        `);
    return result.recordset;
}

async function getById(feedbackId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("FeedbackID", sql.Int, feedbackId)
        .query(`SELECT * FROM Feedback WHERE FeedbackID = @FeedbackID`);
    return result.recordset[0];
}

// Satisfaction dashboard summary: average rating + complaint/feedback counts
async function getSatisfactionSummary(stallId) {
    const connection = await sql.connect(connectionConfig);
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
}

// Create (customer submits feedback or a complaint) - Rating is compulsory for both types
async function create({ stallId, type, customerName, content, rating }) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("Type", sql.VarChar, type)
        .input("CustomerName", sql.VarChar, customerName)
        .input("Content", sql.VarChar, content)
        .input("Rating", sql.Int, rating)
        .query(`
            INSERT INTO Feedback (StallID, Type, CustomerName, Content, Rating)
            OUTPUT INSERTED.FeedbackID
            VALUES (@StallID, @Type, @CustomerName, @Content, @Rating)
        `);
    return result.recordset[0].FeedbackID;
}

// Update (vendor replies to a piece of feedback/complaint - also used to edit the existing reply).
// Only one reply is allowed at a time - the vendor must delete the current
// reply before a new one can be added.
async function reply(feedbackId, replyMessage) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("FeedbackID", sql.Int, feedbackId)
        .input("VendorReply", sql.VarChar, replyMessage)
        .query(`
            UPDATE Feedback
            SET VendorReply = @VendorReply
            WHERE FeedbackID = @FeedbackID
        `);
    return result.rowsAffected[0] > 0;
}

// Delete (vendor removes their reply only - the feedback/complaint itself stays;
// this frees the feedback up so a new reply can be added again)
async function deleteReply(feedbackId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("FeedbackID", sql.Int, feedbackId)
        .query(`
            UPDATE Feedback
            SET VendorReply = NULL
            WHERE FeedbackID = @FeedbackID
        `);
    return result.rowsAffected[0] > 0;
}

module.exports = { getFeedbackByStall, getById, getSatisfactionSummary, create, reply, deleteReply };
