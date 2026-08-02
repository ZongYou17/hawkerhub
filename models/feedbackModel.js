const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// Feedback list for a stall, with every reply attached as a Replies[] array
// (oldest reply first)
async function getFeedbackByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const feedbackResult = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT f.*, m.ItemName
            FROM Feedback f
            LEFT JOIN MenuItem m ON f.MenuItemID = m.MenuItemID
            WHERE f.StallID = @StallID
            ORDER BY f.FeedbackID DESC
        `);

    const repliesResult = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT fr.*
            FROM FeedbackReply fr
            JOIN Feedback f ON fr.FeedbackID = f.FeedbackID
            WHERE f.StallID = @StallID
            ORDER BY fr.ReplyID ASC
        `);

    const repliesByFeedbackId = {};
    for (const reply of repliesResult.recordset) {
        if (!repliesByFeedbackId[reply.FeedbackID]) repliesByFeedbackId[reply.FeedbackID] = [];
        repliesByFeedbackId[reply.FeedbackID].push(reply);
    }

    return feedbackResult.recordset.map(item => ({
        ...item,
        Replies: repliesByFeedbackId[item.FeedbackID] || [],
    }));
}

async function getById(feedbackId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("FeedbackID", sql.Int, feedbackId)
        .query(`SELECT * FROM Feedback WHERE FeedbackID = @FeedbackID`);
    return result.recordset[0];
}

async function getReplyById(replyId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("ReplyID", sql.Int, replyId)
        .query(`SELECT * FROM FeedbackReply WHERE ReplyID = @ReplyID`);
    return result.recordset[0];
}

// Satisfaction dashboard summary: average rating + complaint/feedback counts.
// "Unreplied" now means a feedback with ZERO rows in FeedbackReply.
async function getSatisfactionSummary(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT
                ISNULL(AVG(CAST(f.Rating AS FLOAT)), 0) AS AverageRating,
                COUNT(CASE WHEN f.Type = 'Feedback' THEN 1 END) AS FeedbackCount,
                COUNT(CASE WHEN f.Type = 'Complaint' THEN 1 END) AS ComplaintCount,
                COUNT(CASE WHEN fr.FeedbackID IS NULL THEN 1 END) AS UnrepliedCount
            FROM Feedback f
            LEFT JOIN (SELECT DISTINCT FeedbackID FROM FeedbackReply) fr
                ON fr.FeedbackID = f.FeedbackID
            WHERE f.StallID = @StallID
        `);
    return result.recordset[0];
}

// Create (customer submits feedback or a complaint) - Rating is compulsory for both types
async function create({ stallId, menuItemId, type, customerName, content, rating }) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .input("MenuItemID", sql.Int, menuItemId || null)
        .input("Type", sql.VarChar, type)
        .input("CustomerName", sql.VarChar, customerName)
        .input("Content", sql.VarChar, content)
        .input("Rating", sql.Int, rating)
        .query(`
            INSERT INTO Feedback (StallID, MenuItemID, Type, CustomerName, Content, Rating)
            OUTPUT INSERTED.FeedbackID
            VALUES (@StallID, @MenuItemID, @Type, @CustomerName, @Content, @Rating)
        `);
    return result.recordset[0].FeedbackID;
}

// Create (vendor adds a NEW reply to a feedback/complaint - always inserts a new row,
// so a feedback item can accumulate multiple replies over time)
async function addReply(feedbackId, content) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("FeedbackID", sql.Int, feedbackId)
        .input("Content", sql.VarChar, content)
        .query(`
            INSERT INTO FeedbackReply (FeedbackID, Content)
            OUTPUT INSERTED.ReplyID
            VALUES (@FeedbackID, @Content)
        `);
    return result.recordset[0].ReplyID;
}

// Update (vendor edits ONE specific existing reply, identified by its own ReplyID)
async function updateReply(replyId, content) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("ReplyID", sql.Int, replyId)
        .input("Content", sql.VarChar, content)
        .query(`
            UPDATE FeedbackReply
            SET Content = @Content
            WHERE ReplyID = @ReplyID
        `);
    return result.rowsAffected[0] > 0;
}

// Delete ONE specific reply (identified by its own ReplyID) - other replies
// on the same feedback, and the feedback itself, are untouched
async function deleteReply(replyId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("ReplyID", sql.Int, replyId)
        .query(`DELETE FROM FeedbackReply WHERE ReplyID = @ReplyID`);
    return result.rowsAffected[0] > 0;
}

module.exports = {
    getFeedbackByStall,
    getById,
    getReplyById,
    getSatisfactionSummary,
    create,
    addReply,
    updateReply,
    deleteReply,
};
