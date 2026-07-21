const menuItemModel = require("../models/menuItemModel");
const fs = require("fs");
const path = require("path");

async function getMenuItems(req, res) {
    try {
        const items = await menuItemModel.getMenuItemsByStall(req.params.stallId);
        res.json({ success: true, data: items });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

async function getMenuItemById(req, res) {
    try {
        const item = await menuItemModel.getMenuItemById(req.params.id);
        if (!item) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }
        res.json({ success: true, data: item });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// POST /menu-items (multipart/form-data): stallId, itemName, description, price,
// category, cuisineIds (JSON array string), image (file)
async function createMenuItem(req, res) {
    try {
        const { stallId, itemName, description, price, category } = req.body;

        if (!stallId) {
            return res.status(400).json({ success: false, message: "stallId is required" });
        }

        const cuisineIds = parseCuisineIds(req.body.cuisineIds);
        const imagePath = req.file ? `/uploads/menu-items/${req.file.filename}` : null;

        const newId = await menuItemModel.createMenuItem({
            stallId,
            itemName,
            description,
            price,
            category,
            imagePath,
            cuisineIds,
        });

        const newItem = await menuItemModel.getMenuItemById(newId);
        res.status(201).json({ success: true, message: "Menu item created", data: newItem });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function updateMenuItem(req, res) {
    try {
        const existing = await menuItemModel.getMenuItemById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }

        const { itemName, description, price, category, isActive } = req.body;
        const cuisineIds = parseCuisineIds(req.body.cuisineIds);

        let imagePath = null;
        if (req.file) {
            imagePath = `/uploads/menu-items/${req.file.filename}`;
            // Remove the old image file from disk now that it's being replaced
            if (existing.ImagePath) {
                const oldPath = path.join(__dirname, "..", "public", existing.ImagePath);
                fs.unlink(oldPath, () => {}); // ignore errors (file may already be gone)
            }
        }

        await menuItemModel.updateMenuItem(req.params.id, {
            itemName: itemName ?? existing.ItemName,
            description: description ?? existing.Description,
            price: price ?? existing.Price,
            category: category ?? existing.Category, //TODO (update cuisine filters to link to item without category column in menuitem table)
            isActive: isActive !== undefined ? (isActive === "true" || isActive === true) : existing.IsActive,
            cuisineIds,
        });

        const updated = await menuItemModel.getMenuItemById(req.params.id);
        res.json({ success: true, message: "Menu item updated", data: updated });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function deleteMenuItem(req, res) {
    try {
        const existing = await menuItemModel.getMenuItemById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }

        const deleted = await menuItemModel.deleteMenuItem(req.params.id);

        if (deleted && existing.ImagePath) {
            const imagePath = path.join(__dirname, "..", "public", existing.ImagePath);
            fs.unlink(imagePath, () => {});
        }

        res.json({ success: true, message: "Menu item deleted" });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function getCuisines(req, res) {
    try {
        const cuisines = await menuItemModel.getAllCuisines();
        res.json({ success: true, data: cuisines });
    } catch (err) {
        console.log("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// Accepts cuisineIds as a JSON string "[1,2,3]", a comma string "1,2,3", or an actual array
function parseCuisineIds(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map(Number);
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(Number);
    } catch (e) {
        // not JSON, fall through to comma-split
    }
    return String(raw).split(",").map(v => v.trim()).filter(Boolean).map(Number);
}

module.exports = {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getCuisines,
};
