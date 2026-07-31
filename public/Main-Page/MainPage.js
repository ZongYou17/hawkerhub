// Navigate to hawker centre details page
function goToHawkerCentre(hawkerId) {
    const hawkerPages = {
        'maxwell': 'Maxwell Food Centre',
        'Lau-Pa-Sat': 'Lau Pa Sat',
        'Chinatown Complex': 'Chinatown Complex',
        'Tekka Centre': 'Tekka Centre',
        'Old Airport Road': 'Old Airport Road hawker centre',
        'Tiong Bahru': 'TiongBahru Market',
    };
    const pageFile = hawkerPages[hawkerId];
    if(!pageFile) return;

    window.location.href = '../Ordering & Checkout/SelectHawkerCentrePage/selectStall.html?location=' + encodeURIComponent(pageFile);
}

// Home button - go back to main page
function goHome() {
    window.location.href = 'MainPage.html';
}

// Login button functionality
function showLogin() {
    window.location.href = '../User-LogIn/Patron/Patron-LogIn.html';
}

// Vendor login button functionality
function showVendorLogin() {
    window.location.href = '../User-LogIn/Vendor/Vendor-LogIn.html';
}

// Order history button functionality
function showOrderHistory() {
    window.location.href = "../OrderHistory/OrderHistory.html";
}

// Favourites button functionality - Jeffy
function showFavourites() {
    window.location.href = "../Ordering & Checkout/Favorite/Favorite.html";
}

// Simulated cart (only for demo)
function viewCart() {
    const cart = [
        { name: "Chicken Rice", price: 6.5 },
        { name: "Extra Rice", price: 1.0 }
    ];

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Cart loaded with sample items.");
}

function goAccountSettings(role) {
    if (role === "Guest") {
        alert("Currently logged in as a guest! Please make an account to show account details.")
    } else {
        window.location.href = '../User-LogIn/Account-Details/Account-Details.html'
    }
}

// Feedback button functionality
function feedback() {
    window.location.href = '../Feedback/feedback.html';
}
// Cart button functionality
function viewCart() {
    window.location.href = '../Ordering & Checkout/Cart/cart.html';
}


// Load cart count when page loads
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
});

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update the Cart button text to show count
    const cartButton = document.querySelector('.Cart');
    if (cartButton) {
        if (totalItems > 0) {
            cartButton.textContent = `Cart (${totalItems})`;
        } else {
            cartButton.textContent = 'Cart';
        }
    }
}
