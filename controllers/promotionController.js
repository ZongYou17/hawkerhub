const promotionModel = require("../models/promotionModel");
// NOTE: using menuItemModel (Zong You's), not Savion's menuModel.js - the
// latter still selects mi.Description/mi.Category/mi.Likes which don't
// exist on MenuItem and will throw. Flag this to Savion separately.
const menuItemModel = require("../models/menuItemModel");
const stallModel = require("../models/stallModel");
const notificationModel = require("../models/notificationModel");
const { applyPromotion, getPromoLabel, buildPromotionNotificationCopy } = require("../utils/promotionUtils");

// GET /stalls/:stallId/promotions
async function getPromotionsByStall(req, res) {
    try {
        const promotions = await promotionModel.getPromotionsByStall(req.params.stallId);
        const withPreview = promotions.map((promo) => ({
            ...promo,
            promoLabel: getPromoLabel(promo.PromoType),
            preview: applyPromotion(promo.PromoType, promo.Price, 2), // preview off a qty-of-2 example
        }));
        res.json({ success: true, data: withPreview });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// POST /promotions: { menuItemId, vendorId, promoType, endDate? }
async function createPromotion(req, res) {
    try {
        const { menuItemId, vendorId, promoType, endDate } = req.body;

        const menuItem = await menuItemModel.getMenuItemById(menuItemId);
        if (!menuItem) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }

        const promotion = await promotionModel.createPromotion({
            menuItemId,
            vendorId,
            promoType,
            endDate,
        });

        // Kyran/Jeffy: pop-up notification, pushed as a side effect of
        // creating the promo. Best-effort - a notification failure
        // shouldn't roll back a promotion that was created successfully.
        try {
            const stall = await stallModel.getStallById(menuItem.StallID);
            const { title, message } = buildPromotionNotificationCopy(
                promoType,
                menuItem.ItemName,
                stall?.StallName
            );
            await notificationModel.createNotificationForPromotion({
                promotionId: promotion.PromotionID,
                title,
                message,
                patronId: req.body.patronId, // omitted/null = broadcast to everyone
            });
        } catch (notifErr) {
            console.error("Error pushing promotion notification:", notifErr);
        }

        res.status(201).json({
            success: true,
            message: "Promotion created",
            data: { ...promotion, promoLabel: getPromoLabel(promotion.PromoType) },
        });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// PUT /promotions/:id: { isActive }
async function setPromotionActive(req, res) {
    try {
        const existing = await promotionModel.getPromotionById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Promotion not found" });
        }

        const updated = await promotionModel.setPromotionActive(req.params.id, req.body.isActive);
        res.json({ success: true, message: "Promotion updated", data: updated });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// DELETE /promotions/:id
async function deletePromotion(req, res) {
    try {
        const existing = await promotionModel.getPromotionById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: "Promotion not found" });
        }

        await promotionModel.deletePromotion(req.params.id);
        res.json({ success: true, message: "Promotion deleted" });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// GET /promotions/active?menuItemIds=1,2,3
// Public/customer-facing: used by the Cart and menu pages to show a promo
// badge + discounted price before checkout actually applies it.
async function getActivePromotionsForItems(req, res) {
    try {
        const menuItemIds = (req.query.menuItemIds || "")
            .split(",")
            .map((id) => parseInt(id.trim()))
            .filter((id) => !isNaN(id));

        if (menuItemIds.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const promotions = await promotionModel.getActivePromotionsForMenuItems(menuItemIds);
        const withLabel = promotions.map((promo) => ({
            ...promo,
            promoLabel: getPromoLabel(promo.PromoType),
        }));
        res.json({ success: true, data: withLabel });
    } catch (err) {
        console.error("Controller Error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

module.exports = {
    getPromotionsByStall,
    createPromotion,
    setPromotionActive,
    deletePromotion,
    getActivePromotionsForItems,
};
