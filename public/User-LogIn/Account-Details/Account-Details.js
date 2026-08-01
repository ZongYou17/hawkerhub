const content = document.querySelector(".content");


let role;
document.addEventListener("DOMContentLoaded", async function() {
    const token = LocalStorage.getItem("accessToken");
    if (!token) {
        Alert("Unauthorised, please Log In");
        window.location.href = `../Patron/Patron-LogIn.html`;
    };
    role = await checkRole(token);
}); 

form.addEventListener("submit", async (event) => {
    event.preventdefault() 

    if (!editUser.value) {
        const finalUser = User;
    } else {
        const finalUser = editUser.value;
    };
    if (!editNo.value) {
        const finalNo = Number;
    } else {
        const finalNo = editNo.value;
    };
    if (!editDOB.value) {
        const finalDOB = DOB;
    } else {
        const finalDOB = editDOB.value;
    };
    if (!editEmail.value) {
        const finalEmail = Email;
    } else {
        const finalEmail = editEmail.value;
    };
    if (!editPass.value) {
        const finalPass = Pass;
    } else {
        const finalPass = editPass.value;
    }; 

    if (role === "Patron") {
        const UpdateDetails = {
            PatronName : finalName,
            PatronContactNo : finalNo,
            DOB : finalDOB,
            PatronEmail : finalEmail,
            PatronPassword : finalPassword,
        }; 

        await updatePatronDetails(UpdateDetails)
    } else if (role === "Vendor") {
        const UpdateDetails = {
            VendorName : finalName,
            VendorContactNo : finalNo,
            DOB : finalDOB,
            VendorEmail : finalEmail,
            VendorPassword : finalPassword, 
        };
        await updateVendorDetails(UpdateDetails)
    } else if (role === "Guest") {
        alert("Account Settings are only for registered Users!");
        window.location.href = `../Patron/Patron-Login`;
    } else {
    window.location.href = `../Patron/Patron-Login`;
    } 
});
