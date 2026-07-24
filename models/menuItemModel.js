const sql = require("mssql");
const dbConfig = require("../dbConfig");

// NOTE: dbConfig.js only sets `port` inside `options`, but the mssql/tedious
// driver reads `port` from the TOP LEVEL of the config. We don't touch
// dbConfig.js itself (as requested) - we just copy it up here before connecting.
const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// FIXED: previously selected mi.Description, mi.Category, mi.Likes, mi.CreatedAt,
// mi.UpdatedAt - none of those columns exist on MenuItem in Database-Schema.sql.
// MenuItem only has: MenuItemID, StallID, ItemName, Price, IsAvailable, ImagePath.
// Every query below now matches the real table exactly.

async function getMenuItemsByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT mi.*,
                       STRING_AGG(c.CuisineName, ', ') AS CuisineNames,
                       STRING_AGG(CAST(c.CuisineID AS VARCHAR), ',') AS CuisineIDs
                FROM MenuItem mi
                LEFT JOIN MenuItemCuisine mic ON mi.MenuItemID = mic.MenuItemID
                LEFT JOIN Cuisine c ON mic.CuisineID = c.CuisineID
                WHERE mi.StallID = @StallID
                GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price,
                         mi.IsAvailable, mi.ImagePath
                ORDER BY mi.MenuItemID DESC
            `);
        return result.recordset;
    } catch (err) {
        console.error("Database Error:", err);
        throw err;
    } finally {
        await connection.close();
    }
}

async function getMenuItemById(menuItemId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("MenuItemID", sql.Int, menuItemId)
            .query(`
                SELECT mi.*,
                       STRING_AGG(c.CuisineName, ', ') AS CuisineNames,
                       STRING_AGG(CAST(c.CuisineID AS VARCHAR), ',') AS CuisineIDs
                FROM MenuItem mi
                LEFT JOIN MenuItemCuisine mic ON mi.MenuItemID = mic.MenuItemID
                LEFT JOIN Cuisine c ON mic.CuisineID = c.CuisineID
                WHERE mi.MenuItemID = @MenuItemID
                GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Price,
                         mi.IsAvailable, mi.ImagePath
            `);
        return result.recordset[0];
    } catch (err) {
        console.error("Database Error:", err);
        throw err;
    } finally {
        await connection.close();
    }
}

// POST /menu-items: stallId, itemName, price, imagePath, cuisineIds
async function createMenuItem({ stallId, itemName, price, imagePath, cuisineIds }) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();

    try {
        const insertResult = await new sql.Request(transaction)
            .input("StallID", sql.Int, stallId)
            .input("ItemName", sql.VarChar, itemName)
            .input("Price", sql.Decimal(10, 2), price)
            .input("ImagePath", sql.VarChar, imagePath || null)
            .query(`
                INSERT INTO MenuItem (StallID, ItemName, Price, ImagePath)
                OUTPUT INSERTED.MenuItemID
                VALUES (@StallID, @ItemName, @Price, @ImagePath)
            `);

        const newMenuItemId = insertResult.recordset[0].MenuItemID;

        if (Array.isArray(cuisineIds) && cuisineIds.length > 0) {
            for (const cuisineId of cuisineIds) {
                await new sql.Request(transaction)
                    .input("MenuItemID", sql.Int, newMenuItemId)
                    .input("CuisineID", sql.Int, cuisineId)
                    .query(`INSERT INTO MenuItemCuisine (MenuItemID, CuisineID) VALUES (@MenuItemID, @CuisineID)`);
            }
        }

        await transaction.commit();
        return newMenuItemId;
    } catch (err) {
        await transaction.rollback();
        throw err;
    } finally {
        await connection.close();
    }
}

// PUT /menu-items/:id: itemName, price, imagePath, isAvailable, cuisineIds
async function updateMenuItem(menuItemId, { itemName, price, imagePath, isAvailable, cuisineIds }) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();

    try {
        await new sql.Request(transaction)
            .input("MenuItemID", sql.Int, menuItemId)
            .input("ItemName", sql.VarChar, itemName)
            .input("Price", sql.Decimal(10, 2), price)
            .input("ImagePath", sql.VarChar, imagePath)
            .input("IsAvailable", sql.Bit, isAvailable)
            .query(`
                UPDATE MenuItem
                SET ItemName = @ItemName,
                    Price = @Price,
                    ImagePath = COALESCE(@ImagePath, ImagePath),
                    IsAvailable = @IsAvailable
                WHERE MenuItemID = @MenuItemID
            `);

        if (Array.isArray(cuisineIds)) {
            await new sql.Request(transaction)
                .input("MenuItemID", sql.Int, menuItemId)
                .query(`DELETE FROM MenuItemCuisine WHERE MenuItemID = @MenuItemID`);

            for (const cuisineId of cuisineIds) {
                await new sql.Request(transaction)
                    .input("MenuItemID", sql.Int, menuItemId)
                    .input("CuisineID", sql.Int, cuisineId)
                    .query(`INSERT INTO MenuItemCuisine (MenuItemID, CuisineID) VALUES (@MenuItemID, @CuisineID)`);
            }
        }

        await transaction.commit();
    } catch (err) {
        await transaction.rollback();
        throw err;
    } finally {
        await connection.close();
    }
}

async function deleteMenuItem(menuItemId) {
    const connection = await sql.connect(connectionConfig);
    try {
        await connection.request()
            .input("MenuItemID", sql.Int, menuItemId)
            .query(`DELETE FROM MenuItemCuisine WHERE MenuItemID = @MenuItemID`);

        const result = await connection.request()
            .input("MenuItemID", sql.Int, menuItemId)
            .query(`DELETE FROM MenuItem WHERE MenuItemID = @MenuItemID`);

        return result.rowsAffected[0] > 0;
    } catch (err) {
        console.error("Database Error:", err);
        throw err;
    } finally {
        await connection.close();
    }
}

async function getAllCuisines() {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request().query(`SELECT * FROM Cuisine ORDER BY CuisineName`);
        return result.recordset;
    } catch (err) {
        console.error("Database Error:", err);
        throw err;
    } finally {
        await connection.close();
    }
}

module.exports = {
    getMenuItemsByStall,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getAllCuisines,
};
