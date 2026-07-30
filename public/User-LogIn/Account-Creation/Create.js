function changecontentflex() {
    const content = document.getElementById("content")
    content.classList.add("changeflex");
}

function goHome() {
    window.location.href = '../../Main-Page/MainPage.html';
}
function showPatronLogin() {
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

function goBack() {
    window.location.href = '../Patron/Patron-LogIn.html';
}

window.addEventListener("DOMContentLoaded", () => {
    changecontentflex();
    document.querySelector(".LogIn-background").classList.replace("LogIn-background","change-background");
});

const monthSelect = document.getElementById("month");
const yearSelect = document.getElementById("year");
const daySelect = document.getElementById("day");

const currentYear = new Date().getFullYear();
const startYear = currentYear - 100;

for (let y = currentYear; y >= startYear; y--) {
    yearSelect.add(new Option(y, y));
}

function getDaysInMonth(month, year) {
    return new Date(year, month, 0).getDate();
}

function updateDays() {
    const month = monthSelect.value;
    const year = yearSelect.value;

    if (!month || !year) return;

    const days = getDaysInMonth(month, year);

    daySelect.replaceChildren(new Option("Day", ""));

    for (let d = 1; d <= days; d++) {
        daySelect.add(new Option(d, d));
    }
}

monthSelect.addEventListener("change", updateDays);
yearSelect.addEventListener("change", updateDays);

const panel2 = document.getElementById("panel2");
const panel = document.getElementById("panel");

const Back2 = document.getElementById("GoBack2");
const Back2Text = document.getElementById("GoBack2Text");

function goNext() {
    if (daySelect.value == "Day") {
        alert("Please fill in every detail before continuing");
    } else {
        Back2.style.backgroundColor = "Black";
        Back2Text.style.color = "White";
        panel.classList.add("hidden");
        panel2.classList.remove("hidden");
    }
}
function goBack2() {
    panel2.classList.add("hidden");
    panel.classList.remove("hidden");
}

const form = document.getElementById("Form");
const msg = document.getElementById("msg");

const apiBaseUrl = "http://localhost:3000";

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "Creating account...";

    const userName = document.getElementById("UserName").value;
    const email = document.getElementById("Email").value;
    const password = document.getElementById("Pass").value;
    const birthDate = `${yearSelect.value}-${monthSelect.value}-${daySelect.value}`

    const CreateDetails = {
        "PatronName" : userName,
        "DOB" : birthDate,
        "PatronEmail" : email,
        "PatronPassword" : password
    }

    try {
        const response = await fetch(`${apiBaseUrl}/patrons`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify(CreateDetails),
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
        

        const account = await response.json();
        console.log("account : ", account);
        alert(`Account Created Successfully!`);
        msg.textContent = `Account Created Successfully!`;

        window.location.href = "../Patron/Patron-LogIn.html"; 
    } catch (err) {
        console.log(err);
        msg.textContent = `❌ ${err.message}`;
    }
});
