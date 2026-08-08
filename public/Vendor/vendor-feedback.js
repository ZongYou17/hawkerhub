document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // ============================================================
    const API_BASE = '';
    let STALL_ID = null;

    // resolveStallId() now comes from vendor-session.js (shared script,
    // loaded before this file) - it auto-refreshes the access token on
    // expiry instead of silently returning an undefined StallID.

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

    let currentMode = null; // 'create' or 'edit'
    let currentFeedbackId = null;
    let currentReplyId = null;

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

            const complaints = list.filter(item => item.Type === 'Complaint');
            const feedbackItems = list.filter(item => item.Type !== 'Complaint');

            feedbackContainer.innerHTML = `
                <div class="feedback-columns">
                    <div class="feedback-column">
                        <h3 class="feedback-column-title">Complaints</h3>
                        <div class="feedback-column-list" id="complaintsColumn"></div>
                    </div>
                    <div class="feedback-column">
                        <h3 class="feedback-column-title">Feedback</h3>
                        <div class="feedback-column-list" id="feedbackColumn"></div>
                    </div>
                </div>
            `;

            const complaintsColumn = document.getElementById('complaintsColumn');
            const feedbackColumn = document.getElementById('feedbackColumn');

            if (complaints.length === 0) {
                complaintsColumn.innerHTML = '<p style="text-align:center; color:#888;">No complaints yet.</p>';
            } else {
                complaints.forEach(item => complaintsColumn.appendChild(buildFeedbackBox(item)));
            }

            if (feedbackItems.length === 0) {
                feedbackColumn.innerHTML = '<p style="text-align:center; color:#888;">No feedback yet.</p>';
            } else {
                feedbackItems.forEach(item => feedbackColumn.appendChild(buildFeedbackBox(item)));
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
        const replies = item.Replies || [];

        const repliesHtml = replies.map(reply => `
            <div class="reply-block" data-reply-id="${reply.ReplyID}" style="margin-top:10px; padding:10px; background:#eef6ff; border-radius:6px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                    <strong>Your reply:</strong>
                    <div style="display:flex; gap:8px; flex-shrink:0;">
                        <button class="edit-reply-button" style="background:#0066cc; color:white; border:none; padding:5px 12px; border-radius:4px; cursor:pointer; font-size:14px;">Edit</button>
                        <button class="delete-reply-button" style="background:#e74c3c; color:white; border:none; padding:5px 12px; border-radius:4px; cursor:pointer; font-size:14px;">Delete</button>
                    </div>
                </div>
                <hr style="border:none; border-top:1px solid #cdddee; margin:8px 0;">
                <div>${escapeHtml(reply.Content)}</div>
            </div>
        `).join('');

        box.innerHTML = `
            <button class="reply-button">Add Reply</button>
            <div class="feedback-header">
                <img src="${icon}" alt="${item.Type}" class="feedback-icon">
                <h3 class="feedback-title">${item.Type}</h3>
            </div>
            ${item.ItemName ? `<div style="color:#888; font-style:italic; margin-bottom:10px;">Re: ${escapeHtml(item.ItemName)}</div>` : ''}
            ${ratingHtml}
            <div class="feedback-content">
                ${escapeHtml(item.Content)}
            </div>
            <div class="feedback-author">
                By: ${escapeHtml(item.CustomerName)}
            </div>
            ${repliesHtml}
        `;

        // Top button: ALWAYS creates a brand new reply, regardless of existing ones
        box.querySelector('.reply-button').addEventListener('click', () => openCreateReplyModal(item));

        replies.forEach(reply => {
            const replyBlock = box.querySelector(`.reply-block[data-reply-id="${reply.ReplyID}"]`);
            replyBlock.querySelector('.edit-reply-button').addEventListener('click', () => openEditReplyModal(item, reply));
            replyBlock.querySelector('.delete-reply-button').addEventListener('click', () => deleteReply(reply.ReplyID));
        });

        return box;
    }

    // ============================================================
    // Delete Reply
    // ============================================================
    async function deleteReply(replyId) {
        if (!confirm('Delete this reply? The feedback itself and any other replies will stay.')) return;
        try {
            await fetch(`${API_BASE}/feedback/replies/${replyId}`, { method: 'DELETE', headers: authHeaders() });
            await loadFeedbackList();
            await loadSummary();
        } catch (err) {
            alert('Failed to delete reply. Please try again.');
            console.error(err);
        }
    }

    // ============================================================
    // Reply modal (Create a new reply OR edit one existing reply)
    // ============================================================
    function openCreateReplyModal(item) {
        currentMode = 'create';
        currentFeedbackId = item.FeedbackID;
        currentReplyId = null;
        document.getElementById('modalTitle').textContent = `Reply to ${item.Type}`;
        document.getElementById('feedbackText').textContent = item.Content;
        document.getElementById('feedbackAuthor').textContent = `By: ${item.CustomerName}`;
        document.getElementById('replyText').value = '';

        replyModal.classList.add('show');
        document.getElementById('replyText').focus();
    }

    function openEditReplyModal(item, reply) {
        currentMode = 'edit';
        currentFeedbackId = item.FeedbackID;
        currentReplyId = reply.ReplyID;
        document.getElementById('modalTitle').textContent = `Edit Reply to ${item.Type}`;
        document.getElementById('feedbackText').textContent = item.Content;
        document.getElementById('feedbackAuthor').textContent = `By: ${item.CustomerName}`;
        document.getElementById('replyText').value = reply.Content;

        replyModal.classList.add('show');
        document.getElementById('replyText').focus();
    }

    function closeModal() {
        replyModal.classList.remove('show');
        currentMode = null;
        currentFeedbackId = null;
        currentReplyId = null;
    }

    async function submitReply() {
        const replyMessage = document.getElementById('replyText').value.trim();
        if (!replyMessage) {
            alert('Please enter a reply message.');
            return;
        }
        if (!currentFeedbackId) return;

        try {
            if (currentMode === 'edit') {
                await fetch(`${API_BASE}/feedback/replies/${currentReplyId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', ...authHeaders() },
                    body: JSON.stringify({ replyMessage }),
                });
            } else {
                await fetch(`${API_BASE}/feedback/${currentFeedbackId}/replies`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...authHeaders() },
                    body: JSON.stringify({ replyMessage }),
                });
            }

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
    // Event listeners
    // ============================================================
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    submitBtn.addEventListener('click', submitReply);
    closeSuccessBtn.addEventListener('click', closeSuccess);

    replyModal.addEventListener('click', e => { if (e.target === replyModal) closeModal(); });
    successMessage.addEventListener('click', e => { if (e.target === successMessage) closeSuccess(); });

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
