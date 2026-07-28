const favoriteModel = require("../models/favoriteModel");
const stallModel = require("../models/stallModel");

// POST /favorites
async function addFavorite(req, res) {
    try {
        const patronId = req.user?.patronId;
        if (!patronId) {
            return res.status(401).json({ error: "Authentication required" });
        }

        const { stallId } = req.body;

        const stall = await stallModel.getStallById(stallId);
        if (!stall) {
            return res.status(404).json({ error: "Stall not found" });
        }

        const favorite = await favoriteModel.createFavorite(patronId, stallId);
        if (!favorite) {
            return res.status(409).json({ error: "This stall is already in your favorites" });
        }

        res.status(201).json({ message: "Stall added to favorites", favorite });
    } catch (err) {
        console.error("Error adding favorite:", err);
        res.status(500).json({ error: "Failed to add favorite" });
    }
}

// GET /favorites
async function getFavorites(req, res) {
    try {
        const patronId = req.user?.patronId;
        if (!patronId) {
            return res.status(401).json({ error: "Authentication required" });
        }

        const favorites = await favoriteModel.getFavoritesByPatronId(patronId);
        res.status(200).json(favorites);
    } catch (err) {
        console.error("Error fetching favorites:", err);
        res.status(500).json({ error: "Failed to fetch favorites" });
    }
}

// DELETE /favorites/:stallId
async function removeFavorite(req, res) {
    try {
        const patronId = req.user?.patronId;
        if (!patronId) {
            return res.status(401).json({ error: "Authentication required" });
        }

        const stallId = parseInt(req.params.stallId);
        const deleted = await favoriteModel.deleteFavorite(patronId, stallId);

        if (!deleted) {
            return res.status(404).json({ error: "This stall is not in your favorites" });
        }

        res.status(200).json({ message: "Stall removed from favorites" });
    } catch (err) {
        console.error("Error removing favorite:", err);
        res.status(500).json({ error: "Failed to remove favorite" });
    }
}

module.exports = { addFavorite, getFavorites, removeFavorite };