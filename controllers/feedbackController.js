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

// POST /stalls/:stallId/feedback  body: { menuItemId, type, customerName, content, rating }
async function submitFeedback(req, res, next) {
    try {
        const { menuItemId, type, customerName, content, rating } = req.body;
        const newId = await feedbackModel.create({
            stallId: req.params.stallId,
            menuItemId,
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

// GET /feedback/replies/:replyId
// Reads ONE specific reply by its own ReplyID - independent of which
// feedback/stall it belongs to, since ReplyID is a globally unique key.
async function getReply(req, res, next) {
    try {
        const reply = await feedbackModel.getReplyById(req.params.replyId);
        if (!reply) {
            return res.status(404).json({ success: false, message: "Reply not found" });
        }
        res.json({ success: true, data: reply });
    } catch (err) {
        next(err);
    }
}

// POST /feedback/:id/replies  body: { replyMessage }
// Always adds a NEW reply - a feedback item can have multiple replies over time.
async function addReply(req, res, next) {
    try {
        const existing = await feedbackModel.getById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Feedback not found" });
        }

        const newReplyId = await feedbackModel.addReply(req.params.id, req.body.replyMessage);
        const updated = await feedbackModel.getFeedbackByStall(existing.StallID);
        const updatedItem = updated.find(f => f.FeedbackID === Number(req.params.id));
        res.status(201).json({ success: true, message: "Reply added", data: updatedItem, newReplyId });
    } catch (err) {
        next(err);
    }
}

// PUT /feedback/replies/:replyId  body: { replyMessage }
// Edits ONE existing reply, identified by its own ReplyID.
async function updateReply(req, res, next) {
    try {
        const existingReply = await feedbackModel.getReplyById(req.params.replyId);
        if (!existingReply) {
            return res.status(404).json({ success: false, message: "Reply not found" });
        }

        await feedbackModel.updateReply(req.params.replyId, req.body.replyMessage);
        const feedbackItem = await feedbackModel.getById(existingReply.FeedbackID);
        const updated = await feedbackModel.getFeedbackByStall(feedbackItem.StallID);
        const updatedItem = updated.find(f => f.FeedbackID === existingReply.FeedbackID);
        res.json({ success: true, message: "Reply updated", data: updatedItem });
    } catch (err) {
        next(err);
    }
}

// DELETE /feedback/replies/:replyId
// Deletes ONE specific reply - other replies on the same feedback, and the
// feedback/complaint itself, are untouched.
async function deleteReply(req, res, next) {
    try {
        const existingReply = await feedbackModel.getReplyById(req.params.replyId);
        if (!existingReply) {
            return res.status(404).json({ success: false, message: "Reply not found" });
        }

        const feedbackItem = await feedbackModel.getById(existingReply.FeedbackID);
        await feedbackModel.deleteReply(req.params.replyId);
        const updated = await feedbackModel.getFeedbackByStall(feedbackItem.StallID);
        const updatedItem = updated.find(f => f.FeedbackID === existingReply.FeedbackID);
        res.json({ success: true, message: "Reply deleted", data: updatedItem });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getFeedbackList,
    getSatisfactionSummary,
    submitFeedback,
    getReply,
    addReply,
    updateReply,
    deleteReply,
};
