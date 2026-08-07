function goHome() {
    sessionStorage.removeItem("role");
    window.location.href = '../../Main-Page/MainPage.html';
}
// Login button functionality
function showLogin() {
    sessionStorage.removeItem("role");
    window.location.href ='../Patron/Patron-LogIn.html'
}
// Vendor login button functionality
function showVendorLogin() {
    sessionStorage.removeItem("role");
    window.location.href = '../Vendor/Vendor-LogIn.html';
}
function goBack() {
    sessionStorage.removeItem("role");
    window.location.href = '../Patron/Patron-LogIn.html'
}

const panel3 = document.getElementById("panel3");
const panel2 = document.getElementById("panel2");
const panel = document.getElementById("panel");

const Back2 = document.getElementById("GoBack2");
const Back2Text = document.getElementById("GoBack2Text");

const passInput = document.getElementById("Pass");
const confirmInput = document.getElementById("Confirm");
const CredInput = document.getElementById("Cred");
const signUp = document.getElementById("Sign-Up");

const role = sessionStorage.getItem("role");

let code;
let user;

function showConfirm() {
    if (passInput.value) {
        confirmInput.classList.remove("hidden");
    }
};

function enableSubmit() {
    if (passInput.value === confirmInput.value) {
        console.log("equal")
        signUp.removeAttribute("disabled");
    } else {
        console.log("unequal")
        console.log(passInput.value)
        console.log(confirmInput.value)
        signUp.setAttribute("disabled", "disabled");
    }
};

async function goNext() {
    if (!CredInput.value) {
        alert("Please fill in every detail before continuing");
    } else {
        Back2.style.backgroundColor = "Black";
        Back2Text.style.color = "White";
        user = await findUser(CredInput.value.trim());
        if (user != null) {
            code = await sendEmailVerify(user);
            panel.classList.add("hidden");
            panel2.classList.remove("hidden");
        }
    }
}

function goBack2() {
    panel2.classList.add("hidden");
    panel.classList.remove("hidden");
}

const CodeInput = document.getElementById("Code");
async function goNext2() {
    const Code = CodeInput.value;
    let success = await VerifyEmail(Code, code)
    if (success) {
        panel2.classList.add("hidden");
        panel3.classList.remove("hidden");
    } else {
        alert("Code is incorrect");
    }
}

function goBack3() {
    panel3.classList.add("hidden");
    panel2.classList.remove("hidden");
}

async function findUser(cred) {
    if (role === "Patron") {
        const response = await fetch(`http://localhost:3000/Patrons/search?searchTerm=${cred}`);

        if (!response.ok) {
            const responseBody = response.headers
                .get("content-type")
                ?.includes("application/json")
                ? await response.json()
                : { message : response.statusText };
            if (response.status === 404) {
                alert("User Not Found!");
                console.log(responseBody.message);
            } else if (response.status === 500) {
                alert("Internal Server Error");
                console.log(responseBody.message);
            } else {
                throw new Error(
                    `API Error! status: ${response.status}, message : ${responseBody.message}`
                );
            }
        } else {
            return await response.json();
        }
    } else if (role === "Vendor") {
        const response = await fetch(`http://localhost:3000/Vendors/search?searchTerm=${cred}`);

        if (!response.ok) {
            const responseBody = response.headers
                .get("content-type")
                ?.includes("application/json")
                ? await response.json()
                : { message : response.statusText };
            if (response.status === 404) {
                alert("User Not Found!");
                console.log(responseBody.message);
            } else if (response.status === 500) {
                alert("Internal Server Error");
                console.log(responseBody.message);
            } else {
                throw new Error(
                    `API Error! status: ${response.status}, message : ${responseBody.message}`
                );
            }
        } else {
            return await response.json();
        }
    }
}

async function sendEmailVerify(user) {
    const text = document.getElementById("flavourText");
    if (role === "Patron") {
        const email = user.PatronEmail
        const name = user.PatronName
        text.textContent = `Check Your Email: ${email}`

        const userDetails = {
            customerEmail : email,
            customerName : name
        }

        const response = await fetch(`http://localhost:4000/Email/Verify`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body: JSON.stringify(userDetails),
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
        } else {
            return await response.json();
        }
    } else if (role === "Vendor") {
        const email = user.VendorEmail
        const name = user.VendorName
        text.textContent = `Check Your Email: ${email}`

        const userDetails = {
            customerEmail : email,
            customerName : name
        }

        const response = await fetch(`http://localhost:4000/Email/Verify`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body: JSON.stringify(userDetails),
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
        } else {
            return await response.json();
        }
    }
}

async function VerifyEmail(code, hashedCode) {
    const reqbody = {
        code : code,
        hashedCode : hashedCode.code
    }

    const response = await fetch("http://localhost:4000/Email/Code", {
        method : "POST",
        headers : {
            "Content-Type" : "application/json",
        },
        body : JSON.stringify(reqbody)
    });

    if (response.status === 403) {
        console.log(response.status)
        return false;
    } else if (response.status === 200) {
        console.log(response.status)
        return true;
    } else {
        return false;
    }
}

const form = document.getElementById("Form");
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const Password = passInput.value;

    if (role === "Patron") {
        console.log(user)
        const userId = user.PatronID;

        const updateDetails = {
            PatronName : user.PatronName,
            PatronEmail : user.PatronEmail,
            PatronPassword : Password
        }

        try {
            const response = await fetch(`http://localhost:3000/Patrons/forgetPass/${userId}`, {
                method : "PUT",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(updateDetails)
            });

            const responseBody = response.headers
            .get("content-type")
            ?.includes("application/json")
            ? await response.json()
            : {message : response.statusText};
            if (response.status = 200) {
                alert("Password Reset Successfully!");
                console.log("Updated Patron:", responseBody);

                window.location.href = `../Patron/Patron-LogIn.html`;
            } else if (response.status = 404) {
                console.error("Validation Error:", responseBody);
                alert(`Validation Error: ${responseBody.message}`);   
            } else if (response.status = 500) {
                console.error("Internal Server Error: ", responseBody);
                alert("Internal Server Error: ", responseBody.message);
            } else {
                throw new Error(
                    `API error! status: ${response.status}, message: ${responseBody.message}`
                );
            }
        } catch (error) {
            console.log(error);
            alert("Error Updating Password: ", error);
        }
    } else if (role === "Vendor") {
        const userId = user.VendorID;

        const updateDetails = {
            VendorName : user.VendorName,
            VendorEmail : user.VendorEmail,
            VendorPassword : Password
        }

        try {
            const response = await fetch(`http://localhost:3000/Vendors/forgetPass/${userId}`, {
                method : "PUT",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(updateDetails)
            });

            const responseBody = response.headers
            .get("content-type")
            ?.includes("application/json")
            ? await response.json()
            : {message : response.statusText};
            if (response.status = 200) {
                alert("Password Reset Successfully!");
                console.log("Updated Vendor:", responseBody);

                window.location.href = `../Vendor/Vendor-LogIn.html`;
            } else if (response.status = 404) {
                console.error("Validation Error:", responseBody);
                alert(`Validation Error: ${responseBody.message}`);   
            } else if (response.status = 500) {
                console.error("Internal Server Error: ", responseBody);
                alert("Internal Server Error: ", responseBody.message);
            } else {
                throw new Error(
                    `API error! status: ${response.status}, message: ${responseBody.message}`
                );
            }
        } catch (error) {
            console.log(error);
            alert("Error Updating Password: ", error);
        }
    } else {
        console.log("no role somehow");
        alert("u dont got a role..... did u delete it...")
        window.location.href = `../Patron/Patron-LogIn.html`;
    }
});