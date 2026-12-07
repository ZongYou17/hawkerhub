const sql = require("mssql");
const dbConfig = require("../dbConfig");

// FIXED (Jeffy): was selecting Description/Category/Likes, which don't
// exist on MenuItem in Database-Schema.sql (MenuItem only has MenuItemID,
// StallID, ItemName, Price, IsAvailable, ImagePath). This 500'd on every
// real call to GET /stalls/:stallId/menu, i.e. the whole customer-facing
// menu page never actually loaded against a real DB. Zong You hit + fixed
// the identical bug in menuItemModel.js earlier - same fix applied here.
async function getMenuByStall(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query(`SELECT mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price, mi.ImagePath,
                           STRING_AGG(c.CuisineName, ', ') AS CuisineNames
                    FROM MenuItem mi
                    LEFT JOIN MenuItemCuisine mic ON mi.MenuItemID = mic.MenuItemID
                    LEFT JOIN Cuisine c ON mic.CuisineID = c.CuisineID
                    WHERE mi.StallID = @stallId AND mi.IsAvailable = 1
                    GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price, mi.ImagePath`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getMenuByStall:", err);
        throw err;
    }
}

async function getMenuItemById(menuItemId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("menuItemId", sql.Int, menuItemId)
            .query(`SELECT mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price, mi.ImagePath,
                           STRING_AGG(c.CuisineName, ', ') AS CuisineNames
                    FROM MenuItem mi
                    LEFT JOIN MenuItemCuisine mic ON mi.MenuItemID = mic.MenuItemID
                    LEFT JOIN Cuisine c ON mic.CuisineID = c.CuisineID
                    WHERE mi.MenuItemID = @menuItemId AND mi.IsAvailable = 1
                    GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price, mi.ImagePath`);
        return result.recordset[0];
    } catch (err) {
        console.error("Error in getMenuItemById:", err);
        throw err;
    }
}

module.exports = {
    getMenuByStall,
    getMenuItemById
};
