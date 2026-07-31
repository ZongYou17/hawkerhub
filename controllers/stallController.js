const stallModel = require("../models/stallModel");

async function getAllStalls(req, res) {
    try {
        const stalls = await stallModel.getAllStalls(req.query.location);
        res.status(200).json(stalls);
    } catch (err) {
        console.error("Error fetching stalls:", err);
        res.status(500).json({ error: "Failed to fetch stalls" });
    }
}

async function getStallById(req, res) {
    try {
        const stallId = parseInt(req.params.id);
        const stall = await stallModel.getStallById(stallId);
        if (!stall) {
            return res.status(404).json({ error: "Stall not found" });
        }
        res.status(200).json(stall);
    } catch (err) {
        console.error("Error fetching stall:", err);
        res.status(500).json({ error: "Failed to fetch stall" });
    }
}

async function getStallByVendorId(req, res) {
    try {
        const vendorId = req.user.userID;
        console.log("Vendor ID from token:", vendorId);
        if(!vendorId) {
            return res.status(400).json({ error: "Vendor ID is required" });
        }
        const stall = await stallModel.getStallByVendorId(vendorId);
        if (!stall) {
            return res.status(404).json({ error: "Stall not found" });
        }
        res.status(200).json(stall);
    } catch (err) {
        console.error("Error fetching stall:", err);
        res.status(500).json({ error: "Failed to fetch stall" });
    }
}

module.exports = {
    getAllStalls,
    getStallById,
    getStallByVendorId,
};
