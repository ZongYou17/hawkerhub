// Load cart when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    updateCartCount();
});

<<<<<<< HEAD
// Jeffy: promo type -> discount math, mirrors utils/promotionUtils.js on the
// backend (kept in sync manually since this is a plain script, no bundler).
// Cart badge previews what checkout will actually charge.
const PROMO_LABELS = { '1FOR1': '1-for-1', '10PCT': '10% Off', '20PCT': '20% Off' };

function calcPromoDiscount(promoType, unitPrice, quantity) {
    const originalSubtotal = Math.round(unitPrice * quantity * 100) / 100;
    let discountAmount = 0;
    if (promoType === '1FOR1') {
        const freeCount = Math.floor(quantity / 2);
        discountAmount = Math.round(freeCount * unitPrice * 100) / 100;
    } else if (promoType === '10PCT') {
        discountAmount = Math.round(originalSubtotal * 0.10 * 100) / 100;
    } else if (promoType === '20PCT') {
        discountAmount = Math.round(originalSubtotal * 0.20 * 100) / 100;
    }
    return {
        originalSubtotal,
        discountAmount,
        discountedSubtotal: Math.round((originalSubtotal - discountAmount) * 100) / 100
    };
}

// menuItemId -> active promotion, refreshed every time the cart is loaded
let activePromotionsByMenuItemId = {};

async function fetchActivePromotions(menuItemIds) {
    if (menuItemIds.length === 0) return {};
    try {
        const res = await fetch(`/promotions/active?menuItemIds=${menuItemIds.join(',')}`);
        const json = await res.json();
        const byId = {};
        (json.data || []).forEach(promo => { byId[promo.MenuItemID] = promo; });
        return byId;
    } catch (err) {
        console.error('Failed to load active promotions', err);
        return {};
    }
}

