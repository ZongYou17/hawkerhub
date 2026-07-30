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

<<<<<<< HEAD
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
=======
const Loginform = document.getElementById("loginForm");
const apiBaseUrl = "http://localhost:4000";

document.addEventListener('DOMContentLoaded', async function() {
    const LogInDetails = localStorage.getItem("Remember?");
    console.log(LogInDetails);
    if (LogInDetails) {
        try {
            const response = await fetch(`${apiBaseUrl}/patrons/Login`, {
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
            

            const accessToken = await response.json();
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
        VendorEmail : Email.value.trim(),
        VendorPassword : password.value
    };

    try {
        const response = await fetch(`${apiBaseUrl}/vendors/login`, {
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
        

        const { accessToken } = await response.json();
        console.log("accessToken : ", accessToken);
        alert(`Logged In Successfully!`);
        const choice = confirm("Would you like to site to remember your details?");
        if (choice) {
            const rmbDetails = {
                PatronEmail : Email.value.trim(),
                PatronPassword : password.value
            };
            console.log(rmbDetails)
            localStorage.setItem("Remember?", JSON.stringify(rmbDetails));
        }
        localStorage.setItem("accessToken", accessToken);
        window.location.href = "../../Main-Page/MainPage.html"; 

    } catch (error) {
        console.log(error);
        console.error("Error Logging Vendor In:", error);
        alert(`Failed to Log-In Vendor: ${error.message}`);
    }
});
>>>>>>> main
