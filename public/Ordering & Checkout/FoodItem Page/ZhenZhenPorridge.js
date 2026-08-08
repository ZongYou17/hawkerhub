// StallID 3 = Zhen Zhen Porridge, per the seed data order in Database-Schema.sql
const STALL_ID = 3;

const ITEM_IMAGES = {
    'Plain Porridge': 'images/ZhenZhenPorridge/plain.jpg',
    'Century Egg and Pork Porridge': 'images/ZhenZhenPorridge/CenturyEggandPorkPorridge.jpg',
    'Chicken Porridge': 'images/ZhenZhenPorridge/chicken.jpg',
    'Fish Porridge': 'images/ZhenZhenPorridge/Fish.jpg',
    'Mixed Pork Porridge': 'images/ZhenZhenPorridge/pork.jpg',
    'Abalone Porridge': 'images/ZhenZhenPorridge/abalone_congee.jpg',
    'Seafood Porridge': 'images/ZhenZhenPorridge/seafood.jpg',
    'Vegetable Porridge': 'images/ZhenZhenPorridge/vegetable.jpg',
    'Salted Egg Porridge': 'images/ZhenZhenPorridge/saltedEgg.jpg',
    'Pork Porridge': 'images/ZhenZhenPorridge/porkPorridge.jpg'
};

const ITEM_DESCRIPTIONS = {
    'Plain Porridge': 'Simple and comforting rice porridge',
    'Century Egg and Pork Porridge': 'Classic porridge with century egg and tender pork',
    'Chicken Porridge': 'Hearty porridge with tender chicken slices',
    'Fish Porridge': 'Fresh fish slices in smooth porridge',
    'Mixed Pork Porridge': 'Assorted pork slices and innards in savory porridge',
    'Abalone Porridge': 'Premium porridge with succulent abalone slices',
    'Seafood Porridge': 'Mixed seafood delights in creamy porridge',
    'Vegetable Porridge': 'Healthy and nutritious vegetable porridge',
    'Salted Egg Porridge': 'Rich and savory salted egg porridge',
    'Pork Porridge': 'Traditional pork porridge with tender slices'
};

let quantities = {};

document.addEventListener('DOMContentLoaded', function () {
    loadMenu();
    updateCartCount();
});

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

    const existingItemIndex = cart.findIndex(cartItem => cartItem.menuItemId === itemId);

    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += quantity;
    } else {
        cart.push({
            menuItemId: itemId,
            name: itemName,
            price: itemPrice,
            quantity: quantity,
            stallId: STALL_ID,
            stallName: 'Zhen Zhen Porridge',
            hawkerCentre: 'Maxwell Food Centre'   // CHANGED: was 'Telok Blangah Drive Food Centre'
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
