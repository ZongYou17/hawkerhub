document.addEventListener('DOMContentLoaded', init);

function goBack() {
    window.location.href = '../Main-Page/MainPage.html';
}

let allStalls = [];
let selectedRating = 0;

const hawkerSelect = document.getElementById('hawkerSelect');
const stallSelect = document.getElementById('stallSelect');
const menuItemSelect = document.getElementById('menuItemSelect');
const starRating = document.getElementById('starRating');
const ratingInput = document.getElementById('ratingInput');
const feedbackForm = document.getElementById('feedbackForm');
const formMessage = document.getElementById('formMessage');
const feedbackList = document.getElementById('feedbackList');
const ratingSummary = document.getElementById('ratingSummary');

async function init() {
    await loadHawkerCentres();
    setupStarRating();

    hawkerSelect.addEventListener('change', onHawkerChange);
    stallSelect.addEventListener('change', onStallChange);
    menuItemSelect.addEventListener('change', onMenuItemChange);
    feedbackForm.addEventListener('submit', onSubmit);
}

async function loadHawkerCentres() {
    const res = await fetch('/stalls');
    allStalls = await res.json();

    const hawkerCentres = [...new Set(allStalls.map(s => s.Location))];
    hawkerSelect.innerHTML = '<option value="">Select a hawker centre</option>' +
        hawkerCentres.map(h => `<option value="${h}">${h}</option>`).join('');
}

function onHawkerChange() {
    const location = hawkerSelect.value;
    stallSelect.innerHTML = '';
    menuItemSelect.innerHTML = '';
    resetFeedbackList();

    if (!location) {
        stallSelect.disabled = true;
        menuItemSelect.disabled = true;
        return;
    }

    const stalls = allStalls.filter(s => s.Location === location);
    stallSelect.innerHTML = '<option value="">Select a stall</option>' +
        stalls.map(s => `<option value="${s.StallID}">${s.StallName}</option>`).join('');
    stallSelect.disabled = false;
    menuItemSelect.disabled = true;
}

async function onStallChange() {
    const stallId = stallSelect.value;
    menuItemSelect.innerHTML = '';
    resetFeedbackList();

    if (!stallId) {
        menuItemSelect.disabled = true;
        return;
    }

    const res = await fetch(`/stalls/${stallId}/menu-items`);
    const json = await res.json();
    const items = json.data || [];

    menuItemSelect.innerHTML = '<option value="">Select a dish</option>' +
        items.map(i => `<option value="${i.MenuItemID}">${i.ItemName}</option>`).join('');
    menuItemSelect.disabled = false;
}

async function onMenuItemChange() {
    const menuItemId = menuItemSelect.value;
    if (!menuItemId) {
        resetFeedbackList();
        return;
    }
    await loadFeedbackForItem(menuItemId);
}

async function loadFeedbackForItem(menuItemId) {
    const res = await fetch(`/menu-items/${menuItemId}/feedback`);
    const json = await res.json();
    const { averageRating, count, feedback } = json.data || { averageRating: null, count: 0, feedback: [] };

    ratingSummary.innerHTML = count > 0
        ? `<span class="avg-stars">${'★'.repeat(Math.round(averageRating))}${'☆'.repeat(4 - Math.round(averageRating))}</span> ${averageRating} / 4 (${count} review${count === 1 ? '' : 's'})`
        : '';

    feedbackList.innerHTML = feedback.length === 0
        ? '<p class="empty">No feedback yet for this dish - be the first!</p>'
        : feedback.map(f => `
            <div class="feedback-item">
                <div class="feedback-item-header">
                    <span class="feedback-name">${escapeHtml(f.CustomerName)}</span>
                    <span class="feedback-stars">${'★'.repeat(f.Rating)}${'☆'.repeat(4 - f.Rating)}</span>
                </div>
                <p class="feedback-comment">${escapeHtml(f.Comment)}</p>
                <span class="feedback-date">${new Date(f.CreatedAt).toLocaleDateString()}</span>
            </div>
        `).join('');
}

function resetFeedbackList() {
    ratingSummary.innerHTML = '';
    feedbackList.innerHTML = '<p class="empty">Select a dish above to see its feedback.</p>';
}

function setupStarRating() {
    starRating.querySelectorAll('.star').forEach(starBtn => {
        starBtn.addEventListener('click', () => {
            selectedRating = Number(starBtn.dataset.value);
            ratingInput.value = selectedRating;
            renderStars();
        });
    });
}

function renderStars() {
    starRating.querySelectorAll('.star').forEach(starBtn => {
        starBtn.classList.toggle('selected', Number(starBtn.dataset.value) <= selectedRating);
    });
}

async function onSubmit(e) {
    e.preventDefault();
    formMessage.className = 'form-message';
    formMessage.textContent = '';

    const menuItemId = Number(menuItemSelect.value);
    const customerName = document.getElementById('nameInput').value.trim();
    const comment = document.getElementById('commentInput').value.trim();
    const rating = Number(ratingInput.value);

    if (!menuItemId) {
        formMessage.className = 'form-message error';
        formMessage.textContent = 'Please select a hawker centre, stall, and dish first.';
        return;
    }
    if (!rating) {
        formMessage.className = 'form-message error';
        formMessage.textContent = 'Please select a star rating.';
        return;
    }

    try {
        const res = await fetch('/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ menuItemId, customerName, comment, rating })
        });
        const json = await res.json();

        if (!res.ok || !json.success) {
            throw new Error(json.message || 'Failed to submit feedback');
        }

        formMessage.className = 'form-message success';
        formMessage.textContent = 'Thanks for your feedback!';
        document.getElementById('nameInput').value = '';
        document.getElementById('commentInput').value = '';
        selectedRating = 0;
        ratingInput.value = '';
        renderStars();

        await loadFeedbackForItem(menuItemId);
    } catch (err) {
        formMessage.className = 'form-message error';
        formMessage.textContent = err.message;
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
