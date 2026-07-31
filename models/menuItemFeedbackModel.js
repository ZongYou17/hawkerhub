const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function createFeedback({ menuItemId, patronId, customerName, comment, rating }) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("menuItemId", sql.Int, menuItemId)
            .input("patronId", sql.Int, patronId || null)
            .input("customerName", sql.VarChar, customerName)
            .input("comment", sql.VarChar, comment)
            .input("rating", sql.Int, rating)
            .query(`INSERT INTO MenuItemFeedback (MenuItemID, PatronID, CustomerName, Comment, Rating)
                    OUTPUT INSERTED.MenuItemFeedbackID, INSERTED.MenuItemID, INSERTED.PatronID,
                           INSERTED.CustomerName, INSERTED.Comment, INSERTED.Rating, INSERTED.CreatedAt
                    VALUES (@menuItemId, @patronId, @customerName, @comment, @rating)`);
        return result.recordset[0];
    } catch (err) {
        console.error("Error in createFeedback:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// All feedback for one menu item, newest first.
async function getFeedbackByMenuItem(menuItemId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("menuItemId", sql.Int, menuItemId)
            .query(`SELECT MenuItemFeedbackID, MenuItemID, PatronID, CustomerName, Comment, Rating, CreatedAt
                    FROM MenuItemFeedback
                    WHERE MenuItemID = @menuItemId
                    ORDER BY CreatedAt DESC`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getFeedbackByMenuItem:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// All feedback for a stall (every item under it), for a future vendor
// review page - joins in item name so it reads standalone.
async function getFeedbackByStall(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query(`SELECT f.MenuItemFeedbackID, f.MenuItemID, f.PatronID, f.CustomerName,
                           f.Comment, f.Rating, f.CreatedAt, m.ItemName
                    FROM MenuItemFeedback f
                    JOIN MenuItem m ON f.MenuItemID = m.MenuItemID
                    WHERE m.StallID = @stallId
                    ORDER BY f.CreatedAt DESC`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getFeedbackByStall:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

module.exports = {
    createFeedback,
    getFeedbackByMenuItem,
    getFeedbackByStall,
};
