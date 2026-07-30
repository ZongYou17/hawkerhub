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
<<<<<<< HEAD
    alert('Login feature coming soon!');
    // Later you can replace this with:
    // window.location.href = 'login.html';
}

// Vendor login button functionality
function showVendorLogin() {
    window.location.href = '../Vendor/vendor-home.html';
=======
    window.location.href = '../User-LogIn/Patron/Patron-LogIn.html';
}

// Vendor login button functionality
function showVendor() {
    window.location.href = '../vendor-management/vendor-home.html';
}

function showVendorLogin() {
    window.location.href = '../User-LogIn/Vendor/Vendor-LogIn.html';
>>>>>>> main
}

// Order history button functionality
function showOrderHistory() {
    window.location.href = "../OrderHistory/OrderHistory.html";
}

<<<<<<< HEAD
// Favourites button functionality - Jeffy
function showFavourites() {
    window.location.href = "../Favourites/Favourites.html";
=======
function showFavorites() {
    window.location.href = "../Ordering & Checkout/Favorite/Favorite.html";
>>>>>>> main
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

<<<<<<< HEAD
=======
function goAccountSettings(role) {
    if (role === "Guest") {
        alert("Currently logged in as a guest! Please make an account to show account details.")
    } else {
        window.location.href = '../User-LogIn/Account-Details/Account-Details.html'
    }
}

>>>>>>> main

// Feedback button functionality
function feedback() {
    window.location.href = '../Feedback/feedback.html';
<<<<<<< HEAD
    
=======
>>>>>>> main
}
// Cart button functionality
function viewCart() {
    window.location.href = '../Ordering & Checkout/Cart/cart.html';
}

<<<<<<< HEAD

// Load cart count when page loads
document.addEventListener('DOMContentLoaded', function() {
=======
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
                ? await response.json()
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
    const accessToken = localStorage.getItem("accessToken");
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
        await checkCookie();
        
    } else {
        alert("Please Log In Or choose to continue as a guest!");
        window.location.href = `../User-LogIn/Patron`;
    }
>>>>>>> main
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
