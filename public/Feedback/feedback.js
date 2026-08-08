document.addEventListener('DOMContentLoaded', init);

function goBack() {
    window.location.href = '../Main-Page/MainPage.html';
}

let allStalls = [];
let selectedRating = 0;

const hawkerSelect = document.getElementById('hawkerSelect');
const stallSelect = document.getElementById('stallSelect');
const feedbackTypeSelect = document.getElementById('feedbackTypeSelect');
const starRating = document.getElementById('starRating');
const ratingInput = document.getElementById('ratingInput');
const feedbackForm = document.getElementById('feedbackForm');
const formMessage = document.getElementById('formMessage');
const feedbackList = document.getElementById('feedbackList');
const ratingSummary = document.getElementById('ratingSummary');

async function init() {
    try {
        await loadHawkerCentres();
    } catch (err) {
        console.error('Failed to load hawker centres', err);
        hawkerSelect.innerHTML = '<option value="">Failed to load - please refresh</option>';
    }
    setupStarRating();

    hawkerSelect.addEventListener('change', onHawkerChange);
    stallSelect.addEventListener('change', onStallChange);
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
    resetFeedbackList();

    if (!location) {
        stallSelect.disabled = true;
        return;
    }

    const stalls = allStalls.filter(s => s.Location === location);
    stallSelect.innerHTML = '<option value="">Select a stall</option>' +
        stalls.map(s => `<option value="${s.StallID}">${s.StallName}</option>`).join('');
    stallSelect.disabled = false;
}

async function onStallChange() {
    const stallId = stallSelect.value;

    if (!stallId) {
        resetFeedbackList();
        return;
    }

    await loadFeedbackForStall(stallId);
}

async function loadFeedbackForStall(stallId) {
    const res = await fetch(`/stalls/${stallId}/feedback`);
    const json = await res.json();
    const list = json.data || [];

    if (list.length === 0) {
        ratingSummary.innerHTML = '';
        feedbackList.innerHTML = '<p class="empty">No feedback yet for this stall - be the first!</p>';
        return;
    }

    const avgRating = list.reduce((sum, f) => sum + f.Rating, 0) / list.length;
    const rounded = Math.round(avgRating * 10) / 10;
    ratingSummary.innerHTML = `<span class="avg-stars">${'★'.repeat(Math.round(avgRating))}${'☆'.repeat(5 - Math.round(avgRating))}</span> ${rounded} / 5 (${list.length} review${list.length === 1 ? '' : 's'})`;

    feedbackList.innerHTML = list.map(f => `
        <div class="feedback-item">
            <div class="feedback-item-header">
                <span class="feedback-name">${escapeHtml(f.CustomerName)} &middot; ${f.Type}</span>
                <span class="feedback-stars">${'★'.repeat(f.Rating)}${'☆'.repeat(5 - f.Rating)}</span>
            </div>
            ${f.ItemName ? `<p class="feedback-dish">Re: ${escapeHtml(f.ItemName)}</p>` : ''}
            <p class="feedback-comment">${escapeHtml(f.Content)}</p>
            ${f.Replies && f.Replies.length > 0 ? `
                <div class="feedback-replies">
                    ${f.Replies.map(r => `
                        <div class="feedback-reply">
                            <span class="feedback-reply-label">Vendor reply:</span>
                            <p class="feedback-reply-content">${escapeHtml(r.Content)}</p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

function resetFeedbackList() {
    ratingSummary.innerHTML = '';
    feedbackList.innerHTML = '<p class="empty">Select a stall above to see its feedback.</p>';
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

    const stallId = Number(stallSelect.value);
    const type = feedbackTypeSelect.value;
    const customerName = document.getElementById('nameInput').value.trim();
    const content = document.getElementById('commentInput').value.trim();
    const rating = Number(ratingInput.value);

    if (!stallId) {
        formMessage.className = 'form-message error';
        formMessage.textContent = 'Please select a hawker centre and stall first.';
        return;
    }
    if (!type) {
        formMessage.className = 'form-message error';
        formMessage.textContent = 'Please select a category.';
        return;
    }
    if (!rating) {
        formMessage.className = 'form-message error';
        formMessage.textContent = 'Please select a star rating.';
        return;
    }

    try {
        const res = await fetch(`/stalls/${stallId}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, customerName, content, rating })
        });
        const json = await res.json();

        if (!res.ok || !json.success) {
            throw new Error(json.message || 'Failed to submit feedback');
        }

        formMessage.className = 'form-message success';
        formMessage.textContent = `Thanks for your ${type.toLowerCase()}!`;
        document.getElementById('nameInput').value = '';
        document.getElementById('commentInput').value = '';
        feedbackTypeSelect.value = '';
        selectedRating = 0;
        ratingInput.value = '';
        renderStars();

        await loadFeedbackForStall(stallId);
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