async function loadCart() {
=======
function loadCart() {
>>>>>>> main
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const cartItemsContainer = document.getElementById('cart-items');

    if (cart.length === 0) {
        displayEmptyCart();
        return;
    }

<<<<<<< HEAD
    activePromotionsByMenuItemId = await fetchActivePromotions(cart.map(item => item.menuItemId));

=======
>>>>>>> main
    cartItemsContainer.innerHTML = '';

    // Group items by stall
    const itemsByStall = {};
    cart.forEach((item, index) => {
        if (!itemsByStall[item.stallName]) {
            itemsByStall[item.stallName] = [];
        }
        itemsByStall[item.stallName].push({...item, cartIndex: index});
    });

    // Display items grouped by stall
    Object.keys(itemsByStall).forEach(stallName => {
        const stallSection = document.createElement('div');
        stallSection.className = 'stall-section';

        const stallHeader = document.createElement('div');
        stallHeader.className = 'stall-header';
        stallHeader.innerHTML = `
            <h3>${stallName}</h3>
            <span class="hawker-centre">${itemsByStall[stallName][0].hawkerCentre}</span>
        `;
        stallSection.appendChild(stallHeader);

        itemsByStall[stallName].forEach(item => {
            const itemCard = createCartItemCard(item);
            stallSection.appendChild(itemCard);
        });

        cartItemsContainer.appendChild(stallSection);
    });

    updateOrderSummary();
}

function createCartItemCard(item) {
    const itemCard = document.createElement('div');
    itemCard.className = 'cart-item-card';

<<<<<<< HEAD
    const promo = activePromotionsByMenuItemId[item.menuItemId];
    let itemTotal = item.price * item.quantity;
    let promoBadgeHtml = '';

    if (promo) {
        const { discountedSubtotal, discountAmount } = calcPromoDiscount(promo.PromoType, item.price, item.quantity);
        itemTotal = discountedSubtotal;
        promoBadgeHtml = `
            <span class="promo-badge" title="You save $${discountAmount.toFixed(2)}">
                🏷️ ${PROMO_LABELS[promo.PromoType] || promo.PromoType}
            </span>
        `;
    }

    itemCard.innerHTML = `
        <div class="item-details">
            <h4>${item.name} ${promoBadgeHtml}</h4>
=======
    const itemTotal = item.price * item.quantity;

    itemCard.innerHTML = `
        <div class="item-details">
            <h4>${item.name}</h4>
>>>>>>> main
            <p class="item-price">$${item.price.toFixed(2)} each</p>
        </div>

        <div class="item-actions">
            <div class="quantity-controls">
                <button onclick="decreaseQuantity(${item.cartIndex})" class="qty-btn">-</button>
                <span class="quantity">${item.quantity}</span>
                <button onclick="increaseQuantity(${item.cartIndex})" class="qty-btn">+</button>
            </div>

            <div class="item-total">
                <span>$${itemTotal.toFixed(2)}</span>
            </div>

            <button onclick="removeFromCart(${item.cartIndex})" class="remove-btn">🗑️</button>
        </div>
    `;

    return itemCard;
}

function increaseQuantity(cartIndex) {
    let cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    cart[cartIndex].quantity++;
    localStorage.setItem('hawkerCart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

function decreaseQuantity(cartIndex) {
    let cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    if (cart[cartIndex].quantity > 1) {
        cart[cartIndex].quantity--;
        localStorage.setItem('hawkerCart', JSON.stringify(cart));
        loadCart();
        updateCartCount();
    }
}

function removeFromCart(cartIndex) {
    let cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    cart.splice(cartIndex, 1);
    localStorage.setItem('hawkerCart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

function updateOrderSummary() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
<<<<<<< HEAD

    let subtotal = 0;   // pre-discount, for display ("was $X")
    let discount = 0;
    cart.forEach(item => {
        const originalItemTotal = item.price * item.quantity;
        subtotal += originalItemTotal;

        const promo = activePromotionsByMenuItemId[item.menuItemId];
        if (promo) {
            const { discountAmount } = calcPromoDiscount(promo.PromoType, item.price, item.quantity);
            discount += discountAmount;
        }
    });

    // CHANGED: removed delivery fee - backend checkout() only ever charges
    // for item subtotals, so this now matches what actually gets stored as
    // TotalAmount in the database instead of overcharging the displayed total
    // Jeffy: total now also reflects any auto-applied promo discounts
    const total = Math.round((subtotal - discount) * 100) / 100;

    document.getElementById('subtotal-amount').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('total-amount').textContent = `$${total.toFixed(2)}`;

    const discountRow = document.getElementById('discount-row');
    const discountAmountEl = document.getElementById('discount-amount');
    if (discountAmountEl) {
        discountAmountEl.textContent = `-$${discount.toFixed(2)}`;
    }
    if (discountRow) {
        discountRow.style.display = discount > 0 ? 'flex' : 'none';
    }

    // Save totals for checkout pages
    localStorage.setItem('orderTotals', JSON.stringify({
        subtotal: subtotal,
        discount: discount,
=======
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    // CHANGED: removed delivery fee - backend checkout() only ever charges
    // for item subtotals, so this now matches what actually gets stored as
    // TotalAmount in the database instead of overcharging the displayed total
    const total = subtotal;
    
    document.getElementById('subtotal-amount').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('total-amount').textContent = `$${total.toFixed(2)}`;

    
    // Save totals for checkout pages
    localStorage.setItem('orderTotals', JSON.stringify({
        subtotal: subtotal,
>>>>>>> main
        total: total
    }));
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

function displayEmptyCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    cartItemsContainer.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some delicious food to get started!</p>
            <button onclick="continueShopping()" class="start-shopping-btn">Start Shopping</button>
        </div>
    `;

    document.querySelector('.checkout-btn').style.display = 'none';

    document.getElementById('subtotal-amount').textContent = '$0.00';
    document.getElementById('total-amount').textContent = '$0.00';
}

function proceedToCheckout() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    window.location.href = '../Payment Method/PaymentMethod.html';
}

function continueShopping() {
    window.location.href = '../../Main-Page/MainPage.html';
}