function validateFeedbackBody(req, res, next) {
    const { menuItemId, customerName, comment, rating } = req.body;

    const menuItemIdNum = Number(menuItemId);
    if (!menuItemId || isNaN(menuItemIdNum) || menuItemIdNum <= 0) {
        return res.status(400).json({ success: false, message: "menuItemId is required and must be a positive integer" });
    }

    if (!customerName || typeof customerName !== "string" || customerName.trim().length === 0) {
        return res.status(400).json({ success: false, message: "customerName is required" });
    }
    if (customerName.length > 100) {
        return res.status(400).json({ success: false, message: "customerName must be 100 characters or fewer" });
    }

    if (!comment || typeof comment !== "string" || comment.trim().length === 0) {
        return res.status(400).json({ success: false, message: "comment is required" });
    }
    if (comment.length > 1000) {
        return res.status(400).json({ success: false, message: "comment must be 1000 characters or fewer" });
    }

    const ratingNum = Number(rating);
    if (!rating || isNaN(ratingNum) || ratingNum < 1 || ratingNum > 4) {
        return res.status(400).json({ success: false, message: "rating is required and must be between 1 and 4" });
    }

    next();
}

module.exports = { validateFeedbackBody };
