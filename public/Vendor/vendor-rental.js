document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // ZY CHANGED: no more hardcoded STALL_ID - see vendor-menu.js for the
    // same pattern explained in full. API_BASE is '' (no /api prefix here).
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
    // Navigation highlighting
    // ============================================================
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === 'vendor-rental.html') {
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
    const currentRentalDetails = document.getElementById('currentRentalDetails');
    const pastRentalsList = document.getElementById('pastRentalsList');
    const renewAgreementBtn = document.getElementById('renewAgreement');

    const renewModal = document.getElementById('renewModal');
    const closeRenewModalBtn = document.querySelector('.close-renew-modal');
    const cancelRenewBtn = document.getElementById('cancelRenew');
    const confirmRenewBtn = document.getElementById('confirmRenew');
    const renewSuccess = document.getElementById('renewSuccess');
    const closeRenewSuccessBtn = document.getElementById('closeRenewSuccess');

    const modalCurrentEndDate = document.getElementById('modalCurrentEndDate');
    const modalCurrentFee = document.getElementById('modalCurrentFee');
    const modalCurrentStatus = document.getElementById('modalCurrentStatus');
    const totalAmountEl = document.getElementById('totalAmount');
    const newEndDateEl = document.getElementById('newEndDate');
    const amountPaidEl = document.getElementById('amountPaid');

    let activeRental = null; // holds the currently loaded active rental agreement

    // ============================================================
    // Formatting helpers
    // ============================================================
    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function formatMoney(amount) {
        return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function daysUntil(dateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(dateStr);
        target.setHours(0, 0, 0, 0);
        return Math.round((target - today) / (1000 * 60 * 60 * 24));
    }

    // ============================================================
    // Load + render active rental agreement
    // ============================================================
    async function loadActiveRental() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/rentals/active`);
            if (res.status === 404) {
                currentRentalDetails.innerHTML = `<li class="placeholder-text">No active rental agreement found.</li>`;
                activeRental = null;
                return;
            }
            const json = await res.json();
            activeRental = json.data;
            renderActiveRental(activeRental);
        } catch (err) {
            currentRentalDetails.innerHTML = `<li class="placeholder-text">Failed to load rental agreement.</li>`;
            console.error(err);
        }
    }

    function renderActiveRental(rental) {
        const remaining = daysUntil(rental.EndDate);
        let statusHtml;
        if (remaining < 0) {
            statusHtml = `<span class="status-unrenewed">Expired</span>`;
        } else if (remaining <= 14) {
            statusHtml = `<span class="status-expiring">Expiring <span class="days-left"><b>(${remaining} days left)</b></span></span>`;
        } else {
            statusHtml = `<span class="status-active">Active <span class="days-left">(${remaining} days left)</span></span>`;
        }

        currentRentalDetails.innerHTML = `
            <li>
                <span class="detail-label">Start date:</span>
                <span class="detail-value">${formatDate(rental.StartDate)}</span>
            </li>
            <li>
                <span class="detail-label">End date:</span>
                <span class="detail-value">${formatDate(rental.EndDate)}</span>
            </li>
            <li>
                <span class="detail-label">Monthly rental fee:</span>
                <span class="detail-value">${formatMoney(rental.RentalAmount)}</span>
            </li>
            <li>
                <span class="detail-label">Status:</span>
                <span class="detail-value">${statusHtml}</span>
            </li>
        `;
    }

    // ============================================================
    // Load + render rental history
    // ============================================================
    async function loadRentalHistory() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/rentals/history`);
            const json = await res.json();
            const history = (json.data || []).filter(r => r.Status !== 'Active');

            if (history.length === 0) {
                pastRentalsList.innerHTML = `<li class="past-rental-item">No past rental agreements yet.</li>`;
                return;
            }

            pastRentalsList.innerHTML = history
                .map(r => `<li class="past-rental-item">${formatDate(r.StartDate)} - ${formatDate(r.EndDate)}</li>`)
                .join('');
        } catch (err) {
            pastRentalsList.innerHTML = `<li class="past-rental-item">Failed to load rental history.</li>`;
            console.error(err);
        }
    }

    // ============================================================
    // Renew modal
    // ============================================================
    function updateRenewOptionAmounts() {
        if (!activeRental) return;
        const monthlyRate = Number(activeRental.RentalAmount);

        document.querySelectorAll('.option-amount').forEach(el => {
            const months = Number(el.getAttribute('data-months'));
            el.textContent = formatMoney(monthlyRate * months);
        });

        updateTotalAmount();
    }

    function updateTotalAmount() {
        if (!activeRental) return;
        const selectedMonths = Number(document.querySelector('input[name="renewOption"]:checked').value);
        const monthlyRate = Number(activeRental.RentalAmount);
        totalAmountEl.textContent = formatMoney(monthlyRate * selectedMonths);
    }

    function openRenewModal() {
        if (!activeRental) {
            alert('No active rental agreement to renew.');
            return;
        }
        modalCurrentEndDate.textContent = formatDate(activeRental.EndDate);
        modalCurrentFee.textContent = formatMoney(activeRental.RentalAmount);

        const remaining = daysUntil(activeRental.EndDate);
        modalCurrentStatus.textContent = remaining < 0 ? 'Expired' : `Expiring in ${remaining} days`;

        updateRenewOptionAmounts();
        renewModal.classList.add('show');
    }

    function closeRenewModal() {
        renewModal.classList.remove('show');
    }

    function closeRenewSuccessModal() {
        renewSuccess.classList.remove('show');
    }

    renewAgreementBtn.addEventListener('click', openRenewModal);
    closeRenewModalBtn.addEventListener('click', closeRenewModal);
    cancelRenewBtn.addEventListener('click', closeRenewModal);
    closeRenewSuccessBtn.addEventListener('click', closeRenewSuccessModal);

    document.querySelectorAll('input[name="renewOption"]').forEach(radio => {
        radio.addEventListener('change', updateTotalAmount);
    });

    confirmRenewBtn.addEventListener('click', async function () {
        if (!activeRental) return;

        const months = Number(document.querySelector('input[name="renewOption"]:checked').value);
        const monthlyAmount = Number(activeRental.RentalAmount);

        confirmRenewBtn.textContent = 'Renewing...';
        confirmRenewBtn.disabled = true;

        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/rentals/renew`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ months, monthlyAmount }),
            });

            if (!res.ok) throw new Error('Renewal request failed');
            const json = await res.json();
            const newRental = json.data;

            newEndDateEl.textContent = formatDate(newRental.EndDate);
            amountPaidEl.textContent = formatMoney(monthlyAmount * months);

            closeRenewModal();
            renewSuccess.classList.add('show');

            await loadActiveRental();
            await loadRentalHistory();
        } catch (err) {
            alert('Failed to renew rental agreement. Please try again.');
            console.error(err);
        } finally {
            confirmRenewBtn.textContent = 'Confirm Renewal';
            confirmRenewBtn.disabled = false;
        }
    });

    renewModal.addEventListener('click', e => { if (e.target === renewModal) closeRenewModal(); });
    renewSuccess.addEventListener('click', e => { if (e.target === renewSuccess) closeRenewSuccessModal(); });

    // ============================================================
    // Init
    // ============================================================
    async function init() {
        // ZY CHANGED: resolve the stall dynamically instead of hardcoding it
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadActiveRental();
        await loadRentalHistory();
    }

    init();
});
