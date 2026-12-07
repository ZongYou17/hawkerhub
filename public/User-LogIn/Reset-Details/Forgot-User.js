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

document.getElementById("Form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const role = sessionStorage.getItem("role");

    const userName = document.getElementById("UserName").value;
    const password = document.getElementById("Password").value;

    try {
        if (role === "Patron") {
            const response = await fetch(`http://localhost:3000/Patrons/search?searchTerm=${userName}`);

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
                const user = await response.json();
                const Email = user.PatronEmail

                const LogInDetails = {
                    PatronEmail : Email.trim(),
                    PatronPassword : password
                };

                console.log(LogInDetails);
                const loginresponse = await fetch(`http://localhost:4000/Patrons/login`, {
                    method : "POST",
                    headers : {
                        "Content-Type" : "application/json",
                    },
                    body : JSON.stringify(LogInDetails),
                    credentials : "include",
                });

                if (!loginresponse.ok) {
                    const loginresponseBody = loginresponse.headers
                        .get("content-type")
                        ?.includes("application/json")
                        ? await loginresponse.json()
                        : { message : loginresponse.statusText };

                    if (loginresponse.status === 404) {
                        console.log(loginresponseBody.message);
                        alert(`Validation Error: ${loginresponseBody.message}`);
                    } else if (loginresponse.status === 500) {
                        console.log(loginresponseBody.message);
                        alert(`Internal Server Error!`)
                    } else {
                        throw new Error(
                            `API Error! status: ${loginresponse.status}, message : ${loginresponseBody.message}`
                        );
                    }
                } else {
                    const accessToken = await loginresponse.json();
                    alert(`Logged In Successfully!`);
                    alert(`Your Email is: ${Email}`);
                    const choice = confirm("Would you like the site to remember your details?");
                    if (choice) {
                        const rmbDetails = {
                            PatronEmail : Email.trim(),
                            PatronPassword : password
                        };
                        localStorage.setItem("Remember?", JSON.stringify(rmbDetails));
                    }
                    // cookies or tokens go here
                    localStorage.setItem("accessToken", accessToken);
                    
                    sessionStorage.removeItem("role");
                    window.location.href = "/Main-Page/MainPage.html"; 
                }
            }
        } else if (role === "Vendor") {
            const response = await fetch(`http://localhost:3000/Vendors/search?searchTerm=${userName}`);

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
                const user = await response.json();
                const Email = user.VendorEmail

                const LogInDetails = {
                    VendorEmail : Email.trim(),
                    VendorPassword : password
                };

                console.log(LogInDetails);
                const loginresponse = await fetch(`http://localhost:4000/Vendors/login`, {
                    method : "POST",
                    headers : {
                        "Content-Type" : "application/json",
                    },
                    body : JSON.stringify(LogInDetails),
                    credentials : "include",
                });

                if (!loginresponse.ok) {
                    const loginresponseBody = loginresponse.headers
                        .get("content-type")
                        ?.includes("application/json")
                        ? await loginresponse.json()
                        : { message : loginresponse.statusText };

                    if (loginresponse.status === 404) {
                        console.log(loginresponseBody.message);
                        alert(`Validation Error: ${loginresponseBody.message}`);
                    } else if (loginresponse.status === 500) {
                        console.log(loginresponseBody.message);
                        alert(`Internal Server Error!`)
                    } else {
                        throw new Error(
                            `API Error! status: ${loginresponse.status}, message : ${loginresponseBody.message}`
                        );
                    }
                } else {
                    const accessToken = await loginresponse.json();
                    alert(`Logged In Successfully!`);
                    alert(`Your Email is: ${Email}`);
                    const choice = confirm("Would you like the site to remember your details?");
                    if (choice) {
                        const rmbDetails = {
                            VendorEmail : Email.trim(),
                            VendorPassword : password
                        };
                        localStorage.setItem("Remember?", JSON.stringify(rmbDetails));
                    }
                    // cookies or tokens go here
                    localStorage.setItem("accessToken", accessToken);
                    
                    sessionStorage.removeItem("role");
                    window.location.href = "/Main-Page/MainPage.html"; 
                }
            }
        }
    } catch (err) {
        alert("❌ " + (err.message || "Failed to verify. Please try again."));
    }
});

