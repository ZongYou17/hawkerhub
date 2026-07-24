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
// Also used to EDIT the existing reply - calling this again just overwrites it.
// Only one reply is allowed per feedback at a time.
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

// DELETE /feedback/:id/reply
// Removes only the vendor's reply - the feedback/complaint itself is kept.
// Once deleted, a new reply can be added again.
async function deleteReply(req, res, next) {
    try {
        const existing = await feedbackModel.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Feedback not found" });
        }
        if (!existing.VendorReply) {
            return res.status(400).json({ success: false, message: "This feedback has no reply to delete" });
        }

        await feedbackModel.deleteReply(req.params.id);
        const updated = await feedbackModel.getById(req.params.id);
        res.json({ success: true, message: "Reply deleted", data: updated });
    } catch (err) {
        next(err);
    }
}

module.exports = { getFeedbackList, getSatisfactionSummary, submitFeedback, replyToFeedback, deleteReply };
