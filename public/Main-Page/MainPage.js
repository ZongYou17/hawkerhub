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

async function getTokenRole(accessToken) {
    try {
        const roleRequest = await fetch("http://localhost:4000/UserRole", {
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
                await sessionRefresh();
            } else if (roleRequest.status === 500) {
                console.log(responseBody.message);
            } else {
                throw new Error(
                    `API Error! status: ${roleRequest.status}, message : ${responseBody.message}`
                );
            }
        } else {
            const role = await roleRequest.json()
            console.log(role);
            return role;
        }
        return null;
    } catch (error) {
        console.log(error);
        console.error("Error Fetching User:", error);
        alert(`Failed to Get User: ${error.message}`);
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
        if (sessionStorage.getItem("guestToken")) {
            sessionStorage.removeItem("guestToken");
        }
        alert("Come again soon!");
        location.reload();
    }
};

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
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
        const role = await getTokenRole(accessToken);
        if (role === "Patron") {
            console.log("logged in");
            vendorlogin.remove();
            patronlogin.remove();
        } else if (role === "Vendor") {
            console.log("logged in");
            patronlogin.remove();
            vendorlogin.className = "vendor-management";
            vendorlogin.innerHTML = `Vendor Management`;
            vendorlogin.addEventListener("click", goVendor);
        } else if (role === "Guest") {
            console.log("Guest");
            const Favourites = document.querySelector(".favorites-nav-btn");
            const Feedback = document.querySelector(".Feedback");
            const Account = document.querySelector(".Account");
            const dropdowns = document.querySelectorAll(".dropDownbtn");
            Favourites.setAttribute("onclick", "javascript: loginAlert()");
            Feedback.setAttribute("onclick", "javascript: loginAlert()");
            Account.setAttribute("onclick", "javascript: loginAlert()");
            dropdowns[0].setAttribute("onclick", "javascript: loginAlert()");
            dropdowns[1].setAttribute("onclick", "javascript: loginAlert()");
        }
    } else {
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