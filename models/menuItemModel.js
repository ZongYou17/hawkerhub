const sql = require("mssql");
const dbConfig = require("../dbConfig");

// NOTE: dbConfig.js only sets `port` inside `options`, but the mssql/tedious
// driver reads `port` from the TOP LEVEL of the config. We don't touch
// dbConfig.js itself (as requested) - we just copy it up here before connecting.
const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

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
                GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Description, mi.Price,
                         mi.Category, mi.ImagePath, mi.Likes, mi.IsAvailable, mi.CreatedAt, mi.UpdatedAt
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
                GROUP BY mi.MenuItemID, mi.StallID, mi.ItemName, mi.Description, mi.Price,
                         mi.Category, mi.ImagePath, mi.Likes, mi.IsAvailable, mi.CreatedAt, mi.UpdatedAt
            `);
        return result.recordset[0];
    } catch (err) {
        console.error("Database Error:", err);
        throw err;
    } finally {
        await connection.close();
    }
}

async function createMenuItem({ stallId, itemName, description, price, category, imagePath, cuisineIds }) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();

    try {
        const insertResult = await new sql.Request(transaction)
            .input("StallID", sql.Int, stallId)
            .input("ItemName", sql.VarChar, itemName)
            .input("Description", sql.VarChar, description || null)
            .input("Price", sql.Decimal(10, 2), price)
            .input("Category", sql.VarChar, category || null)
            .input("ImagePath", sql.VarChar, imagePath || null)
            .query(`
                INSERT INTO MenuItem (StallID, ItemName, Description, Price, Category, ImagePath)
                OUTPUT INSERTED.MenuItemID
                VALUES (@StallID, @ItemName, @Description, @Price, @Category, @ImagePath)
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

async function updateMenuItem(menuItemId, { itemName, description, price, category, imagePath, isAvailable, cuisineIds }) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();

    try {
        await new sql.Request(transaction)
            .input("MenuItemID", sql.Int, menuItemId)
            .input("ItemName", sql.VarChar, itemName)
            .input("Description", sql.VarChar, description || null)
            .input("Price", sql.Decimal(10, 2), price)
            .input("Category", sql.VarChar, category || null)
            .input("ImagePath", sql.VarChar, imagePath)
            .input("IsAvailable", sql.Bit, isAvailable)
            .query(`
                UPDATE MenuItem
                SET ItemName = @ItemName,
                    Description = @Description,
                    Price = @Price,
                    Category = @Category,
                    ImagePath = COALESCE(@ImagePath, ImagePath),
                    IsAvailable = @IsAvailable,
                    UpdatedAt = GETDATE()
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
