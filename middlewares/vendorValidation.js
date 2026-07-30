const Joi = require("joi");

const vendorSchema = Joi.object({
<<<<<<< HEAD
    vendorName : Joi.string().min(1).max(100).required().messages({
        "string.base": "vendorName must be a string",
        "string.empty": "vendorName cannot be empty",
        "string.min": "vendorName must be at least 1 character long",
        "string.max": "vendorName cannot exceed 100 characters",
        "any.required": "vendorName is required",
    }),
    vendorContactNo : Joi.string().min(8).max(8).messages({
        "string.base": "vendorContactNo must be a string",
        "string.min": "vendorContactNo must be 8 digits",
        "string.max": "vendorConatctNo must be 8 digits",
    }),
    vendorEmail : Joi.string().min(11).max(50).pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).required().messages({
        "string.empty": "vendorEmail cannot be empty",
        "string.base": "vendorEmail must be a string",
        "string.min": "vendorEmail must be at least 11 characters long",
        "string.max": "vendorEmail must not exceed 50 characters",
        "string.pattern.base": "vendorEmail must include @ and .",
        "any.required": "vendorEmail is required",
    }),
    vendorPassword : Joi.string().min(8).max(100).required()
=======
    VendorName : Joi.string().min(1).max(100).required().messages({
        "string.base": "VendorName must be a string",
        "string.empty": "VendorName cannot be empty",
        "string.min": "VendorName must be at least 1 character long",
        "string.max": "VendorName cannot exceed 100 characters",
        "any.required": "VendorName is required",
    }),
    VendorContactNo : Joi.string().min(8).max(8).messages({
        "string.base": "VendorContactNo must be a string",
        "string.min": "VendorContactNo must be 8 digits",
        "string.max": "VendorConatctNo must be 8 digits",
    }),
    DOB : Joi.date().iso().raw().min('1-1-1926').max('now').messages({
            "date.base": "Date of Birth must be a date",
            "date.format": "Date of Birth must be in a YYYY-MM-DD format",
            "date.min": "Date of Birth must past 1-1-1926",
            "date.max": "Date of Birth must be before the current date",
    }),
    VendorEmail : Joi.string().min(11).max(50).pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).required().messages({
        "string.empty": "VendorEmail cannot be empty",
        "string.base": "VendorEmail must be a string",
        "string.min": "VendorEmail must be at least 11 characters long",
        "string.max": "VendorEmail must not exceed 50 characters",
        "string.pattern.base": "VendorEmail must include @ and .",
        "any.required": "VendorEmail is required",
    }),
    VendorPassword : Joi.string().min(8).max(100).required()
>>>>>>> main
});

function validateVendor(req, res, next) {
    const { error } = vendorSchema.validate(req.body, { abortEarly : false });
    
    if (error) {
        const errorMessage = error.details
        .map((details) => details.message)
        .join(", ");
        return res.status(404).json({ error : errorMessage });
    }
    
    next();
};

function validateVendorSearch(req, res, next) {
    const searchTerm = req.query.searchTerm;
    const vendorID = parseInt(req.params.id);
    if (searchTerm) {
        typeof searchTerm === "string";

        return next();
    } else if (isNaN(vendorID) || vendorID < 0) {
        return res.status(404).json({ error : "Invalid VendorId, ID must be a positive integer" });
    }

    next();
};

<<<<<<< HEAD
=======
// =====================================================================
// Zong You (Vendor Management & Analytics/Reporting) - validation
// functions below. Covers Menu Item, Feedback, and Order status routes.
// =====================================================================

>>>>>>> main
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

    // Rating is compulsory for both Feedback and Complaint
    if (rating === undefined || rating === null || rating === "") {
        return res.status(400).json({ success: false, message: "rating is required" });
    }
    const ratingNum = Number(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.status(400).json({ success: false, message: "rating must be between 1 and 5" });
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

<<<<<<< HEAD
const PROMO_TYPES = ["1FOR1", "10PCT", "20PCT"];

function validatePromotionBody(req, res, next) {
    const { menuItemId, vendorId, promoType, endDate } = req.body;

    const menuItemIdNum = Number(menuItemId);
    if (!menuItemId || isNaN(menuItemIdNum) || menuItemIdNum <= 0) {
        return res.status(400).json({ success: false, message: "menuItemId is required and must be a positive integer" });
    }

    const vendorIdNum = Number(vendorId);
    if (!vendorId || isNaN(vendorIdNum) || vendorIdNum <= 0) {
        return res.status(400).json({ success: false, message: "vendorId is required and must be a positive integer" });
    }

    if (!promoType || !PROMO_TYPES.includes(promoType)) {
        return res.status(400).json({ success: false, message: `promoType must be one of: ${PROMO_TYPES.join(", ")}` });
    }

    if (endDate && isNaN(Date.parse(endDate))) {
        return res.status(400).json({ success: false, message: "endDate must be a valid date" });
    }

    next();
}

function validatePromotionUpdate(req, res, next) {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
        return res.status(400).json({ success: false, message: "isActive must be a boolean" });
=======
// Validates PUT /orders/:id/status - a vendor can only move an order into
// Preparing, Ready, or Completed (never back to Pending, and never into
// Cancelled - that's the patron's own action via Savion's cancelOrder route).
const VALID_ORDER_STATUSES = ["Preparing", "Ready", "Completed"];

function validateOrderStatus(req, res, next) {
    const { status } = req.body;
    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
            success: false,
            message: `status must be one of: ${VALID_ORDER_STATUSES.join(", ")}`,
        });
>>>>>>> main
    }
    next();
}

module.exports = {
    validateMenuItemBody,
    validateFeedbackSubmit,
    validateFeedbackReply,
<<<<<<< HEAD
    validateVendor,
    validateVendorSearch,
    validatePromotionBody,
    validatePromotionUpdate,
=======
    validateOrderStatus,
    validateVendor,
    validateVendorSearch,
>>>>>>> main
};
