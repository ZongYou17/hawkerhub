const menuModel = require("../models/menuModel");

async function getMenuByStall(req, res) {
    try {
        const stallId = parseInt(req.params.stallId);
        const menuItems = await menuModel.getMenuByStall(stallId);
        res.status(200).json(menuItems);
    } catch (err) {
        console.error("Error fetching menu:", err);
        res.status(500).json({ error: "Failed to fetch menu" });
    }
}

module.exports = {
    getMenuByStall
};