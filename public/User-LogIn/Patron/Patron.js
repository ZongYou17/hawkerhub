function goHome() {
    window.location.href = '../../Main-Page/MainPage.html';
}
function showVendorLogin() {
    window.location.href = '../Vendor/Vendor-LogIn.html';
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

const Loginform = document.getElementById("loginForm");
// Same-origin: the Patrons/login route now lives on this app's own server
// (app.js, port 3000), not the separate authServer.js on port 4000.
const apiBaseUrl = "";

document.addEventListener('DOMContentLoaded', async function() {
    const LogInDetails = localStorage.getItem("Remember?");
    console.log(LogInDetails);
    if (LogInDetails) {
        try {
            const response = await fetch(`${apiBaseUrl}/Patrons/login`, {
                method : "POST",
                headers : {
                    "Content-Type" : "application/json",
                },
                body : LogInDetails,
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
            

            const { accessToken } = await response.json();
            console.log("accesstoken : ", accessToken);

            // cookies or tokens go here
            localStorage.setItem("accessToken", accessToken);

            window.location.href = "../../Main-Page/MainPage.html";

        } catch (error) {
            console.log(error);
            console.error("Error Logging Patron In:", error);
            alert(`Failed to Log-In Patron: ${error.message}`);
        }
    }
});

Loginform.addEventListener("submit", async (event) => {
    event.preventDefault();

    let Errormessage;

    const Email = document.getElementById("userEmail");
    const password = document.getElementById("password");
    const LogInDetails = {
        PatronEmail : Email.value.trim(),
        PatronPassword : password.value
    };
    console.log(LogInDetails);

    try {
        const response = await fetch(`${apiBaseUrl}/Patrons/login`, {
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

        if (response.status === 200 || response.status === 205) {
            const { accessToken } = responseBody;
            localStorage.setItem("accessToken", accessToken);

            const choice = confirm("Would you like the site to remember your details?");
            if (choice) {
                localStorage.setItem("Remember?", JSON.stringify(LogInDetails));
            }

            alert(`Logged In Successfully!`);
            window.location.href = "../../Main-Page/MainPage.html";
        } else if (response.status === 404) {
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
    } catch (error) {
        console.log(error);
        console.error("Error Logging Patron In:", error);
        alert(`Failed to Log-In Patron: ${error.message}`);
    }
});

function guestContinue() {
    alert("✅ Continuing as Guest!");
    localStorage.setItem("Role", "Guest");
    window.location.href = "../../Main-Page/MainPage.html";
}

const guestBtn = document.querySelector(".Guest-Continue-button");
guestBtn.addEventListener("click", guestContinue);
