// StallID 1 = Tian Tian Chicken Rice, per the seed data order in Database-Schema.sql
const STALL_ID = 1;

// CHANGED: your MenuItem table has no image or description columns (checked
// menuModel.js - it only returns MenuItemID, StallID, ItemName, Description, Price,
// and Description is NULL for all seeded rows). These lookup maps preserve the
// original page's images/descriptions, keyed by the exact ItemName from the DB.
const ITEM_IMAGES = {
    'Steamed Chicken Rice (S)': 'images/TianTian/SteamedChickenRice.jpg',
    'Steamed Chicken Rice (M)': 'images/TianTian/SteamedChickenRice.jpg',
    'Steamed Chicken Rice (L)': 'images/TianTian/SteamedChickenRice.jpg',
    'Roasted Chicken Rice (S)': 'images/TianTian/RoastedChickenRice.jpg',
    'Roasted Chicken Rice (M)': 'images/TianTian/RoastedChickenRice.jpg',
    'Roasted Chicken Rice (L)': 'images/TianTian/RoastedChickenRice.jpg',
    'Lemon Chicken Rice (S)': 'images/TianTian/LemonChickenRice.jpg',
    'Lemon Chicken Rice (M)': 'images/TianTian/LemonChickenRice.jpg',
    'Lemon Chicken Rice (L)': 'images/TianTian/LemonChickenRice.jpg',
    'Egg (Add-on)': 'images/TianTian/Egg(Add-On).jpg',
    'Rice (Add-on)': 'images/TianTian/Rice(Add-On).jpg',
    'Soup (Add-on)': 'images/TianTian/Soup(Add-on).jpg'
};

const ITEM_DESCRIPTIONS = {
    'Steamed Chicken Rice (S)': 'Tender steamed chicken served with fragrant rice',
    'Steamed Chicken Rice (M)': 'Tender steamed chicken served with fragrant rice',
    'Steamed Chicken Rice (L)': 'Tender steamed chicken served with fragrant rice',
    'Roasted Chicken Rice (S)': 'Crispy roasted chicken with flavorful rice',
    'Roasted Chicken Rice (M)': 'Crispy roasted chicken with flavorful rice',
    'Roasted Chicken Rice (L)': 'Crispy roasted chicken with flavorful rice',
    'Lemon Chicken Rice (S)': 'Zesty lemon chicken with fragrant rice',
    'Lemon Chicken Rice (M)': 'Zesty lemon chicken with fragrant rice',
    'Lemon Chicken Rice (L)': 'Zesty lemon chicken with fragrant rice',
    'Egg (Add-on)': 'Additional egg',
    'Rice (Add-on)': 'Extra portion of rice',
    'Soup (Add-on)': 'Bowl of soup'
};

// CHANGED: keyed by real MenuItemID now, populated once the menu loads
// (was a hardcoded object with fake 'tt-001' keys before)
let quantities = {};

document.addEventListener('DOMContentLoaded', function () {
    loadMenu();
    updateCartCount();
    updateFavoriteButton();
});

// checks whether this stall is already in the logged-in patron's
// favorites, and sets the button's look accordingly. Guests (no
// accessToken) just see the button in its default "not favorited" state,
// since GET /favorites requires authenticateToken and would 401 for them.
async function updateFavoriteButton() {
    const btn = document.getElementById('favorite-btn');
    if (!isLoggedIn()) {
        btn.textContent = '🤍 Save';
        return;
    }

    try {
        const favorites = await getFavorites();
        const isFavorited = favorites.some(f => f.StallID === STALL_ID);
        btn.textContent = isFavorited ? '❤️ Saved' : '🤍 Save';
        btn.dataset.favorited = isFavorited;
    } catch (err) {
        console.error('Error checking favorite status:', err);
    }
}

// fetches the real menu from the backend instead of relying on hardcoded HTML
async function loadMenu() {
    const menuGrid = document.getElementById('menu-grid');
    try {
        const response = await fetch(`/stalls/${STALL_ID}/menu`);
        if (!response.ok) throw new Error('Failed to fetch menu');
        const menuItems = await response.json();

        menuGrid.innerHTML = '';

        menuItems.forEach(item => {
            quantities[item.MenuItemID] = 1;
            menuGrid.appendChild(createMenuItemCard(item));
        });
    } catch (err) {
        console.error('Error loading menu:', err);
        menuGrid.innerHTML = `<p class="error-message">Couldn't load the menu. Please try again later.</p>`;
    }
}

