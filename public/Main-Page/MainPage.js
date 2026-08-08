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
    window.location.href = '/Main-Page/MainPage.html';
}

// Login button functionality
function showLogin() {
    window.location.href = '/User-LogIn/Patron/Patron-LogIn.html';
}

// Vendor login button functionality
function goVendor() {
    window.location.href = '/Vendor/vendor-home.html';
}

function showVendorLogin() {
    window.location.href = '/User-LogIn/Vendor/Vendor-LogIn.html';
}

// Order history button functionality
function showOrderHistory() {
    window.location.href = "/OrderHistory/OrderHistory.html";
}

function showFavorites() {
    window.location.href = "/Ordering & Checkout/Favorite/Favorite.html";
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

function goAccountSettings() {
    window.location.href = '/User-LogIn/Account-Details/Account-Details.html'
}

// Feedback button functionality
function feedback() {
    window.location.href = '/Feedback/feedback.html';
}
// Cart button functionality
function viewCart() {
    window.location.href = '/Ordering & Checkout/Cart/cart.html';
}

async function getTokenUser(accessToken) {
    try {
        const roleRequest = await fetch("http://localhost:4000/User", {
        headers : {
            "authorization" : "Bearer " + accessToken
        },
        credentials : "include"
    });

        if (!roleRequest.ok) {
            const responseBody = roleRequest.headers
                .get("content-type")
                ?.includes("application/json")
                ? await roleRequest.json()
                : { message : roleRequest.statusText };
            if (roleRequest.status === 403) {
                console.log(responseBody.message);
            } else if (roleRequest.status === 500) {
                console.log(responseBody.message);
            } else {
                throw new Error(
                    `API Error! status: ${roleRequest.status}, message : ${responseBody.message}`
                );
            }
        } else {
            const TokenUser = await roleRequest.json()
            console.log("Role: ", TokenUser.role);
            return TokenUser;
        }
        return null;
    } catch (error) {
        console.log(error);
        console.error("Error Fetching User:", error);
        alert(`Failed to Get User`);
    };
};

async function logOut() {
    const Token = {
        Token : localStorage.getItem("accessToken"),
    }
    const result = await fetch("http://localhost:4000/logout", {
        method : "Delete",
        headers : {
            "Content-Type" : "application/json",
        },
        body : JSON.stringify(Token),
        credentials : "include"
    })
    if (!result.ok) {
        const responseBody = result.headers
            .get("content-type")
            ?.includes("application/json")
            ? await result.json()
            : { message : result.statusText };
        if (result.status === 403) {
            console.log(responseBody.message);
        } else if (result.status === 500) {
            console.log(responseBody.message);
        } else {
            throw new Error(
                `API Error! status: ${result.status}, message : ${responseBody.message}`
            );
        }
    } else {
        if (localStorage.getItem("accessToken")) {
            localStorage.removeItem("accessToken");
        }
        if (localStorage.getItem("Remember?")) {
            localStorage.removeItem("Remember?");
        }
        if (sessionStorage.getItem("myOrderIds")) {
            sessionStorage.removeItem("myOrderIds");
        }
        if (localStorage.getItem("checkoutCustomerName")) {
            localStorage.removeItem("checkoutCustomerName");
        }
        if (localStorage.getItem("checkoutEmail")) {
            localStorage.removeItem("checkoutEmail");
        }
        if (localStorage.getItem("hawkerLang")) {
            localStorage.removeItem("hawkerLang");
        }
        if (localStorage.getItem("lastOrderDetails")) {
            localStorage.removeItem("lastOrderDetails");
        }
        if (localStorage.getItem("orderTotals")) {
            localStorage.removeItem("orderTotals");
        }
        if (localStorage.getItem("paymentMethod")) {
            localStorage.removeItem("paymentMethod");
        }
        if (localStorage.getItem("userEmail")) {
            localStorage.removeItem("userEmail");
        }
        window.location.href = `/Main-Page/MainPage.html`;
    }
};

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
};

function guestAlert() {
    alert("Please log in or choose to continue as a guest!");
};

function loginAlert() {
    alert("Please log in to use this feature!");
};

const Navbar = document.querySelector(".navbar");
const vendorlogin = document.querySelector(".vendor-login");
const patronlogin = document.querySelector(".Normal-login");

