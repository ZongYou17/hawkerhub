// Home button - go back to main page
function goHome() {
    window.location.href = '/Main-Page/MainPage.html';
}

// Login button functionality
function showLogin() {
    window.location.href ='Patron-LogIn.html'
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

function ResetUser() {
    window.location.href = "../Reset-Details/Forgot-User.html"
}
function ResetPass() {
    window.location.href = "../Reset-Details/Forgot-Pass.html"
}
function CreateAccount() {
    console.log("account create button pressed")
    window.location.href = "../Account-Creation/Account-Create.html"
}

document.querySelector(".Forgot-User-button").addEventListener("click", ResetUser)
document.querySelector(".Forgot-Pass-button").addEventListener("click", ResetPass)
document.querySelector(".Account-Create-button").addEventListener("click", CreateAccount)

import { initializeApp } from
    "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signInAnonymously
} from
    "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc
} from
    "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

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

const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userID = document.getElementById("userID").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    try {
        // 1) Find userID record
        const userRef = doc(db, "usernames", userID);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
            throw new Error("Invalid UserID or password.");
        }

        const { email } = snap.data();
        if (!email) throw new Error("No email linked to this user.");

        // 2) Login with email behind the scenes
        await signInWithEmailAndPassword(auth, email, password);

        alert("✅ Logged in successfully!");
        window.location.href = "../../Main-Page/MainPage.html";

    } catch (err) {
        alert("❌ " + err.message);
    }
});

const guestBtn = document.querySelector(".Guest-Continue-button");

guestBtn.addEventListener("click", async () => {
    try {
        await signInAnonymously(auth);
        alert("✅ Continuing as Guest!");
        window.location.href = "/Main-Page/MainPage.html";
    } catch (err) {
        alert("❌ " + err.message);
    }
});