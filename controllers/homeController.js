const homeModel = require("../models/homeModel");

// GET /stalls/:stallId/home-summary
// Powers index.html's Alerts, Today's Sales, and Upcoming (hygiene/rental) cards,
// replacing the hardcoded "200 orders / $1500 / 15 days" placeholder values.
async function getHomeSummary(req, res, next) {
    try {
        const stallId = req.params.stallId;

        const [rental, hygiene, unrepliedFeedback, todaySales] = await Promise.all([
            homeModel.getRentalAlert(stallId),
            homeModel.getHygieneAlert(stallId),
            homeModel.getUnrepliedFeedbackCount(stallId),
            homeModel.getTodaySales(stallId),
        ]);

        res.json({
            success: true,
            data: {
                rental: rental
                    ? { daysUntilExpiry: rental.DaysUntilExpiry, endDate: rental.EndDate }
                    : null,
                hygiene: hygiene
                    ? { grade: hygiene.Grade, daysRemaining: hygiene.DaysRemaining, endDate: hygiene.EndDate }
                    : null,
                unrepliedFeedbackCount: unrepliedFeedback,
                todaySales: {
                    orderCount: todaySales.OrderCount,
                    revenue: todaySales.Revenue,
                },
            },
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { getHomeSummary };
