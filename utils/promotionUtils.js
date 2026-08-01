// Shared discount math for the 3 promo types we support.
// Kept separate from promotionModel so checkout (orderController) can import
// just this pure function without pulling in DB logic.

const PROMO_LABELS = {
    "1FOR1": "1-for-1",
    "10PCT": "10% Off",
    "20PCT": "20% Off",
};

// unitPrice: price of a single item, quantity: how many were ordered.
// Returns { discountAmount, discountedSubtotal, originalSubtotal }
// - 1FOR1: every 2nd item in the quantity is free (e.g. qty 3 -> 1 free)
// - 10PCT / 20PCT: flat percentage off the whole subtotal
function applyPromotion(promoType, unitPrice, quantity) {
    const originalSubtotal = Math.round(unitPrice * quantity * 100) / 100;
    let discountAmount = 0;

    if (promoType === "1FOR1") {
        const freeCount = Math.floor(quantity / 2);
        discountAmount = Math.round(freeCount * unitPrice * 100) / 100;
    } else if (promoType === "10PCT") {
        discountAmount = Math.round(originalSubtotal * 0.10 * 100) / 100;
    } else if (promoType === "20PCT") {
        discountAmount = Math.round(originalSubtotal * 0.20 * 100) / 100;
    }

    return {
        originalSubtotal,
        discountAmount,
        discountedSubtotal: Math.round((originalSubtotal - discountAmount) * 100) / 100,
    };
}

function getPromoLabel(promoType) {
    return PROMO_LABELS[promoType] || promoType;
}

// Kyran/Jeffy: generates the pop-up notification copy for a newly created
// promotion, e.g. "10% Off Steamed Chicken Rice (S)" - so Notifications
// doesn't need its own separate title/message schema.
function buildPromotionNotificationCopy(promoType, itemName, stallName) {
    const title = `${getPromoLabel(promoType)}: ${itemName}`;
    const message = stallName
        ? `${stallName} just dropped a new promo - ${getPromoLabel(promoType)} on ${itemName}. Add it to your cart before it ends!`
        : `New promo - ${getPromoLabel(promoType)} on ${itemName}. Add it to your cart before it ends!`;
    return { title, message };
}

module.exports = { applyPromotion, getPromoLabel, buildPromotionNotificationCopy, PROMO_LABELS };
