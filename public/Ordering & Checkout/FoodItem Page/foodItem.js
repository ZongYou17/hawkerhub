// Reads which stall we're viewing from the URL, e.g. FoodItem.html?stallId=3
const urlParams = new URLSearchParams(window.location.search);
const stallId = urlParams.get('stallId');
 
let currentStall = null;   // { StallID, StallName, Location }
let quantities = {};       // { [MenuItemID]: currentQty } - built after menu loads
 
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    loadStallAndMenu();
    updateFavoriteButton();
});

async function updateFavoriteButton() {
    const btn = document.getElementById('favorite-btn');
    if (!isLoggedIn()) {
        btn.textContent = 'Favourite';
        return;
    }

    try {
        const favorites = await getFavorites();
        const isFavorited = favorites.some(f => f.StallID === Number(stallId));
        btn.textContent = isFavorited ? 'Saved' : 'Favorite';
        btn.dataset.favorited = isFavorited;
    } catch (err) {
        console.error('Error checking favorite status:', err);
    }
}

// NEW: toggles this stall in/out of favorites
async function toggleFavorite() {
    if (!isLoggedIn()) {
        alert('Please log in to save your favorite stalls.');
        return;
    }

    const btn = document.getElementById('favorite-btn');
    const isFavorited = btn.dataset.favorited === 'true';

    try {
        if (isFavorited) {
            await removeFavorite(Number(stallId));
        } else {
            await addFavorite(Number(stallId));
        }
        updateFavoriteButton();
    } catch (err) {
        console.error('Error toggling favorite:', err);
        alert(err.message || 'Something went wrong. Please try again.');
    }
}

async function loadStallAndMenu() {
    try {
        const [stall, menuItems] = await Promise.all([
            apiRequest(`/stalls/${stallId}`),
            apiRequest(`/stalls/${stallId}/menu`)
        ]);
 
        currentStall = stall;
        renderStallHeader(stall);
        renderMenu(menuItems);
    } catch (err) {
        document.getElementById('menu-grid').innerHTML =
            `<p class="error">Couldn't load menu: ${err.message}</p>`;
    }
}
 
function renderStallHeader(stall) {
    document.getElementById('stall-name').textContent = stall.StallName;
    document.getElementById('stall-address').textContent = stall.Location;
}
 
function renderMenu(menuItems) {
    const grid = document.getElementById('menu-grid');
 
    if (menuItems.length === 0) {
        grid.innerHTML = '<p>No menu items available right now.</p>';
        return;
    }
 
    // Reset quantity tracking to 1 for every item
    quantities = {};
    menuItems.forEach(item => { quantities[item.MenuItemID] = 1; });
 
    grid.innerHTML = menuItems.map(item => `
        <div class="menu-item">
            <img src="${item.ImagePath || 'images/placeholder-food.jpg'}" alt="${item.ItemName}" class="menu-item-image">
            <div class="menu-item-info">
                <div class="menu-item-title-row">
                    <h3>${item.ItemName}</h3>
                </div>
                <p class="menu-item-description">${item.Description || ''}</p>
                ${item.CuisineNames ? `
                    <div class="menu-item-cuisine-section">
                        <div class="menu-item-cuisine-header">Cuisine Type</div>
                        <div class="menu-item-cuisines">${item.CuisineNames.split(', ').map(c => `<span class="cuisine-tag">${c}</span>`).join('')}</div>
                    </div>
                ` : ''}
                <p class="menu-item-price">$${Number(item.Price).toFixed(2)}</p>
                <div class="add-to-cart-section">
                    <div class="quantity-selector">
                        <button class="quantity-btn" onclick="decreaseQuantity(${item.MenuItemID})">-</button>
                        <span class="quantity-display" id="qty-${item.MenuItemID}">1</span>
                        <button class="quantity-btn" onclick="increaseQuantity(${item.MenuItemID})">+</button>
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart(${item.MenuItemID}, '${escapeQuotes(item.ItemName)}', ${item.Price})">
                        🛒 Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function escapeQuotes(str) {
    return String(str).replace(/'/g, "\\'");
}
 
function increaseQuantity(menuItemId) {
    quantities[menuItemId]++;
    document.getElementById(`qty-${menuItemId}`).textContent = quantities[menuItemId];
}
 
function decreaseQuantity(menuItemId) {
    if (quantities[menuItemId] > 1) {
        quantities[menuItemId]--;
        document.getElementById(`qty-${menuItemId}`).textContent = quantities[menuItemId];
    }
}
 
// Add to cart - now uses the REAL MenuItemID from the database,
// so POST /orders/checkout can look the item back up server-side.
function addToCart(menuItemId, itemName, itemPrice) {
    if (!isLoggedIn()) {
        alert('Please log in or choose to continue as a Guest to purchase.');
        return;
    }
    const quantity = quantities[menuItemId];
    let cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
 
    const existingIndex = cart.findIndex(cartItem => cartItem.menuItemId === menuItemId);
 
    if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
    } else {
        cart.push({
            menuItemId: menuItemId,
            name: itemName,
            price: itemPrice,
            quantity: quantity,
            stallName: currentStall.StallName,
            hawkerCentre: currentStall.Location
        });
    }
 
    localStorage.setItem('hawkerCart', JSON.stringify(cart));
 
    quantities[menuItemId] = 1;
    document.getElementById(`qty-${menuItemId}`).textContent = 1;
 
    updateCartCount();
    showCartNotification();
}
 
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const el = document.getElementById('cart-count');
    if (el) el.textContent = totalItems;
}
 
function showCartNotification() {
    const notification = document.getElementById('cart-notification');
    notification.classList.add('show');
    setTimeout(() => notification.classList.remove('show'), 2000);
}

function orderHistory() {
    window.location.href = '../../OrderHistory/OrderHistory.html';
}

function showFavorites() {
    window.location.href = '../Favorite/Favorite.html';
}

function showCart() {
    window.location.href = '../Cart/Cart.html';
}

function feedback() {
    window.location.href = '../../Feedback/feedback.html';
}

function goBack() {
    window.history.back();
}
