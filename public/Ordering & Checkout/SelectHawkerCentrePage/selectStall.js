// Reads which hawker centre we're viewing from the URL, e.g.:
// SelectStall.html?location=Maxwell%20Food%20Centre
const urlParams = new URLSearchParams(window.location.search);
const hawkerCentreLocation = urlParams.get('location');
const hawkerCentreName = hawkerCentreLocation || 'Hawker Centre';
 
let allStalls = []; // cached so search filtering doesn't need another API call

const stallImages = {
    // Maxwell Food Centre
    'Tian Tian Chicken Rice': 'Images/maxwell/TianTianStall.jpg',
    'China Street Fritters': 'Images/maxwell/china-street-fritters.jpg',
    'Zhen Zhen Porridge': 'Images/maxwell/ZhenZhenPorridge.jpg',
    'Fried Kway Teow': 'Images/maxwell/FriedKwayTeow.jpg',
    'Selera Rasa Nasi Lemak': 'Images/maxwell/Selera-Rasa-Nasi-Lemak.jpg',
    'Maxwell Indian Muslim Food': 'Images/maxwell/PrataHouse.jpg',
    'Fresh Sugar Cane Juice': 'Images/maxwell/sugarcane.jpg',
    'Hot and Cold Desserts': 'Images/maxwell/Hot & Cold Desserts.jpg',
    'Roasted Delights': 'Images/maxwell/Roasted delights.jpg',
    // Lau Pa Sat
    'Satay Street': 'Images/LauPaSat/SatayStreet.jpeg',
    'Thunder Tea Rice': 'Images/LauPaSat/ThunderTeaRice.jpeg',
    'Butter & Cream': 'Images/LauPaSat/Butter&Cream.jpeg',
    'Golden Shoe Hokkien Mee': 'Images/LauPaSat/GoldenShoeHokkienMee.jpg',
    'Ipoh Hainanese Chicken Rice': 'Images/LauPaSat/Ipoh Hainanese Chicken Rice.jpeg',
    'Swatow Bai Le Teochew Braised Duck': 'Images/LauPaSat/Swatow Bai Le Teochew Braised Duck.jpg',
    'Teh Tarik': 'Images/LauPaSat/Teh tarik.jpg',
    'Partea Express': 'Images/LauPaSat/partea.jpg',
    'Briyani Point Indian Food': 'Images/LauPaSat/Briyani Point Indian Food.jpg',
 
    // Chinatown Complex
    'Liao Fan Hawker Chan': 'Images/chinatownComplex/Liao Fan Hawker Chan.jpg',
    'Lian He Ben Ji Claypot': 'Images/chinatownComplex/Lian He Ben Ji Claypot.jpg',
    'Aziz Jaffar Muslim Food': 'Images/chinatownComplex/Aziz Jaffar Muslim Food.jpg',
    'Old Amoy Chendol': 'Images/chinatownComplex/Old Amoy Chendol.jpg',
    'The 1950s Coffee': 'Images/chinatownComplex/The 1950s Coffee.jpg',
    'You Fu Fried Hokkien Prawn Noodle': 'Images/chinatownComplex/You Fu Fried Hokkien Prawn Noodle.jpg',
    'Shanghai Fried Xiao Long Bao': 'Images/chinatownComplex/Shanghai Fried Xiao Long Bao.jpg',
    'Ann Chin Popiah': 'Images/chinatownComplex/Ann Chin Popiah.jpg',
    'Jiakali': 'Images/chinatownComplex/Jiakali.jpg'
};
 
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
<<<<<<< HEAD
=======
}

function orderHistory() {
    window.location.href = '../../OrderHistory/OrderHistory.html';
}

function showFavorites() {
    window.location.href = '../Favorite/Favorite.html';
}

function feedback() {
    window.location.href = '../../Feedback/feedback.html';
>>>>>>> main
}