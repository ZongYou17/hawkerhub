function goHome() {
<<<<<<< HEAD
    window.location.href = '../Main-Page/MainPage.html';
}

// Login button functionality
function showLogin() {
    window.location.href ='../Patron/Patron-LogIn.html'
}

// Vendor login button functionality
function showVendorLogin() {
    window.location.href = '../Vendor/Vendor-LogIn.html';
}

// Order history button functionality
function showOrderHistory() {
    alert('Please Log In or Continue as a Guest first!');
}
// Feedback button functionality
function feedback() {
    alert('Please Log In or Continue as a Guest first!');
}
// Cart button functionality
function viewCart() {
    alert('Please Log In or Continue as a Guest first!');
}
=======
    window.location.href = '../../Main-Page/MainPage.html';
}
function showLogin() {
    window.location.href = '../Patron/Patron-LogIn.html';
}
function showOrderHistory() {
    alert('Only Available for logged In Patrons!');
}
function feedback() {
    alert('Please Log In or Continue as a Guest first!');
}
function viewCart() {
    alert('Please Log In or Continue as a Guest first!');
}
function ResetUser() {
    window.location.href = "../Reset-Details/Forgot-User.html"
}
function ResetPass() {
    window.location.href = "../Reset-Details/Forgot-Pass.html"
}
function CreateAccount() {
    window.location.href = "../Account-Creation/Account-Create.html"
}

>>>>>>> main
function goBack() {
    console.log("Going back")
    window.location.href = '../Patron/Patron-LogIn.html'
}

const homebutton = document.querySelector(".home-button")
const loginbutton = document.querySelector(".Normal-login")
const vendorbutton = document.querySelector(".vendor-login")
const historybutton = document.querySelector(".Order-history")
const cartbutton = document.querySelector(".Cart")
const feedbackbutton = document.querySelector(".Feedback")
const gobackbutton = document.querySelector(".Go-Back-button")

window.addEventListener("DOMContentLoaded", () => {
    loginbutton.addEventListener("click", showLogin);
    vendorbutton.addEventListener("click", showVendorLogin);
    historybutton.addEventListener("click", showOrderHistory);
    cartbutton.addEventListener("click", viewCart);
    feedbackbutton.addEventListener("click", feedback);
    homebutton.addEventListener("click", goHome);
    gobackbutton.addEventListener("click", goBack)
});

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBuMxvG1LW4dbez0-wB9H_zo0Ma298c2KM",
    authDomain: "hawker-hub-app.firebaseapp.com",
    databaseURL: "https://hawker-hub-app-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "hawker-hub-app",
    storageBucket: "hawker-hub-app.firebasestorage.app",
    messagingSenderId: "715705886479",
    appId: "1:715705886479:web:b3397022424f31832d407a",
    measurementId: "G-4YZN2KM4YE"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function looksLikeEmail(text) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

document.getElementById("Form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const raw = document.getElementById("Cred").value.trim();
    const input = raw.toLowerCase();

    console.log("Forgot submit input:", input);

    try {
        let emailToReset = null;

        if (looksLikeEmail(input)) {
            console.log("Treating as email");
            emailToReset = input;
        } else {
            console.log("Treating as userID, looking up Firestore doc:", input);
            const snap = await getDoc(doc(db, "usernames", input));

            console.log("Firestore exists?", snap.exists());
            if (snap.exists()) {
                console.log("Firestore data:", snap.data());
                emailToReset = snap.data()?.email?.toLowerCase() ?? null;
            }
        }

        console.log("Email to reset:", emailToReset);

        if (!emailToReset) {
            alert("This account didn't have an Email linked to it... (how?)");
            return;
        }

        await sendPasswordResetEmail(auth, emailToReset);
        console.log("sendPasswordResetEmail SUCCESS");
        alert("If an account exists, a reset link has been sent.");
        window.location.href = '../Patron/Patron-LogIn.html'

    } catch (err) {
        console.error("sendPasswordResetEmail ERROR:", err, err?.code, err?.message);
        alert("If an account exists, a reset link has been sent. (Check console for errors)");
    }
});