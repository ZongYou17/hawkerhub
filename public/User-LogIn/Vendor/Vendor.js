function goHome() {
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

document.querySelector(".Forgot-User-button").addEventListener("click", ResetUser)
document.querySelector(".Forgot-Pass-button").addEventListener("click", ResetPass)
document.querySelector(".Account-Create-button").addEventListener("click", CreateAccount)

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