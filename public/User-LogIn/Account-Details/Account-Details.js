const content = document.querySelector(".content");
const User = document.getElementById("User");
const Email = document.getElementById("Email");
const Contact = document.getElementById("Number");
const DOB = document.getElementById("DOB");
const Pass = document.getElementById("Pass")

const editUser = document.getElementById("editUser");
const editPass = document.getElementById("editPass");
const editEmail = document.getElementById("editEmail");
const editNo = document.getElementById("editNo");
const editDOB = document.getElementById("editDOB");

let pressedUser = false;
function showEdituser() {
    if (pressedUser) {
        editUser.classList.add("hidden");
        pressedUser = false;
    } else {
        editUser.classList.remove("hidden");
        pressedUser = true;
    }
};

let pressedEmail = false;
function showEditemail() {
    if (pressedEmail) {
        editEmail.classList.add("hidden");
        pressedEmail = false;
    } else {
        editEmail.classList.remove("hidden");
        pressedEmail = true;
    }
};

let pressedNo = false;
function showEditno() {
    if (pressedNo) {
        editNo.classList.add("hidden");
        pressedNo = false;
    } else {
        editNo.classList.remove("hidden");
        pressedNo = true;
    }
};

let pressedDOB = false;
function showEditDOB() {
    if (pressedDOB) {
        editDOB.classList.add("hidden");
        pressedDOB = false;
    } else {
        editDOB.classList.remove("hidden");
        pressedDOB = true;
    }
};

let pressedPass = false;
function showEditPass() {
    if (pressedPass) {
        editPass.classList.add("hidden");
        pressedPass = false;
    } else {
        editPass.classList.remove("hidden");
        pressedPass = true;
    }
};

const submit = document.getElementById("SubmitBtn");
function showSubmit() {
    submit.classList.remove("hidden");
};

const apiBaseUrl = "http://localhost:3000";

async function fetchPatronDetails(ID) {
    try {
        const detailRequest = await fetch(`http://localhost:3000/Patrons/${ID}`);
        if (!detailRequest.ok) {
            const errorBody = detailRequest.headers
                .get("content-type")
                ?.includes("application/json")
                ? await detailRequest.json()
                : { message: detailRequest.statusText };
            throw new Error(
                `HTTP error! status: ${detailRequest.status}, message: ${errorBody.message}`
            );
        } else {
            return await detailRequest.json()
        }
    } catch (error) {
        console.log(error);
    }
};

async function fetchVendorDetails(ID) {
    try {
        const detailRequest = await fetch(`http://localhost:3000/Vendors/${ID}`);
        if (!detailRequest.ok) {
            const errorBody = detailRequest.headers
                .get("content-type")
                ?.includes("application/json")
                ? await detailRequest.json()
                : { message: detailRequest.statusText };
            throw new Error(
                `HTTP error! status: ${detailRequest.status}, message: ${errorBody.message}`
            );
        } else {
            return await detailRequest.json()
        }
    } catch (error) {
        console.log(error);
    }
};

