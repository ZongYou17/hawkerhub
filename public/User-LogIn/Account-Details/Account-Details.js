const avatar = document.getElementById("avatar");
const userIDText = document.getElementById("userIDText");
const emailText = document.getElementById("emailText");
const phoneInput = document.getElementById("phone");
const avatarUrlInput = document.getElementById("avatarUrl");
const form = document.getElementById("profileForm");
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "/Main-Page/MainPage.html";
});

function goHome() {
    window.location.href = 'MainPage.html';
}

// Vendor login button functionality
function showVendor() {
    window.location.href = '../vendor-management/vendor-home.html';
}

function showVendorLogin() {
    window.location.href = '../User-LogIn/Vendor/Vendor-LogIn.html';
}

// Order history button functionality
function showOrderHistory() {
    window.location.href = "../OrderHistory/OrderHistory.html";
}

function showFavorites() {
    window.location.href = "../Ordering & Checkout/Favorite/Favorite.html";
}

// Feedback button functionality
function feedback() {
    window.location.href = '../Feedback/feedback.html';
}
// Cart button functionality
function viewCart() {
    window.location.href = '../Ordering & Checkout/Cart/cart.html';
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

const content = document.querySelector(".content");

function changeContent() {
    content.classList.replace('content', 'changedcontent');
}
// Load cart count when page loads
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    changeContent();
});

let role;
document.addEventListener("DOMContentLoaded", async function() {
    const token = LocalStorage.getItem("accessToken");
    if (!token) {
        Alert("Unauthorised, please Log In");
        window.location.href = `../Patron/Patron-LogIn.html`;
    };
    role = await checkRole(token);
}); 

Form.addEventListener("submit", async (event) => {
    event.preventdefault() 

    if (!editUser.value) {
        const finalUser = User;
    } else {
        const finalUser = editUser.value;
    };
    if (!editNo.value) {
        const finalNo = Number;
    } else {
        const finalNo = editNo.value;
    };
    if (!editDOB.value) {
        const finalDOB = DOB;
    } else {
        const finalDOB = editDOB.value;
    };
    if (!editEmail.value) {
        const finalEmail = Email;
    } else {
        const finalEmail = editEmail.value;
    };
    if (!editPass.value) {
        const finalPass = Pass;
    } else {
        const finalPass = editPass.value;
    }; 

    if (role === "Patron") {
        const UpdateDetails = {
        PatronName : finalName,
        PatronContactNo : finalNo,
        DOB : finalDOB,
        PatronEmail : finalEmail,
        PatronPassword : finalPassword,
        }; 

        await updatePatronDetails(UpdateDetails)
    } else if (role === "Vendor") {
        const UpdateDetails = {
        VendorName : finalName,
        VendorContactNo : finalNo,
        DOB : finalDOB,
        VendorEmail : finalEmail,
        VendorPassword : finalPassword, 
        };
        await updateVendorDetails(UpdateDetails)
    } else if (role === "Guest") {
        alert("Account Settings are only for registered Users!");
        window.location.href = `../Patron/Patron-Login`;
    } else {
    window.location.href = `../Patron/Patron-Login`;
    } 
});