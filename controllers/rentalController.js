const rentalModel = require("../models/rentalModel");

async function getActiveRental(req, res, next) {
    try {
        const rental = await rentalModel.getActiveByStall(req.params.stallId);
        if (!rental) {
            return res.status(404).json({ success: false, message: "No active rental agreement found for this stall" });
        }
        res.json({ success: true, data: rental });
    } catch (err) {
        next(err);
    }
}

async function getRentalHistory(req, res, next) {
    try {
        const history = await rentalModel.getHistoryByStall(req.params.stallId);
        res.json({ success: true, data: history });
    } catch (err) {
        next(err);
    }
}

// GET /rentals/:id
// Read-only lookup so a vendor can track/check another rental agreement's
// details for their own records. Vendors cannot create or renew agreements
// themselves - that stays with the operator - this is tracking only.
async function trackRental(req, res, next) {
    try {
        const rental = await rentalModel.getById(req.params.id);
        if (!rental) {
            return res.status(404).json({ success: false, message: "No rental agreement found with that ID" });
        }
        res.json({ success: true, data: rental });
    } catch (err) {
        next(err);
    }
}

module.exports = { getActiveRental, getRentalHistory, trackRental };
