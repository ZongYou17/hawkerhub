function changecontentflex() {
    const content = document.getElementById("content")
    content.classList.add("changeflex");
}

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
    changecontentflex;
    loginbutton.addEventListener("click", showLogin);
    vendorbutton.addEventListener("click", showVendorLogin);
    historybutton.addEventListener("click", showOrderHistory);
    cartbutton.addEventListener("click", viewCart);
    feedbackbutton.addEventListener("click", feedback);
    homebutton.addEventListener("click", goHome);
    document.querySelector(".LogIn-background").classList.replace("LogIn-background","change-background");
    gobackbutton.addEventListener("click", goBack)
});

    const monthSelect = document.getElementById("month");
    const yearSelect = document.getElementById("year");
    const daySelect = document.getElementById("day");

    const months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    months.forEach((month, index) => {
        monthSelect.add(new Option(month, index + 1));
    });
=======
    window.location.href = '../../Main-Page/MainPage.html';
}
function showPatronLogin() {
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

function goBack() {
    window.location.href = '../Patron/Patron-LogIn.html';
}

window.addEventListener("DOMContentLoaded", () => {
    changecontentflex();
    document.querySelector(".LogIn-background").classList.replace("LogIn-background","change-background");
});

const monthSelect = document.getElementById("month");
const yearSelect = document.getElementById("year");
const daySelect = document.getElementById("day");
>>>>>>> main

const currentYear = new Date().getFullYear();
const startYear = currentYear - 100;

for (let y = currentYear; y >= startYear; y--) {
    yearSelect.add(new Option(y, y));
}

function getDaysInMonth(month, year) {
    return new Date(year, month, 0).getDate();
}

function updateDays() {
    const month = monthSelect.value;
    const year = yearSelect.value;

    if (!month || !year) return;

    const days = getDaysInMonth(month, year);

    daySelect.replaceChildren(new Option("Day", ""));

    for (let d = 1; d <= days; d++) {
        daySelect.add(new Option(d, d));
    }
}

monthSelect.addEventListener("change", updateDays);
yearSelect.addEventListener("change", updateDays);

<<<<<<< HEAD
const panel2 = document.getElementById("panel2")
const panel = document.getElementById("panel");
document.querySelector(".Next-btn").addEventListener("click",() =>
{
    panel.classList.add("hidden");
    panel2.classList.remove("hidden");
})

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
    getFirestore,
    doc,
    runTransaction,
    serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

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

export async function signUp({ userID, email, password }) {
    const normalized = userID.trim().toLowerCase();

  // 1) Basic validation
    if (!/^[a-z0-9_]{3,20}$/.test(normalized)) {
        throw new Error("UserID must be 3–20 chars: a-z, 0-9, underscore.");
    }
    if (!email) {
        throw new Error("Email is required for password-based signup.");
    }
    if (password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
    }

    const usernameRef = doc(db, "usernames", normalized);

    await runTransaction(db, async (tx) => {
        const snap = await tx.get(usernameRef);
        if (snap.exists()) throw new Error("That UserID is already taken.");
        tx.set(usernameRef, {
        reserved: true,
        createdAt: serverTimestamp(),
        });
    });

    let cred;
    try {
    // 3) Create auth account
        cred = await createUserWithEmailAndPassword(auth, email, password);

    // 4) Finalize Firestore doc
        await runTransaction(db, async (tx) => {
        const snap = await tx.get(usernameRef);
        if (!snap.exists()) throw new Error("Username reservation missing.");

        tx.set(
            usernameRef,
            {
                reserved: false,
                uid: cred.user.uid,
                email,
                createdAt: serverTimestamp(),
            },
            { merge: true }
        );
    });

    return cred.user;
    } catch (err) {
    // 5) Cleanup: remove reserved doc if signup fails
    // (and if Auth user got created but Firestore failed, you may want to delete the user)
    // For simplicity, we just leave a note: production apps should clean up properly.
        throw err;
    }
}
const form = document.getElementById("Form");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "Creating account...";

    const userID = document.getElementById("User").value;
    const email = document.getElementById("Email").value;
    const password = document.getElementById("Pass").value;

    try {
        const user = await signUp({ userID, email, password });
        msg.textContent = `✅ Signed up! UID: ${user.uid}`;
        window.location.href = '../Patron/Patron-LogIn.html'
    } catch (err) {
=======
const panel2 = document.getElementById("panel2");
const panel = document.getElementById("panel");

const Back2 = document.getElementById("GoBack2");
const Back2Text = document.getElementById("GoBack2Text");

function goNext() {
    if (daySelect.value == "Day") {
        alert("Please fill in every detail before continuing");
    } else {
        Back2.style.backgroundColor = "Black";
        Back2Text.style.color = "White";
        panel.classList.add("hidden");
        panel2.classList.remove("hidden");
    }
}
function goBack2() {
    panel2.classList.add("hidden");
    panel.classList.remove("hidden");
}

const form = document.getElementById("Form");
const msg = document.getElementById("msg");

const apiBaseUrl = "http://localhost:3000";

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "Creating account...";

    const userName = document.getElementById("UserName").value;
    const email = document.getElementById("Email").value;
    const password = document.getElementById("Pass").value;
    const birthDate = `${yearSelect.value}-${monthSelect.value}-${daySelect.value}`

    const CreateDetails = {
        "PatronName" : userName,
        "DOB" : birthDate,
        "PatronEmail" : email,
        "PatronPassword" : password
    }

    try {
        const response = await fetch(`${apiBaseUrl}/patrons`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify(CreateDetails),
        });

        if (!response.ok) {
            const responseBody = response.headers
                .get("content-type")
                ?.includes("application/json")
                ? await response.json()
                : { message : response.statusText };

            if (response.status === 404) {
                console.log(responseBody.message);
                alert(`Validation Error: ${responseBody.message}`);
            } else if (response.status === 500) {
                console.log(responseBody.message);
                alert(`Internal Server Error!`)
            } else {
                throw new Error(
                    `API Error! status: ${response.status}, message : ${responseBody.message}`
                );
            }
        } 
        

        const account = await response.json();
        console.log("account : ", account);
        alert(`Account Created Successfully!`);
        msg.textContent = `Account Created Successfully!`;

        window.location.href = "../Patron/Patron-LogIn.html"; 
    } catch (err) {
        console.log(err);
>>>>>>> main
        msg.textContent = `❌ ${err.message}`;
    }
});
