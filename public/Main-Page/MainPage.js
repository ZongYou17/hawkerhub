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
function goVendor() {
    window.location.href = '../Vendor/vendor-home.html';
}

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
// alias - the logged-in navbar's injected buttons use the American spelling
function showFavorites() {
    showFavourites();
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


async function getTokenRole(accessToken) {
    try {
        const roleRequest = await fetch("/UserRole", {
        headers : {
            "authorization" : "Bearer " + accessToken
        }});

        if (!roleRequest.ok) {
            const responseBody = roleRequest.headers
                .get("content-type")
                ?.includes("application/json")
                ? await roleRequest.json()
                : { message : roleRequest.statusText };

            if (roleRequest.status === 403) {
                console.log(responseBody.message);
                alert(`Unauthorised: ${responseBody.message}`);
                window.location.href = `../User-LogIn/Patron/Patron-LogIn.html`;
            } else if (roleRequest.status === 500) {
                console.log(responseBody.message);
                alert(`Internal Server Error!`)
            } else {
                throw new Error(
                    `API Error! status: ${roleRequest.status}, message : ${responseBody.message}`
                );
            }
        }
        const role = await roleRequest.json()
        return role;
    } catch (error) {
        console.log(error);
        console.error("Error Fetching User:", error);
        alert(`Failed to Get User: ${error.message}`);
    };
};

async function checkCookie() {
    try {
        const cookie = await fetch("http://localhost:4000/");
        console.log(cookie.json());
    } catch (error) {
        console.log(error);
        console.error("Error getting Cookie:", error);
        alert(`Failed to Get Cookie: ${error.message}`);
    }
};

const Navbar = document.querySelector(".navbar");
// Load cart count when page loads
document.addEventListener('DOMContentLoaded', async function() {
    const accessToken = localStorage.getItem("vendorAccessToken") || localStorage.getItem("accessToken");
    const guest = localStorage.getItem("Role");
    if (accessToken) {
        const role = await getTokenRole(accessToken);
        console.log(role);
        if (role === "Patron") {
            console.log("logged in");
            Navbar.innerHTML = `<div class="Logo">
                <button class="home-button" onclick="goHome()"> Hawker Hub </button>
                <button class="Order-history" onclick="showOrderHistory()"> Order History </button>
                <button class="favorites-nav-btn" onclick="showFavorites()">Favorites</button>
                <button class="Cart" onclick="viewCart()"> Cart (<span id="cart-count">0</span>) </button>
                <button class="Feedback" onclick="feedback()"> Feedback </button>
                <button class="Account" onclick="goAccountSettings(role)">
                    <img id="avatar" src="Images/User-Icon.png" alt="User Icon">
                </button>
            </div>`;
            const patronId = decodePatronIdFromToken(accessToken);
            if (patronId) initLiveTracking(patronId);
        } else if (role === "Vendor") {
            console.log("logged in");
            Navbar.innerHTML = `<div class="Logo">
                <button class="home-button" onclick="goHome()"> Hawker Hub </button>   
                <button class="vendor-management" onclick="goVendor()"> Vendor Management </button>
                <button class="Order-history" onclick="showOrderHistory()"> Order History </button>
                <button class="favorites-nav-btn" onclick="showFavorites()">Favorites</button>
                <button class="Cart" onclick="viewCart()"> Cart (<span id="cart-count">0</span>) </button>
                <button class="Feedback" onclick="feedback()"> Feedback </button>
                <button class="Account" onclick="goAccountSettings(role)">
                    <img id="avatar" src="Images/User-Icon.png" alt="User Icon">
                </button>
            </div>`;
        }
    } else if (guest === "Guest") {
        console.log(guest);
    } else {
        alert("Please Log In Or choose to continue as a guest!");
        // window.location.href = `../User-LogIn/Patron/Patron-LogIn.html`;
    }
    updateCartCount();
});

// Decodes the JWT payload to pull out the patron's userID, same technique
// as vendor-auth.js's decodeVendorIdFromToken - not verifying the signature
// client-side, the server already does that on every protected request.
function decodePatronIdFromToken(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
        const payload = JSON.parse(atob(padded));
        return payload.userID || null;
    } catch (err) {
        return null;
    }
}

// Live order tracking: polls GET /patrons/:patronId/orders/tracking (built
// on the backend's existing 15-min ReadyBy countdown) and shows a section
// on MainPage only while the patron has orders still Pending/Preparing/Ready.
const TRACKING_POLL_INTERVAL_MS = 5000;
let trackingCountdownIntervalId = null;

function initLiveTracking(patronId) {
    async function poll() {
        try {
            const res = await fetch(`/patrons/${patronId}/orders/tracking`);
            const orders = await res.json();
            renderTracking(Array.isArray(orders) ? orders : []);
        } catch (err) {
            console.error('Failed to load order tracking', err);
        }
    }

    poll();
    setInterval(poll, TRACKING_POLL_INTERVAL_MS);
}

function renderTracking(orders) {
    const section = document.getElementById('liveTrackingSection');
    const grid = document.getElementById('trackingGrid');
    if (!section || !grid) return;

    if (orders.length === 0) {
        section.style.display = 'none';
        grid.innerHTML = '';
        return;
    }

    section.style.display = '';
    grid.innerHTML = orders.map(order => {
        const itemsText = (order.items || []).map(i => `${i.ItemName} x${i.Quantity}`).join(', ');
        return `
            <div class="tracking-card">
                <h3>${order.StallName}</h3>
                <span class="tracking-status">${order.OrderStatus}</span>
                <p class="tracking-items">${itemsText}</p>
                ${order.ReadyBy
                    ? `<p><strong>Ready in:</strong> <span class="tracking-countdown" data-ready-by="${order.ReadyBy}">--:--</span></p>`
                    : ''}
            </div>
        `;
    }).join('');

    updateTrackingCountdowns();
}

// Ticks every tracking-countdown element on the page once a second, same
// approach as OrderHistory.js's updateAllCountdowns.
function updateTrackingCountdowns() {
    if (trackingCountdownIntervalId) clearInterval(trackingCountdownIntervalId);

    function tick() {
        document.querySelectorAll('.tracking-countdown').forEach(el => {
            const readyBy = new Date(el.dataset.readyBy);
            const msLeft = readyBy.getTime() - Date.now();
            if (msLeft <= 0) {
                el.textContent = 'Ready!';
                return;
            }
            const minutes = Math.floor(msLeft / 60000);
            const seconds = Math.floor((msLeft % 60000) / 1000);
            el.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        });
    }

    tick();
    trackingCountdownIntervalId = setInterval(tick, 1000);
}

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
