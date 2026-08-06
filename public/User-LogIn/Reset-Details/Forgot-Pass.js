function goHome() {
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
function goBack() {
    window.location.href = '../Patron/Patron-LogIn.html'
}

const panel3 = document.getElementById("panel3");
const panel2 = document.getElementById("panel2");
const panel = document.getElementById("panel");

const Back2 = document.getElementById("GoBack2");
const Back2Text = document.getElementById("GoBack2Text");

const CredInput = document.getElementById("Cred");
const role = sessionStorage.getItem("role");

let code;
async function goNext() {
    if (!CredInput.value) {
        alert("Please fill in every detail before continuing");
    } else {
        Back2.style.backgroundColor = "Black";
        Back2Text.style.color = "White";
        const user = await findUser(CredInput.value.trim());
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
    if (await VerifyEmail(Code, code)) {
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
            headers = {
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
            headers = {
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
        hashedCode : hashedCode
    }

    const response = await fetch("http://localhost:4000/Email/Code", {
        method : "POST",
        headers : {
            "Content-Type" : "application/json",
        },
        body : JSON.stringify(reqbody)
    });

    if (response.status === 200) {
        return true
    } else {
        return false
    }
}

const form = document.getElementById("Form");
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const passInput = document.getElementById("Pass")
    const Password = passInput.value;
});