// NEW: builds one menu card using the real MenuItemID from the database
function createMenuItemCard(item) {
    const card = document.createElement('div');
    card.className = 'menu-item';

    // Prefer the vendor's actual uploaded image (item.ImagePath from
    // the DB) over the hardcoded fallback map, so image changes/uploads
    // made on the vendor side actually show up here.
    const image = item.ImagePath || ITEM_IMAGES[item.ItemName] || 'images/placeholder.jpg';
    const description = item.Description || ITEM_DESCRIPTIONS[item.ItemName] || '';
    const safeName = item.ItemName.replace(/'/g, "\\'");
    // Vendor-tagged cuisines (from the menu item's own MenuItemCuisine rows),
    // updates automatically whenever the vendor changes them since this is
    // a fresh fetch on every page load.
    const cuisineTagsHtml = item.CuisineNames
        ? `<div class="menu-item-cuisine-section">
               <div class="menu-item-cuisine-header">Cuisine Type</div>
               <div class="menu-item-cuisines">${item.CuisineNames.split(', ').map(c => `<span class="cuisine-tag">${c}</span>`).join('')}</div>
           </div>`
        : '';

    card.innerHTML = `
        <img src="${image}" alt="${item.ItemName}" class="menu-item-image">
        <div class="menu-item-info">
            <h3>${item.ItemName}</h3>
            <p class="menu-item-description">${description}</p>
            ${cuisineTagsHtml}
            <p class="menu-item-price">$${item.Price.toFixed(2)}</p>
            <div class="add-to-cart-section">
                <div class="quantity-selector">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.MenuItemID})">-</button>
                    <span class="quantity-display" id="qty-${item.MenuItemID}">1</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.MenuItemID})">+</button>
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${item.MenuItemID}, '${safeName}', ${item.Price})">
                    🛒 Add to Cart
                </button>
            </div>
        </div>
    `;

    return card;
}

function increaseQuantity(itemId) {
    quantities[itemId]++;
    document.getElementById(`qty-${itemId}`).textContent = quantities[itemId];
}

function decreaseQuantity(itemId) {
    if (quantities[itemId] > 1) {
        quantities[itemId]--;
        document.getElementById(`qty-${itemId}`).textContent = quantities[itemId];
    }
}

function addToCart(itemId, itemName, itemPrice) {
    const quantity = quantities[itemId];

    let cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];

    // CHANGED: match on menuItemId (real DB ID) instead of the old string `id`
    const existingItemIndex = cart.findIndex(cartItem => cartItem.menuItemId === itemId);

    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += quantity;
    } else {
        cart.push({
            menuItemId: itemId,       // CHANGED: real numeric MenuItemID, required by POST /orders/checkout
            name: itemName,
            price: itemPrice,
            quantity: quantity,
            stallId: STALL_ID,        // NEW: needed so checkout can group items by stall correctly
            stallName: 'Tian Tian Chicken Rice',
            hawkerCentre: 'Maxwell Food Centre'
        });
    }

    localStorage.setItem('hawkerCart', JSON.stringify(cart));

    quantities[itemId] = 1;
    document.getElementById(`qty-${itemId}`).textContent = 1;

    updateCartCount();
    showCartNotification();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;
}

function showCartNotification() {
    const notification = document.getElementById('cart-notification');
    notification.classList.add('show');
    setTimeout(() => notification.classList.remove('show'), 2000);
}

function viewCart() {
    window.location.href = '../Cart/Cart.html';
}

function goBack() {
    const urlParams = new URLSearchParams(window.location.search);
    const centreName = urlParams.get('centre');
    window.location.href = '../SelectHawkerCentrePage/Maxwell-SelectStall.html?centre=' + encodeURIComponent(centreName);
}

function showCart() {
    window.location.href = '../Cart/Cart.html';
}
