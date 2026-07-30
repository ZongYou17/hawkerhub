const Joi = require("joi");

// Validates the request body for POST /orders/checkout
const checkoutSchema = Joi.object({
    customerName: Joi.string().trim().min(1).max(100).required().messages({
        "string.empty": "Customer name is required",
        "any.required": "Customer name is required"
    }),
    customerEmail: Joi.string().trim().email().required().messages({
        "string.email": "A valid email is required for the order receipt",
        "any.required": "Email is required for the order receipt"
    }),
    items: Joi.array().items(
        Joi.object({
            menuItemId: Joi.number().integer().positive().required(),
            quantity: Joi.number().integer().positive().required()
        })
    ).min(1).required().messages({
        "array.min": "Cart must contain at least one item",
        "any.required": "Cart items are required"
    })
});

function validateCheckout(req, res, next) {
    const { error } = checkoutSchema.validate(req.body, { abortEarly: false });
    if (error) {
        const messages = error.details.map((detail) => detail.message);
        return res.status(400).json({ error: messages.join(", ") });
    }
    next();
}

// Validates :id route params used across order/menu/stall routes (must be a positive integer)
function validateIdParam(paramName) {
    return (req, res, next) => {
        const id = parseInt(req.params[paramName]);
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({ error: `Invalid ${paramName}: must be a positive integer` });
        }
        next();
    };
}

// Validates the ?orderIds=1,2,3 query string used by GET /orders/history
function validateOrderHistoryQuery(req, res, next) {
    const raw = req.query.orderIds;
    
    if (!raw) {
        return res.status(400).json({ error: "orderIds query parameter is required" });
    }

    const ids = raw.split(",").map((id) => id.trim());
    const invalidIds = ids.filter((id) => !/^\d+$/.test(id));

    if (invalidIds.length > 0) {
        return res.status(400).json({ error: `Invalid orderIds: ${invalidIds.join(", ")}` });
    }

    next();
}

const updateOrderSchema = Joi.object({
    items: Joi.array().items(
        Joi.object({
            menuItemId: Joi.number().integer().positive().required(),
            quantity: Joi.number().integer().positive().required()
        })
    ).min(1).required().messages({
        "array.min": "Order must contain at least one item",
        "any.required": "Items are required"
    })
});

function validateUpdateOrder(req, res, next) {
    const { error } = updateOrderSchema.validate(req.body, { abortEarly: false });
    if (error) {
        const messages = error.details.map((detail) => detail.message);
        return res.status(400).json({ error: messages.join(", ") });
    }
    next();
}

<<<<<<< HEAD
// Kyran/Jeffy
// Validates the request body for PUT /orders/:id/status
const orderStatusSchema = Joi.object({
    status: Joi.string().valid("Pending", "Preparing", "Ready", "Completed", "Cancelled").required().messages({
        "any.only": "status must be one of Pending, Preparing, Ready, Completed, Cancelled",
        "any.required": "status is required"
    })
});

function validateOrderStatus(req, res, next) {
    const { error } = orderStatusSchema.validate(req.body, { abortEarly: false });
    if (error) {
        const messages = error.details.map((detail) => detail.message);
        return res.status(400).json({ error: messages.join(", ") });
    }
    next();
}

=======
>>>>>>> main
module.exports = {
    validateCheckout,
    validateIdParam,
    validateOrderHistoryQuery,
<<<<<<< HEAD
    validateUpdateOrder,
    validateOrderStatus
=======
    validateUpdateOrder
>>>>>>> main
};