// Load cart count when page loads
document.addEventListener('DOMContentLoaded', async function() {
    const accessToken = localStorage.getItem("vendorAccessToken") || localStorage.getItem("accessToken");
    if (accessToken) {
        const user = await getTokenUser(accessToken);
        const role = user.role;
        if (role === "Patron") {
            vendorlogin.remove();
            patronlogin.remove();
            const patronId = user.userID;
            if (patronId) initLiveTracking(patronId);
        } else if (role === "Vendor") {
            patronlogin.remove();
            vendorlogin.className = "vendor-management";
            vendorlogin.innerHTML = `Vendor Management`;
            vendorlogin.addEventListener("click", goVendor);
        } else if (role === "Guest") {
            const Favourites = document.querySelector(".favorites-nav-btn");
            const Feedback = document.querySelector(".Feedback");
            const Account = document.querySelector(".Account");
            const dropdowns = document.querySelectorAll(".dropDownbtn");
            Favourites.setAttribute("onclick", "javascript: loginAlert()");
            Feedback.setAttribute("onclick", "javascript: loginAlert()");
            Account.setAttribute("onclick", "javascript: loginAlert()");
            dropdowns[0].setAttribute("onclick", "javascript: loginAlert()");
            dropdowns[1].textContent = `End Session`;
        } else {
            console.log("token exists, role doesn't")
            const Favourites = document.querySelector(".favorites-nav-btn");
            const OrderHistory = document.querySelector(".Order-history");
            const Cart = document.querySelector(".Cart");
            const Feedback = document.querySelector(".Feedback");
            const Account = document.querySelector(".Account");
            const dropdowns = document.querySelectorAll(".dropDownbtn");
            Favourites.setAttribute("onclick", "javascript: guestAlert()");
            OrderHistory.setAttribute("onclick", "javascript: guestAlert()");
            Cart.setAttribute("onclick", "javascript: guestAlert()");
            Feedback.setAttribute("onclick", "javascript: guestAlert()");
            Account.setAttribute("onclick", "javascript: guestAlert()");
            dropdowns[0].remove();
            dropdowns[1].remove();
        }
    } else {
        console.log("token doesn't exist")
        const Favourites = document.querySelector(".favorites-nav-btn");
        const OrderHistory = document.querySelector(".Order-history");
        const Cart = document.querySelector(".Cart");
        const Feedback = document.querySelector(".Feedback");
        const Account = document.querySelector(".Account");
        const dropdowns = document.querySelectorAll(".dropDownbtn");
        Favourites.setAttribute("onclick", "javascript: guestAlert()");
        OrderHistory.setAttribute("onclick", "javascript: guestAlert()");
        Cart.setAttribute("onclick", "javascript: guestAlert()");
        Feedback.setAttribute("onclick", "javascript: guestAlert()");
        Account.setAttribute("onclick", "javascript: guestAlert()");
        dropdowns[0].remove();
        dropdowns[1].remove();
        // idk whether to make it so newcomers cant see or jst tell them log in if they click it
        // dropdowns[0].setAttribute("onclick", "javascript: guestAlert()");
        // dropdowns[1].setAttribute("onclick", "javascript: guestAlert()");
    }
    updateCartCount();
});

async function sessionRefresh() {
    try {
        const retry = await fetch("http://localhost:4000/token", {
            headers : {
                "content-type" : "application/json",
            },
            method : "POST",
            credentials : "include"
        });
        if (!retry.ok) {
            const responseBody = retry.headers
                .get("content-type")
                ?.includes("application/json")
                ? await retry.json()
                : { message : retry.statusText };

            if (retry.status === 404) {
                console.log(responseBody.message);
                alert("Refresh Token not found! Please log in again");
                localStorage.removeItem("accessToken");
                location.refresh();
            } else if (retry.status === 403) {
                console.log(responseBody.message);
                alert("Refresh Token not valid!");
                window.location.href = `/User-LogIn/Patron/Patron-LogIn.html`;
            } else if (retry.status === 500) {
                console.log(responseBody.message);
            } else {
                throw new Error(
                    `API Error! status: ${roleRequest.status}, message : ${responseBody.message}`
                );
            }
        }
            const token = await retry.json();
            localStorage.removeItem("accessToken");
            localStorage.setItem("accessToken", token);
            console.log("token refreshed")
            location.reload();
    } catch (err) {
        console.log(err);
        console.error("Error Creating Token", err);
        alert("Failed to make access token: ", err);
    }
};
