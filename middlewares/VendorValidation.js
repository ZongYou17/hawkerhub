const Joi = require("joi");

const vendorSchema = Joi.object({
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

module.exports = {
    validateVendor,
    validateVendorSearch,
};