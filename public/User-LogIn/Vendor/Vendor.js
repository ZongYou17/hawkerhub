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
function guestContinue() {
    alert("✅ Continuing as Guest!");
    localStorage.setItem("Role", "Guest");
    window.location.href = "../../Main-Page/MainPage.html";
}

document.querySelector(".Forgot-User-button").addEventListener("click", ResetUser)
document.querySelector(".Forgot-Pass-button").addEventListener("click", ResetPass)
document.querySelector(".Account-Create-button").addEventListener("click", CreateAccount)

const form = document.getElementById("loginForm");
// Same-origin: Vendors/login lives on this app's own server (app.js, port 3000).
const apiBaseUrl = "";

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const Email = document.getElementById("userEmail");
    const password = document.getElementById("password");
    const LogInDetails = {
        VendorEmail : Email.value.trim(),
        VendorPassword : password.value
    };

    try {
        const response = await fetch(`${apiBaseUrl}/Vendors/login`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify(LogInDetails),
        });

        const responseBody = response.headers
            .get("content-type")
            ?.includes("application/json")
            ? await response.json()
            : { message : response.statusText };

        if (response.status !== 200) {
            if (response.status === 404) {
                alert(`Validation Error: ${responseBody.message}`);
                return;
            } else if (response.status === 500) {
                alert(`Internal Server Error!`);
                return;
            } else {
                throw new Error(
                    `API Error! status: ${response.status}, message: ${responseBody.message}`
                );
            }
        }

        const accessToken = responseBody;
        localStorage.setItem("vendorAccessToken", accessToken);

        const choice = confirm("Would you like the site to remember your details?");
        if (choice) {
            localStorage.setItem("VendorRemember?", JSON.stringify(LogInDetails));
        }

        alert("✅ Logged in successfully!");
        window.location.href = "../../Main-Page/MainPage.html";

    } catch (err) {
        console.error("Error Logging Vendor In:", err);
        alert("❌ " + err.message);
    }
});
