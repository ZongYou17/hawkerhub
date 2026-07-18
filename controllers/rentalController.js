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

// POST /stalls/:stallId/rentals/renew  body: { months, monthlyAmount }
async function renewRental(req, res, next) {
    try {
        const { months, monthlyAmount } = req.body;
        const newRentalId = await rentalModel.renew(req.params.stallId, Number(months), Number(monthlyAmount));
        const newRental = await rentalModel.getById(newRentalId);
        res.status(201).json({ success: true, message: "Rental agreement renewed", data: newRental });
    } catch (err) {
        next(err);
    }
}

module.exports = { getActiveRental, getRentalHistory, renewRental };
