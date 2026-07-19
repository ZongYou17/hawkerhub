document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // ZY CHANGED: no more hardcoded content - list, ratings summary,
    // submit, reply, and delete now all go through the real API.
    // ============================================================
    const API_BASE = '';
    let STALL_ID = null;

    async function resolveStallId() {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get('stallId');
        if (fromUrl) return Number(fromUrl);

        const res = await fetch(`${API_BASE}/stalls`);
        const json = await res.json();
        const stalls = json.data || json || [];
        if (stalls.length === 0) throw new Error('No stalls found in the database');
        return stalls[0].StallID || stalls[0].stallId || stalls[0].id;
    }

    async function populateStallHeader(stallId) {
        try {
            const res = await fetch(`${API_BASE}/stalls/${stallId}`);
            const json = await res.json();
            const stall = json.data || json;
            const nameEl = document.getElementById('stallNameHeader');
            const locationEl = document.getElementById('stallLocationHeader');
            const unitEl = document.getElementById('stallUnitHeader');
            if (nameEl) nameEl.textContent = stall.StallName || stall.stallName || 'Stall';
            if (locationEl) locationEl.textContent = stall.HawkerCentreName || stall.Location || '';
            if (unitEl) unitEl.textContent = stall.UnitNumber || stall.unitNumber || '';
        } catch (err) {
            console.error('Failed to load stall header info', err);
        }
    }

    // ============================================================
    // Navigation highlight
    // ============================================================
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === 'vendor-feedback.html') {
            link.style.background = '#0066cc';
            link.style.color = 'white';
            link.style.borderColor = '#0066cc';
        }
        link.addEventListener('click', function () {
            navLinks.forEach(l => {
                l.style.background = '#f0f0f0';
                l.style.color = '#333';
                l.style.borderColor = '#ccc';
            });
            this.style.background = '#0066cc';
            this.style.color = 'white';
            this.style.borderColor = '#0066cc';
        });
    });

    // ============================================================
    // DOM elements
    // ============================================================
    const feedbackContainer = document.getElementById('feedbackContainer');
    const avgRatingValue = document.getElementById('avgRatingValue');
    const feedbackCountValue = document.getElementById('feedbackCountValue');
    const complaintCountValue = document.getElementById('complaintCountValue');
    const unrepliedCountValue = document.getElementById('unrepliedCountValue');

    const replyModal = document.getElementById('replyModal');
    const successMessage = document.getElementById('successMessage');
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancelReply');
    const submitBtn = document.getElementById('submitReply');
    const closeSuccessBtn = document.getElementById('closeSuccess');

    const submitModal = document.getElementById('submitModal');
    const openSubmitFeedbackBtn = document.getElementById('openSubmitFeedback');
    const closeSubmitModalBtn = document.querySelector('.close-submit-modal');
    const cancelSubmitBtn = document.getElementById('cancelSubmit');
    const confirmSubmitBtn = document.getElementById('confirmSubmit');

    let currentReplyFeedbackId = null;

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============================================================
    // Load + render satisfaction summary
    // ============================================================
    async function loadSummary() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/feedback/summary`);
            const json = await res.json();
            const summary = json.data;

            avgRatingValue.textContent = summary.AverageRating ? Number(summary.AverageRating).toFixed(1) : 'N/A';
            feedbackCountValue.textContent = summary.FeedbackCount;
            complaintCountValue.textContent = summary.ComplaintCount;
            unrepliedCountValue.textContent = summary.UnrepliedCount;
        } catch (err) {
            console.error('Failed to load satisfaction summary', err);
        }
    }

    // ============================================================
    // Load + render feedback/complaint list
    // ============================================================
    async function loadFeedbackList() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/feedback`);
            const json = await res.json();
            const list = json.data || [];

            if (list.length === 0) {
                feedbackContainer.innerHTML = '<p style="text-align:center; color:#888;">No feedback or complaints yet.</p>';
                return;
            }

            feedbackContainer.innerHTML = '';
            // group into rows of 2, matching the original layout
            for (let i = 0; i < list.length; i += 2) {
                const row = document.createElement('div');
                row.className = 'feedback-row';
                row.appendChild(buildFeedbackBox(list[i]));
                if (list[i + 1]) row.appendChild(buildFeedbackBox(list[i + 1]));
                feedbackContainer.appendChild(row);
            }
        } catch (err) {
            feedbackContainer.innerHTML = '<p style="text-align:center; color:#888;">Failed to load feedback.</p>';
            console.error(err);
        }
    }

    function buildFeedbackBox(item) {
        const box = document.createElement('div');
        box.className = 'feedback-box';
        box.setAttribute('data-feedback-id', item.FeedbackID);

        const icon = item.Type === 'Complaint' ? 'images/complaint.png' : 'images/feedback.png';
        const ratingHtml = item.Rating ? `<div style="color:#f39c12;">${'★'.repeat(item.Rating)}${'☆'.repeat(5 - item.Rating)}</div>` : '';
        const replyHtml = item.VendorReply
            ? `<div style="margin-top:10px; padding:10px; background:#eef6ff; border-radius:6px;"><strong>Your reply:</strong> ${escapeHtml(item.VendorReply)}</div>`
            : '';

        box.innerHTML = `
            <button class="reply-button">Reply</button>
            <button class="delete-feedback-btn" style="position:absolute; top:15px; right:90px; background:#e74c3c; color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer;">Delete</button>
            <div class="feedback-header">
                <img src="${icon}" alt="${item.Type}" class="feedback-icon">
                <h3 class="feedback-title">${item.Type}</h3>
            </div>
            ${ratingHtml}
            <div class="feedback-content">
                ${escapeHtml(item.Content)}
            </div>
            <div class="feedback-author">
                By: ${escapeHtml(item.CustomerName)}
            </div>
            ${replyHtml}
        `;

        box.querySelector('.reply-button').addEventListener('click', () => openReplyModal(item));
        box.querySelector('.delete-feedback-btn').addEventListener('click', () => deleteFeedback(item.FeedbackID));

        return box;
    }

    // ============================================================
    // Reply modal (Update)
    // ============================================================
    function openReplyModal(item) {
        currentReplyFeedbackId = item.FeedbackID;
        document.getElementById('modalTitle').textContent = `Reply to ${item.Type}`;
        document.getElementById('feedbackText').textContent = item.Content;
        document.getElementById('feedbackAuthor').textContent = `By: ${item.CustomerName}`;
        document.getElementById('replyText').value = item.VendorReply || '';

        replyModal.classList.add('show');
        document.getElementById('replyText').focus();
    }

    function closeModal() {
        replyModal.classList.remove('show');
        currentReplyFeedbackId = null;
    }

    async function submitReply() {
        const replyMessage = document.getElementById('replyText').value.trim();
        if (!replyMessage) {
            alert('Please enter a reply message.');
            return;
        }
        if (!currentReplyFeedbackId) return;

        try {
            await fetch(`${API_BASE}/feedback/${currentReplyFeedbackId}/reply`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ replyMessage }),
            });

            closeModal();
            successMessage.classList.add('show');
            await loadFeedbackList();
            await loadSummary();
        } catch (err) {
            alert('Failed to send reply. Please try again.');
            console.error(err);
        }
    }

    function closeSuccess() {
        successMessage.classList.remove('show');
    }

    // ============================================================
    // Delete (Delete)
    // ============================================================
    async function deleteFeedback(feedbackId) {
        if (!confirm('Delete this feedback/complaint?')) return;
        try {
            await fetch(`${API_BASE}/feedback/${feedbackId}`, { method: 'DELETE' });
            await loadFeedbackList();
            await loadSummary();
        } catch (err) {
            alert('Failed to delete. Please try again.');
            console.error(err);
        }
    }

    // ============================================================
    // Submit feedback/complaint modal (Create)
    // ============================================================
    function openSubmitModal() {
        document.getElementById('submitType').value = 'Feedback';
        document.getElementById('submitCustomerName').value = '';
        document.getElementById('submitRating').value = '';
        document.getElementById('submitContent').value = '';
        submitModal.classList.add('show');
    }

    function closeSubmitModal() {
        submitModal.classList.remove('show');
    }

    async function confirmSubmitFeedback() {
        const type = document.getElementById('submitType').value;
        const customerName = document.getElementById('submitCustomerName').value.trim();
        const content = document.getElementById('submitContent').value.trim();
        const rating = document.getElementById('submitRating').value;

        if (!customerName || !content) {
            alert('Please fill in customer name and content.');
            return;
        }

        try {
            await fetch(`${API_BASE}/stalls/${STALL_ID}/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, customerName, content, rating: rating || null }),
            });

            closeSubmitModal();
            await loadFeedbackList();
            await loadSummary();
        } catch (err) {
            alert('Failed to submit. Please try again.');
            console.error(err);
        }
    }

    // ============================================================
    // Event listeners
    // ============================================================
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    submitBtn.addEventListener('click', submitReply);
    closeSuccessBtn.addEventListener('click', closeSuccess);

    replyModal.addEventListener('click', e => { if (e.target === replyModal) closeModal(); });
    successMessage.addEventListener('click', e => { if (e.target === successMessage) closeSuccess(); });

    openSubmitFeedbackBtn.addEventListener('click', openSubmitModal);
    closeSubmitModalBtn.addEventListener('click', closeSubmitModal);
    cancelSubmitBtn.addEventListener('click', closeSubmitModal);
    confirmSubmitBtn.addEventListener('click', confirmSubmitFeedback);
    submitModal.addEventListener('click', e => { if (e.target === submitModal) closeSubmitModal(); });

    // ============================================================
    // Init
    // ============================================================
    async function init() {
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadFeedbackList();
        await loadSummary();
    }

    init();
});
