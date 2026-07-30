const sql = require("mssql");
const dbConfig = require("../dbConfig");

<<<<<<< HEAD
// FIXED (Jeffy): was selecting Description/Category/Likes, which don't
// exist on MenuItem in Database-Schema.sql (MenuItem only has MenuItemID,
// StallID, ItemName, Price, IsAvailable, ImagePath). This 500'd on every
// real call to GET /stalls/:stallId/menu, i.e. the whole customer-facing
// menu page never actually loaded against a real DB. Zong You hit + fixed
// the identical bug in menuItemModel.js earlier - same fix applied here.
=======
>>>>>>> main
async function getMenuByStall(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query(`SELECT MenuItemID, StallID, ItemName, Price, ImagePath
                    FROM MenuItem
                    WHERE StallID = @stallId AND IsAvailable = 1`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getMenuByStall:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

async function getMenuItemById(menuItemId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("menuItemId", sql.Int, menuItemId)
            .query(`SELECT MenuItemID, StallID, ItemName, Price, ImagePath
                    FROM MenuItem
                    WHERE MenuItemID = @menuItemId AND IsAvailable = 1`);
        return result.recordset[0];
    } catch (err) {
        console.error("Error in getMenuItemById:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

module.exports = {
    getMenuByStall,
    getMenuItemById
<<<<<<< HEAD
};
=======
};
>>>>>>> main
