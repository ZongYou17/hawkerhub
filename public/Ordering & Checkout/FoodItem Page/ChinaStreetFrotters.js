// StallID 2 = China Street Fritters, per the seed data order in Database-Schema.sql
const STALL_ID = 2;

// CHANGED: your MenuItem table has no image/description columns - these lookup
// maps preserve the original page's images/descriptions, keyed by the exact
// ItemName from the DB
const ITEM_IMAGES = {
    'Bee Hoon (S)': 'images/ChinaStreetFritters/beehoon.jpg',
    'Bee Hoon (M)': 'images/ChinaStreetFritters/beehoon.jpg',
    'Bee Hoon (L)': 'images/ChinaStreetFritters/beehoon.jpg',
    'Fried Egg': 'images/ChinaStreetFritters/egg.jpg',
    'Bean Curd': 'images/ChinaStreetFritters/beanCurd.jpg',
    'Fishball': 'images/ChinaStreetFritters/fishball.jpg',
    'Sausage': 'images/ChinaStreetFritters/sausage.jpg',
    'Meat Roll (Ngoh Hiang)': 'images/ChinaStreetFritters/ngohHiang.jpg',
    'Liver Roll': 'images/ChinaStreetFritters/liverRoll.jpg'
};

const ITEM_DESCRIPTIONS = {
    'Bee Hoon (S)': 'Fried vermicelli noodles cooked with soy sauce',
    'Bee Hoon (L)': 'Fried vermicelli noodles cooked with soy sauce',
    'Fried Egg': 'Crispy fried egg slice',
    'Bean Curd': 'Deep fried bean curd',
    'Fishball': 'Deep fried fishball',
    'Sausage': 'Deep fried sausage',
    'Meat Roll (Ngoh Hiang)': 'Five-spice meat roll',
    'Liver Roll': 'Deep fried liver roll'
};

// CHANGED: keyed by real MenuItemID now, populated once the menu loads
let quantities = {};

document.addEventListener('DOMContentLoaded', function () {
    loadMenu();
    updateCartCount();
});

// NEW: fetches the real menu from the backend instead of hardcoded HTML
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
            stallName: 'China Street Fritters',
            hawkerCentre: 'Maxwell Food Centre'   // CHANGED: was 'Telok Blangah Drive Food Centre', which doesn't match the DB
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
