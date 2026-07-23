// Reads which hawker centre we're viewing from the URL, e.g.:
// SelectStall.html?location=Maxwell%20Food%20Centre
const urlParams = new URLSearchParams(window.location.search);
const hawkerCentreLocation = urlParams.get('location');
const hawkerCentreName = hawkerCentreLocation || 'Hawker Centre';
 
let allStalls = []; // cached so search filtering doesn't need another API call
 
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('hawker-centre-name').textContent = hawkerCentreName;
    updateCartCount();
    loadStalls();
    setupSearch();
});
 
async function loadStalls() {
    const grid = document.getElementById('stalls-grid');
    try {
        // Requires the ?location= filter added to stallModel.getAllStalls
        const stalls = await apiRequest(`/stalls?location=${encodeURIComponent(hawkerCentreLocation)}`);
        allStalls = stalls;
        renderStalls(stalls);
    } catch (err) {
        grid.innerHTML = `<p class="error">Couldn't load stalls: ${err.message}</p>`;
    }
}
 
function renderStalls(stalls) {
    const grid = document.getElementById('stalls-grid');
 
    if (stalls.length === 0) {
        grid.innerHTML = '<p>No stalls found.</p>';
        return;
    }
 
    grid.innerHTML = stalls.map(stall => `
        <div class="stall-card" onclick="goToMenu(${stall.StallID})">
            <img src="${stall.ImageURL || '../Images/placeholder-stall.jpg'}" alt="${stall.StallName}" class="stall-image">
            <div class="stall-info">
                <h3>${stall.StallName}</h3>
                <p class="cuisine-type">${stall.Location}</p>
                <button class="view-menu-btn" onclick="goToMenu(${stall.StallID}); event.stopPropagation();">
                    VIEW MENU & ORDER
                </button>
            </div>
        </div>
    `).join('');
}
 
function goToMenu(stallId) {
    window.location.href = `../FoodItem Page/foodItem.html?stallId=${stallId}`;
}
 
function setupSearch() {
    const searchBox = document.getElementById('searchBox');
    if (!searchBox) return;
 
    searchBox.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allStalls.filter(stall =>
            stall.StallName.toLowerCase().includes(term)
        );
        renderStalls(filtered);
    });
}
 
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartButton = document.querySelector('.Cart');
    if (cartButton) {
        cartButton.innerHTML = totalItems > 0
            ? `Cart (<span id="cart-count">${totalItems}</span>)`
            : `Cart (<span id="cart-count">0</span>)`;
    }
}
 
function viewCart() {
    window.location.href = '../Cart/Cart.html';
}