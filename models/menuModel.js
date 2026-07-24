const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function getMenuByStall(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query(`SELECT MenuItemID, StallID, ItemName, Description, Price, Category, ImagePath, Likes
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
            .query(`SELECT MenuItemID, StallID, ItemName, Description, Price, Category, ImagePath, Likes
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
};