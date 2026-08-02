const notificationModel = require("../models/notificationModel");

// GET /patrons/:patronId/notifications
// Frontend polls this to show pop-up notifications for currently-running promotions.
async function getNotifications(req, res) {
    try {
        const patronId = parseInt(req.params.patronId);
        const notifications = await notificationModel.getActiveNotificationsForPatron(patronId);
        res.status(200).json({ success: true, data: notifications });
    } catch (err) {
        console.error("Error fetching notifications:", err);
        res.status(500).json({ success: false, message: "Failed to fetch notifications" });
    }
}

// PUT /notifications/:id/read
async function markRead(req, res) {
    try {
        const notification = await notificationModel.markNotificationRead(req.params.id);
        if (!notification) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }
        res.status(200).json({ success: true, data: notification });
    } catch (err) {
        console.error("Error marking notification read:", err);
        res.status(500).json({ success: false, message: "Failed to update notification" });
    }
}

// GET /notifications/broadcast
// Public, no patron auth required - this app doesn't have patron login wired
// up on the frontend yet (no PatronID available client-side), so most
// notifications need to work without one. Returns only broadcast
// notifications (PatronID IS NULL), which covers every promo notification
// created without an explicit patronId.
async function getBroadcastNotifications(req, res) {
    try {
        const patronId = parseInt(req.params.patronId);
        const notifications = await notificationModel.getActiveNotificationsForPatron(patronId);
        res.status(200).json({ success: true, data: notifications });
    } catch (err) {
        console.error("Error fetching broadcast notifications:", err);
        res.status(500).json({ success: false, message: "Failed to fetch notifications" });
    }
}

module.exports = {
    getNotifications,
    getBroadcastNotifications,
    markRead,
};
