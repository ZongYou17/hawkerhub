const Joi = require("joi");

const favoriteSchema = Joi.object({
    stallId: Joi.number().integer().positive().required().messages({
        "any.required": "stallId is required"
    })
});

function validateFavorite(req, res, next) {
    const { error } = favoriteSchema.validate(req.body, { abortEarly: false });
    if (error) {
        const messages = error.details.map((detail) => detail.message);
        return res.status(400).json({ error: messages.join(", ") });
    }
    next();
}

module.exports = { validateFavorite };