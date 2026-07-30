<<<<<<< HEAD
import { auth, db } from "/Main-Page/Firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

=======
>>>>>>> main
const avatar = document.getElementById("avatar");
const userIDText = document.getElementById("userIDText");
const emailText = document.getElementById("emailText");
const phoneInput = document.getElementById("phone");
const avatarUrlInput = document.getElementById("avatarUrl");
const form = document.getElementById("profileForm");
const logoutBtn = document.getElementById("logoutBtn");

<<<<<<< HEAD
function fallbackAvatar(letter) {
    // simple default icon using a free initials service
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(letter)}&background=random`;
}

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "./Patron-LogIn.html";
        return;
    }

    // Auth fields
    emailText.textContent = "Email: " + (user.email ?? "(none)");

    // Firestore profile
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
        const data = snap.data();
        userIDText.textContent = "UserID: " + (data.displayUserID ?? "(unknown)");
        phoneInput.value = data.phone ?? "";
        avatarUrlInput.value = data.avatarUrl ?? "";

        const shownAvatar = (data.avatarUrl && data.avatarUrl.trim())
        ? data.avatarUrl.trim()
        : fallbackAvatar((data.displayUserID ?? user.email ?? "U").charAt(0));

        avatar.src = shownAvatar;
    } else {
        // If profile doesn't exist yet, create a basic one
        const displayUserID = "(set later)";
        await setDoc(userRef, { displayUserID, createdAt: serverTimestamp() }, { merge: true });
        userIDText.textContent = "UserID: " + displayUserID;
        avatar.src = fallbackAvatar("U");
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const user = auth.currentUser;
    if (!user) return;

    const userRef = doc(db, "users", user.uid);

    await setDoc(userRef, {
        phone: phoneInput.value.trim() || null,
        avatarUrl: avatarUrlInput.value.trim() || null,
        updatedAt: serverTimestamp(),
    }, { merge: true });

    alert("✅ Profile updated!");
    // update avatar preview immediately
    avatar.src = avatarUrlInput.value.trim() || avatar.src;
});

=======
>>>>>>> main
logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "/Main-Page/MainPage.html";
});

<<<<<<< HEAD
// Home button - go back to main page
function goHome() {
    console.log("Home Button was pressed");
    window.location.href = 'MainPage.html';
}

// Login button functionality
function showLogin() {
    console.log("Login Button was pressed");
    window.location.href = '../User-LogIn/Patron/Patron-LogIn.html';
}

// Vendor login button functionality
function showVendorLogin() {
    console.log("Vendor Button was pressed");
    window.location.href = '../vendor-management/vendor-home.html';
=======
function goHome() {
    window.location.href = 'MainPage.html';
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
<<<<<<< HEAD
    console.log("Order History Button was pressed");
    window.location.href = "../OrderHistory/OrderHistory.html";
}

// Feedback button functionality
function feedback() {
    window.location.href = '../Feedback/feedback.html';
    
=======
    window.location.href = "../OrderHistory/OrderHistory.html";
}

function showFavorites() {
    window.location.href = "../Ordering & Checkout/Favorite/Favorite.html";
}

// Feedback button functionality
function feedback() {
    window.location.href = '../Feedback/feedback.html';
>>>>>>> main
}
// Cart button functionality
function viewCart() {
    window.location.href = '../Ordering & Checkout/Cart/cart.html';
}

<<<<<<< HEAD
const homebutton = document.querySelector(".home-button")
const loginbutton = document.querySelector(".Normal-login")
const vendorbutton = document.querySelector(".vendor-login")
const historybutton = document.querySelector(".Order-history")
const cartbutton = document.querySelector(".Cart")
const feedbackbutton = document.querySelector(".Feedback")

loginbutton.addEventListener("click", showLogin)
vendorbutton.addEventListener("click", showVendorLogin)
historybutton.addEventListener("click", showOrderHistory)
cartbutton.addEventListener("click", viewCart)
feedbackbutton.addEventListener("click", feedback)
homebutton.addEventListener("click", goHome)

=======
>>>>>>> main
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

<<<<<<< HEAD
const content = document.querySelector(".content")
=======
const content = document.querySelector(".content");
>>>>>>> main

function changeContent() {
    content.classList.replace('content', 'changedcontent');
}
// Load cart count when page loads
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    changeContent();
});
<<<<<<< HEAD
=======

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
>>>>>>> main
