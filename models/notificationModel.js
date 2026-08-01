const sql = require("mssql");
const dbConfig = require("../dbConfig");

// Pushes a notification for an already-created promotion. title/message are
// pre-generated (see utils/promotionUtils.buildPromotionNotificationCopy)
// and stored denormalized so a notification still reads fine even if the
// promotion is later deactivated/edited.
// patronId is optional — omit it (or pass null) to broadcast to all patrons.
async function createNotificationForPromotion({ promotionId, title, message, patronId }) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("promotionId", sql.Int, promotionId)
            .input("title", sql.NVarChar, title)
            .input("message", sql.NVarChar, message)
            .input("patronId", sql.Int, patronId || null)
            .query(`INSERT INTO Notifications (PromotionID, Title, Message, PatronID)
                    OUTPUT INSERTED.NotificationID, INSERTED.PatronID, INSERTED.IsRead, INSERTED.CreatedAt
                    VALUES (@promotionId, @title, @message, @patronId)`);
        return result.recordset[0];
    } catch (err) {
        console.error("Error in createNotificationForPromotion:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

// Returns active, currently-running notifications for a patron (their own
// targeted notifications plus all broadcast notifications). "Currently
// running" = the underlying promotion is still active.
async function getActiveNotificationsForPatron(patronId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("patronId", sql.Int, patronId)
            .query(`SELECT n.NotificationID, n.IsRead, n.CreatedAt, n.Title, n.Message,
                           p.PromotionID, p.PromoType, p.MenuItemID,
                           s.StallID, s.StallName
                    FROM Notifications n
                    JOIN Promotion p ON n.PromotionID = p.PromotionID
                    JOIN MenuItem m ON p.MenuItemID = m.MenuItemID
                    JOIN Stall s ON m.StallID = s.StallID
                    WHERE (n.PatronID = @patronId OR n.PatronID IS NULL)
                      AND p.IsActive = 1
                      AND p.StartDate <= SYSDATETIME()
                      AND (p.EndDate IS NULL OR p.EndDate > SYSDATETIME())
                    ORDER BY n.CreatedAt DESC`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getActiveNotificationsForPatron:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function markNotificationRead(notificationId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("notificationId", sql.Int, notificationId)
            .query(`UPDATE Notifications
                    SET IsRead = 1
                    OUTPUT INSERTED.NotificationID, INSERTED.IsRead
                    WHERE NotificationID = @notificationId`);
        return result.recordset[0] || null;
    } catch (err) {
        console.error("Error in markNotificationRead:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

module.exports = {
    createNotificationForPromotion,
    getActiveNotificationsForPatron,
    markNotificationRead,
};
