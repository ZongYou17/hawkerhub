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
const apiBaseUrl = "http://localhost:4000";

Loginform.addEventListener("submit", async (event) => {
    event.preventDefault();

    let Errormessage;

    const Email = document.getElementById("userEmail");
    const password = document.getElementById("password");
    const LogInDetails = {
        PatronEmail : Email.value.trim(),
        PatronPassword : password.value
    };

    try {
        const response = await fetch(`${apiBaseUrl}/patrons/Login`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify(LogInDetails),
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
        

        const accessToken = await response.json();
        console.log("accesstoken : ", accessToken);
        alert(`Logged In Successfully!`);

        // cookies or tokens go here
        localStorage.setItem("accessToken", accessToken);
        
        window.location.href = "../../Main-Page/MainPage.html"; 

    } catch (error) {
        console.log(error);
        console.error("Error Logging Patron In:", error);
        alert(`Failed to Log-In Patron: ${error.message}`);
    }
});

async function guestContinue() {
    try {
        await signInAnonymously(auth);
        alert("✅ Continuing as Guest!");
        window.location.href = "/Main-Page/MainPage.html";
    } catch (err) {
        alert("❌ " + err.message);
    }
} 
