const sql = require("mssql");
const dbConfig = require("../dbConfig");

// GET all promotions for a stall (joins MenuItem so the vendor page can show
// item name/price alongside the promo)
async function getPromotionsByStall(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query(`SELECT p.PromotionID, p.MenuItemID, p.VendorID, p.PromoType, p.IsActive,
                           p.StartDate, p.EndDate, p.CreatedAt,
                           m.ItemName, m.Price, m.StallID
                    FROM Promotion p
                    JOIN MenuItem m ON p.MenuItemID = m.MenuItemID
                    WHERE m.StallID = @stallId
                    ORDER BY p.IsActive DESC, p.CreatedAt DESC`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getPromotionsByStall:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function getPromotionById(promotionId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("promotionId", sql.Int, promotionId)
            .query(`SELECT p.PromotionID, p.MenuItemID, p.VendorID, p.PromoType, p.IsActive,
                           p.StartDate, p.EndDate, p.CreatedAt,
                           m.ItemName, m.Price, m.StallID
                    FROM Promotion p
                    JOIN MenuItem m ON p.MenuItemID = m.MenuItemID
                    WHERE p.PromotionID = @promotionId`);
        return result.recordset[0] || null;
    } catch (err) {
        console.error("Error in getPromotionById:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// The active promo (if any) for a single menu item - used by checkout to
// auto-apply the discount, and by the menu/cart pages to show a badge.
async function getActivePromotionForMenuItem(menuItemId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("menuItemId", sql.Int, menuItemId)
            .query(`SELECT PromotionID, MenuItemID, VendorID, PromoType, IsActive, StartDate, EndDate
                    FROM Promotion
                    WHERE MenuItemID = @menuItemId
                      AND IsActive = 1
                      AND StartDate <= SYSDATETIME()
                      AND (EndDate IS NULL OR EndDate > SYSDATETIME())`);
        return result.recordset[0] || null;
    } catch (err) {
        console.error("Error in getActivePromotionForMenuItem:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// Active promos for a batch of menu items in one round trip (checkout has a
// whole cart to check at once)
async function getActivePromotionsForMenuItems(menuItemIds) {
    if (!menuItemIds || menuItemIds.length === 0) return [];
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        const paramNames = menuItemIds.map((id, index) => {
            const paramName = `menuItemId${index}`;
            request.input(paramName, sql.Int, id);
            return `@${paramName}`;
        });
        const result = await request.query(`
            SELECT PromotionID, MenuItemID, VendorID, PromoType, IsActive, StartDate, EndDate
            FROM Promotion
            WHERE MenuItemID IN (${paramNames.join(", ")})
              AND IsActive = 1
              AND StartDate <= SYSDATETIME()
              AND (EndDate IS NULL OR EndDate > SYSDATETIME())
        `);
        return result.recordset;
    } catch (err) {
        console.error("Error in getActivePromotionsForMenuItems:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// Creating a promo deactivates any existing active promo on that same menu
// item first (mirrors the DB's "one active promo per item" unique index)
async function createPromotion({ menuItemId, vendorId, promoType, endDate }) {
    let connection;
    let transaction;
    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const deactivateRequest = new sql.Request(transaction);
        await deactivateRequest
            .input("menuItemId", sql.Int, menuItemId)
            .query(`UPDATE Promotion SET IsActive = 0 WHERE MenuItemID = @menuItemId AND IsActive = 1`);

        const insertRequest = new sql.Request(transaction);
        const result = await insertRequest
            .input("menuItemId", sql.Int, menuItemId)
            .input("vendorId", sql.Int, vendorId)
            .input("promoType", sql.VarChar, promoType)
            .input("endDate", sql.DateTime2, endDate || null)
            .query(`INSERT INTO Promotion (MenuItemID, VendorID, PromoType, EndDate)
                    OUTPUT INSERTED.PromotionID, INSERTED.MenuItemID, INSERTED.VendorID,
                           INSERTED.PromoType, INSERTED.IsActive, INSERTED.StartDate, INSERTED.EndDate
                    VALUES (@menuItemId, @vendorId, @promoType, @endDate)`);

        await transaction.commit();
        return result.recordset[0];
    } catch (err) {
        if (transaction) {
            try { await transaction.rollback(); } catch (rollbackErr) {
                console.error("Error rolling back transaction:", rollbackErr);
            }
        }
        console.error("Error in createPromotion:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function setPromotionActive(promotionId, isActive) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("promotionId", sql.Int, promotionId)
            .input("isActive", sql.Bit, isActive)
            .query(`UPDATE Promotion
                    SET IsActive = @isActive
                    OUTPUT INSERTED.PromotionID, INSERTED.IsActive
                    WHERE PromotionID = @promotionId`);
        return result.recordset[0] || null;
    } catch (err) {
        console.error("Error in setPromotionActive:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function deletePromotion(promotionId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("promotionId", sql.Int, promotionId)
            .query(`DELETE FROM Promotion OUTPUT DELETED.PromotionID WHERE PromotionID = @promotionId`);
        return result.recordset.length > 0;
    } catch (err) {
        console.error("Error in deletePromotion:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

module.exports = {
    getPromotionsByStall,
    getPromotionById,
    getActivePromotionForMenuItem,
    getActivePromotionsForMenuItems,
    createPromotion,
    setPromotionActive,
    deletePromotion,
};