async function updatePatronDetails(token, PatronId, updateDetails) {
    console.log("updating patron")
    console.log(PatronId);
    console.log(updateDetails);
    try {
        const response = await fetch(`${apiBaseUrl}/Patrons/${PatronId}`, {
            method : "PUT",
            headers : {
                "Authorization" : "Bearer " + token,
                "Content-Type" : "application/json"
            },
            body : JSON.stringify(updateDetails),
        });

        const responseBody = response.headers
        .get("content-type")
        ?.includes("application/json")
        ? await response.json()
        : {message : response.statusText};
        if (response.status = 203) {
            alert("Details Updated Successfully!");
            form.reset();
            console.log("Updated Patron:", responseBody);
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
        console.error("Error updating details:", error);
        alert(`Failed to update details: ${error.message}`);
    }
};

async function updateVendorDetails(token, VendorId, updateDetails) {
    console.log("updating vendor")
    console.log(VendorId);
    console.log(updateDetails);
    try {
        const response = await fetch(`${apiBaseUrl}/Vendors/${VendorId}`, {
            method : "PUT",
            headers : {
                "Authorization" : "Bearer " + token,
                "Content-Type" : "application/json"
            },
            body : JSON.stringify(updateDetails),
        });

        const responseBody = response.headers
        .get("content-type")
        ?.includes("application/json")
        ? await response.json()
        : {message : response.statusText};
        if (response.status = 203) {
            alert("Details Updated Successfully!");
            form.reset();
            console.log("Updated Vendor:", responseBody);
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
        console.error("Error updating details:", error);
        alert(`Failed to update details: ${error.message}`);
    }
};

document.addEventListener("DOMContentLoaded", async function() {
    const token = localStorage.getItem("accessToken");
    if (!token) {
        Alert("Unauthorised, please Log In");
        window.location.href = `../Patron/Patron-LogIn.html`;
    };

    const user = await getTokenUser(token);
    const ID = user.userID;
    const role = user.role;

    if (role === "Patron") {
        const userDetails = await fetchPatronDetails(ID);

        User.textContent = `${userDetails.PatronName}`;
        Email.textContent = `${userDetails.PatronEmail}`;
        Contact.textContent = `${userDetails.PatronContactNo}`;
        DOB.textContent = `${userDetails.DOB}`;
    } else if (role === "Vendor") {
        const userDetails = await fetchVendorDetails(ID);

        User.textContent = `${userDetails.VendorName}`;
        Email.textContent = `${userDetails.VendorEmail}`;
        Contact.textContent = `${userDetails.VendorContactNo}`;
        DOB.textContent = `${userDetails.DOB}`;
    }
}); 

const form = document.getElementById("profileForm");
form.addEventListener("submit", async (event) => {
    event.preventDefault() 

    let finalName;
    let finalNo;
    let finalDOB;
    let finalEmail;
    let finalPassword;

    if (!editUser.value) {
        finalName = User.textContent;
    } else {
        finalName = editUser.value;
    };
    if (!editNo.value) {
        finalNo = Contact.textContent;
    } else {
        finalNo = editNo.value;
    };
    if (!editDOB.value) {
        finalDOB = DOB.textContent;
    } else {
        finalDOB = editDOB.value;
    };
    if (!editEmail.value) {
        finalEmail = Email.textContent;
    } else {
        finalEmail = editEmail.value;
    };
    if (!editPass.value) {
        finalPassword = null;
    } else {
        finalPassword = editPass.value;
    }; 

    const token = localStorage.getItem("accessToken")
    const user = await getTokenUser(token);
    const ID = user.userID;
    const role = user.role;

    if (role === "Patron") {
        let UpdateDetails;
        if (DOB == "null") {
            UpdateDetails = {
                PatronName : finalName,
                PatronContactNo : finalNo,
                PatronEmail : finalEmail,
                PatronPassword : finalPassword,
            }; 
        } else {
            UpdateDetails = {
                PatronName : finalName,
                PatronContactNo : finalNo,
                DOB : finalDOB,
                PatronEmail : finalEmail,
                PatronPassword : finalPassword,
            }; 
        }

        await updatePatronDetails(token, ID, UpdateDetails)
    } else if (role === "Vendor") {
        let UpdateDetails;
        if (!DOB) {
            UpdateDetails = {
                VendorName : finalName,
                VendorContactNo : finalNo,
                VendorEmail : finalEmail,
                VendorPassword : finalPassword, 
            };
        } else {
            UpdateDetails = {
                VendorName : finalName,
                VendorContactNo : finalNo,
                DOB : finalDOB,
                VendorEmail : finalEmail,
                VendorPassword : finalPassword, 
            };
        }
        
        await updateVendorDetails(token, ID, UpdateDetails)
    } else if (role === "Guest") {
        alert("Account Settings are only for registered Users!");
        window.location.href = `../Patron/Patron-Login`;
    } else {
    window.location.href = `../Patron/Patron-Login`;
    } 
});
