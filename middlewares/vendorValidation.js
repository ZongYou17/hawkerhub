// Validation middleware for Vendor Management + Analytics & Reporting routes.
// Written in the same style as middlewares/orderValidation.js (plain manual
// checks, no external validation library) so it matches the rest of the codebase.

function validateMenuItemBody(req, res, next) {
    const { itemName, price } = req.body;

    if (!itemName || typeof itemName !== "string" || itemName.trim() === "") {
        return res.status(400).json({ success: false, message: "itemName is required" });
    }

    const priceNum = Number(price);
    if (price === undefined || isNaN(priceNum) || priceNum <= 0) {
        return res.status(400).json({ success: false, message: "price must be a positive number" });
    }

    next();
}

function validateRentalRenew(req, res, next) {
    const { months, monthlyAmount } = req.body;
    const monthsNum = Number(months);
    const amountNum = Number(monthlyAmount);

    if (!months || isNaN(monthsNum) || ![1, 3, 6].includes(monthsNum)) {
        return res.status(400).json({ success: false, message: "months must be 1, 3, or 6" });
    }

    if (!monthlyAmount || isNaN(amountNum) || amountNum <= 0) {
        return res.status(400).json({ success: false, message: "monthlyAmount must be a positive number" });
    }

    next();
}

function validateFeedbackSubmit(req, res, next) {
    const { type, customerName, content, rating } = req.body;

    if (!type || !["Feedback", "Complaint"].includes(type)) {
        return res.status(400).json({ success: false, message: "type must be 'Feedback' or 'Complaint'" });
    }

    if (!customerName || typeof customerName !== "string" || customerName.trim() === "") {
        return res.status(400).json({ success: false, message: "customerName is required" });
    }

    if (!content || typeof content !== "string" || content.trim() === "") {
        return res.status(400).json({ success: false, message: "content is required" });
    }

    if (rating !== undefined && rating !== null && rating !== "") {
        const ratingNum = Number(rating);
        if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
            return res.status(400).json({ success: false, message: "rating must be between 1 and 5" });
        }
    }

    next();
}

function validateFeedbackReply(req, res, next) {
    const { replyMessage } = req.body;

    if (!replyMessage || typeof replyMessage !== "string" || replyMessage.trim() === "") {
        return res.status(400).json({ success: false, message: "replyMessage is required" });
    }

    next();
}

module.exports = {
    validateMenuItemBody,
    validateRentalRenew,
    validateFeedbackSubmit,
    validateFeedbackReply,
};
