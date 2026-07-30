const dashboardModel = require("../models/dashboardModel");

async function getSummary(req, res, next) {
    try {
        const summary = await dashboardModel.getSalesSummary(req.params.stallId);
        res.json({ success: true, data: summary });
    } catch (err) {
        next(err);
    }
}

async function getDailySales(req, res, next) {
    try {
        const dailySales = await dashboardModel.getDailySales(req.params.stallId);
        res.json({ success: true, data: dailySales });
    } catch (err) {
        next(err);
    }
}

async function getWeeklyPerformance(req, res, next) {
    try {
        const performance = await dashboardModel.getWeeklyPerformance(req.params.stallId);
        res.json({ success: true, data: performance });
    } catch (err) {
        next(err);
    }
}

// Analytics & Reporting: popular items
async function getPopularItems(req, res, next) {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const items = await dashboardModel.getPopularItems(req.params.stallId, limit);
        res.json({ success: true, data: items });
    } catch (err) {
        next(err);
    }
}

// Analytics & Reporting: peak hours
async function getPeakHours(req, res, next) {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 3;
        const hours = await dashboardModel.getPeakHours(req.params.stallId, limit);
        res.json({ success: true, data: hours });
    } catch (err) {
        next(err);
    }
}

module.exports = { getSummary, getDailySales, getWeeklyPerformance, getPopularItems, getPeakHours };
