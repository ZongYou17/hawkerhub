const Joi = require("joi");

const patronSchema = Joi.object({
<<<<<<< HEAD
    patronName : Joi.string().min(1).max(100).required().messages({
        "string.base": "patronName must be a string",
        "string.empty": "patronName cannot be empty",
        "string.min": "patronName must be at least 1 character long",
        "string.max": "patronName cannot exceed 100 characters",
        "any.required": "patronName is required",
    }),
    patronContactNo : Joi.string().min(8).max(8).messages({
        "string.base": "patronContactNo must be a string",
        "string.min": "patronContactNo must be 8 digits",
        "string.max": "patronConatctNo must be 8 digits",
    }),
    patronEmail : Joi.string().min(11).max(50).pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).required().messages({
        "string.empty": "patronEmail cannot be empty",
        "string.base": "patronEmail must be a string",
        "string.min": "patronEmail must be at least 11 characters long",
        "string.max": "patronEmail must not exceed 50 characters",
        "string.pattern.base": "patronEmail must include @ and .",
        "any.required": "patronEmail is required",
    }),
    patronPassword : Joi.string().min(8).max(100).required()
=======
    PatronName : Joi.string().min(1).max(100).required().messages({
        "string.base": "PatronName must be a string",
        "string.empty": "PatronName cannot be empty",
        "string.min": "PatronName must be at least 1 character long",
        "string.max": "PatronName cannot exceed 100 characters",
        "any.required": "PatronName is required",
    }),
    PatronContactNo : Joi.string().min(8).max(8).messages({
        "string.base": "PatronContactNo must be a string",
        "string.min": "PatronContactNo must be 8 digits",
        "string.max": "PatronConatctNo must be 8 digits",
    }),
    DOB : Joi.date().iso().raw().min('1-1-1926').max('now').messages({
        "date.base": "Date of Birth must be a date",
        "date.format": "Date of Birth must be in a YYYY-MM-DD format",
        "date.min": "Date of Birth must past 1-1-1926",
        "date.max": "Date of Birth must be before the current date",
    }),
    PatronEmail : Joi.string().min(11).max(50).pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).required().messages({
        "string.empty": "PatronEmail cannot be empty",
        "string.base": "PatronEmail must be a string",
        "string.min": "PatronEmail must be at least 11 characters long",
        "string.max": "PatronEmail must not exceed 50 characters",
        "string.pattern.base": "PatronEmail must include @ and .",
        "any.required": "PatronEmail is required",
    }),
    PatronPassword : Joi.string().min(8).max(100).required()
>>>>>>> main
});

function validatePatron(req, res, next) {
    const { error } = patronSchema.validate(req.body, { abortEarly : false });
    
    if (error) {
<<<<<<< HEAD
=======
        console.log(error);
>>>>>>> main
        const errorMessage = error.details
        .map((details) => details.message)
        .join(", ");
        return res.status(404).json({ error : errorMessage });
    }
    
    next();
};

function validatePatronSearch(req, res, next) {
    const searchTerm = req.query.searchTerm;
    const patronID = parseInt(req.params.id);
    if (searchTerm) {
        typeof searchTerm === "string";

        return next();
    } else if (isNaN(patronID) || patronID < 0) {
        return res.status(404).json({ error : "Invalid PatronId, ID must be a positive integer" });
    }

    next();
};

module.exports = {
    validatePatron,
    validatePatronSearch,
};