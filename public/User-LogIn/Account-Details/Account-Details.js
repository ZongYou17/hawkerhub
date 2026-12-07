const content = document.querySelector(".content");
const User = document.getElementById("User");
const Email = document.getElementById("Email");
const Contact = document.getElementById("Number");
const DoB = document.getElementById("DOB");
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
        if (!userDetails.PatronContactNo) {
            Contact.textContent = "Not Added";
        } else {
            Contact.textContent = `${userDetails.PatronContactNo}`;
        }
        if (!userDetails.DOB) {
            DOB.textContent = "Not Added";
        } else {
            DOB.textContent = `${userDetails.DOB.replace("T00:00:00.000Z","")}`;
        }
    } else if (role === "Vendor") {
        const userDetails = await fetchVendorDetails(ID);

        User.textContent = `${userDetails.VendorName}`;
        Email.textContent = `${userDetails.VendorEmail}`;
        if (!userDetails.VendorContactNo) {
            Contact.textContent = "Not Added";
        } else {
            Contact.textContent = `${userDetails.VendorContactNo}`;
        }
        if (!userDetails.DOB) {
            DOB.textContent = "Not Added";
        } else {
            DOB.textContent = `${userDetails.DOB.replace("T00:00:00.000Z","")}`;
        }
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
    if (!editNo.value && Contact.textContent != "Not Added") {
        finalNo = Contact.textContent;
    } else if (!editNo.value && Contact.textContent == "Not Added") {
        finalNo = null;
    } else {
        finalNo = editNo.value;
    };
    if (!editDOB.value && DoB.textContent != "Not Added") {
        finalDOB = DoB.textContent;
    } else if (!editDOB.value && DoB.textContent == "Not Added") {
        finalDOB = null;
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
        UpdateDetails = {
            PatronName : finalName,
            PatronContactNo : finalNo,
            PatronEmail : finalEmail,
        }
        if (finalDOB) {
            UpdateDetails['DOB'] = finalDOB;
        } 
        if (finalPassword) {
            UpdateDetails['PatronPassword'] = finalPassword;
        }

        await updatePatronDetails(token, ID, UpdateDetails)
        window.location.reload();
    } else if (role === "Vendor") {
        let UpdateDetails;
        UpdateDetails = {
            VendorName : finalName,
            VendorContactNo : finalNo,
            VendorEmail : finalEmail,
        }
        if (finalDOB) {
            UpdateDetails['DOB'] = finalDOB;
        } 
        if (finalPassword) {
            UpdateDetails['VendorPassword'] = finalPassword;
        }
        
        await updateVendorDetails(token, ID, UpdateDetails)
        window.location.reload()
    } else if (role === "Guest") {
        alert("Account Settings are only for registered Users!");
        window.location.href = `../Patron/Patron-Login`;
    } else {
    window.location.href = `../Patron/Patron-Login`;
    } 
});

(function () {
    const dropZone = document.getElementById("dropZone");
    const fileInput = document.getElementById("fileInput");
    const previewImg = document.getElementById("previewImg");
    const placeholderIcon = document.getElementById("placeholderIcon");
    const spinner = document.getElementById("spinner");
    const dropText = document.getElementById("dropText");
    const errorMsg = document.getElementById("errorMsg");

    const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB

    let dragCounter = 0; // avoids flicker from dragleave firing on child elements

    function showError(msg) {
      errorMsg.textContent = msg;
      errorMsg.hidden = false;
    }

    function clearError() {
      errorMsg.hidden = true;
      errorMsg.textContent = "";
    }

    function validateFile(file) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        return "Please upload a JPG, PNG, or WEBP image.";
      }
      if (file.size > MAX_SIZE) {
        return "Image must be smaller than 5MB.";
      }
      return null;
    }

    function setUploadingState(isUploading) {
      previewImg.classList.toggle("uploading", isUploading);
      spinner.hidden = !isUploading;
    }

    async function handleFile(file) {
      const validationError = validateFile(file);
      if (validationError) {
        showError(validationError);
        return;
      }
      clearError();

      // Show local preview immediately
      const localUrl = URL.createObjectURL(file);
      previewImg.src = localUrl;
      previewImg.hidden = false;
      placeholderIcon.hidden = true;

      setUploadingState(true);

      try {
        const formData = new FormData();
        formData.append("avatar", file);

        // Replace with your actual endpoint
        const res = await fetch("/api/users/me/avatar", {
          method: "PU",
          body: formData,
        });

        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();

        previewImg.src = data.avatarUrl;
        // Optional: notify the rest of your app
        document.dispatchEvent(
          new CustomEvent("avatar:uploaded", { detail: { avatarUrl: data.avatarUrl } })
        );
      } catch (err) {
        showError("Upload failed. Please try again.");
      } finally {
        setUploadingState(false);
        URL.revokeObjectURL(localUrl);
      }
    }

    // Click to browse
    dropZone.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) handleFile(file);
      e.target.value = ""; // allow re-selecting the same file
    });

    // Drag and drop
    dropZone.addEventListener("dragenter", (e) => {
      e.preventDefault();
      dragCounter++;
      dropZone.classList.add("dragging");
      dropText.textContent = "Drop image here";
    });

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault(); // required, or browser navigates to the file
    });

    dropZone.addEventListener("dragleave", (e) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        dropZone.classList.remove("dragging");
        dropText.textContent = "Drag & drop or click to upload";
      }
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dragCounter = 0;
      dropZone.classList.remove("dragging");
      dropText.textContent = "Drag & drop or click to upload";

      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    });
  })();