const menuItemFeedbackModel = require("../models/menuItemFeedbackModel");
const menuItemModel = require("../models/menuItemModel");

function withAverage(feedbackList) {
    if (feedbackList.length === 0) {
        return { averageRating: null, count: 0, feedback: feedbackList };
    }
    const total = feedbackList.reduce((sum, f) => sum + f.Rating, 0);
    return {
        averageRating: Math.round((total / feedbackList.length) * 10) / 10,
        count: feedbackList.length,
        feedback: feedbackList,
    };
}

// POST /feedback  body: { menuItemId, patronId?, customerName, comment, rating }
async function createFeedback(req, res) {
    try {
        const { menuItemId, patronId, customerName, comment, rating } = req.body;

        const menuItem = await menuItemModel.getMenuItemById(menuItemId);
        if (!menuItem) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }

        const feedback = await menuItemFeedbackModel.createFeedback({
            menuItemId,
            patronId,
            customerName,
            comment,
            rating,
        });

        res.status(201).json({ success: true, message: "Feedback submitted", data: feedback });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// GET /menu-items/:id/feedback
async function getFeedbackByMenuItem(req, res) {
    try {
        const feedback = await menuItemFeedbackModel.getFeedbackByMenuItem(req.params.id);
        res.status(200).json({ success: true, data: withAverage(feedback) });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// GET /stalls/:stallId/feedback/items - menu-item-level feedback for a whole stall
async function getFeedbackByStall(req, res) {
    try {
        const feedback = await menuItemFeedbackModel.getFeedbackByStall(req.params.stallId);
        res.status(200).json({ success: true, data: withAverage(feedback) });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

module.exports = {
    createFeedback,
    getFeedbackByMenuItem,
    getFeedbackByStall,
};
