const feedbackModel = require("../models/feedbackModel");

async function getFeedbackList(req, res, next) {
    try {
        const feedback = await feedbackModel.getFeedbackByStall(req.params.stallId);
        res.json({ success: true, data: feedback });
    } catch (err) {
        next(err);
    }
}

async function getSatisfactionSummary(req, res, next) {
    try {
        const summary = await feedbackModel.getSatisfactionSummary(req.params.stallId);
        res.json({ success: true, data: summary });
    } catch (err) {
        next(err);
    }
}

// POST /stalls/:stallId/feedback  body: { type, customerName, content, rating }
async function submitFeedback(req, res, next) {
    try {
        const { type, customerName, content, rating } = req.body;
        const newId = await feedbackModel.create({
            stallId: req.params.stallId,
            type,
            customerName,
            content,
            rating,
        });
        const created = await feedbackModel.getById(newId);
        res.status(201).json({ success: true, message: "Feedback submitted", data: created });
    } catch (err) {
        next(err);
    }
}

// PUT /feedback/:id/reply  body: { replyMessage }
async function replyToFeedback(req, res, next) {
    try {
        const existing = await feedbackModel.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Feedback not found" });
        }

        await feedbackModel.reply(req.params.id, req.body.replyMessage);
        const updated = await feedbackModel.getById(req.params.id);
        res.json({ success: true, message: "Reply sent", data: updated });
    } catch (err) {
        next(err);
    }
}

async function deleteFeedback(req, res, next) {
    try {
        const existing = await feedbackModel.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Feedback not found" });
        }

        await feedbackModel.remove(req.params.id);
        res.json({ success: true, message: "Feedback deleted" });
    } catch (err) {
        next(err);
    }
}

module.exports = { getFeedbackList, getSatisfactionSummary, submitFeedback, replyToFeedback, deleteFeedback };
