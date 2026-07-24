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
    const trackAnotherRentalBtn = document.getElementById('trackAnotherRental');

    const trackModal = document.getElementById('trackModal');
    const closeTrackModalX = document.querySelector('.close-track-modal');
    const closeTrackModalBtn = document.getElementById('closeTrackModalBtn');
    const trackLookupBtn = document.getElementById('trackLookupBtn');
    const trackRentalIdInput = document.getElementById('trackRentalIdInput');
    const trackResult = document.getElementById('trackResult');
    const trackNotFound = document.getElementById('trackNotFound');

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
    // Load + render rental history (most recent to oldest, numbered)
    // ============================================================
    async function loadRentalHistory() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/rentals/history`);
            const json = await res.json();
            // Backend already orders by StartDate DESC (most recent first);
            // keep only the ones that aren't the current active agreement.
            const history = (json.data || []).filter(r => r.Status !== 'Active');

            if (history.length === 0) {
                pastRentalsList.innerHTML = `<li class="past-rental-item">No past rental agreements yet.</li>`;
                return;
            }

            pastRentalsList.innerHTML = history
                .map((r, index) => `
                    <li class="past-rental-item">
                        <strong>${index + 1}.</strong>
                        ${formatDate(r.StartDate)} - ${formatDate(r.EndDate)}
                        <span class="status-unrenewed" style="margin-left:8px;">(${r.Status})</span>
                    </li>
                `)
                .join('');
        } catch (err) {
            pastRentalsList.innerHTML = `<li class="past-rental-item">Failed to load rental history.</li>`;
            console.error(err);
        }
    }

    // ============================================================
    // Track Another Rental Agreement modal (read-only lookup by ID)
    // ============================================================
    function openTrackModal() {
        trackRentalIdInput.value = '';
        trackResult.style.display = 'none';
        trackNotFound.style.display = 'none';
        trackModal.classList.add('show');
    }

    function closeTrackModal() {
        trackModal.classList.remove('show');
    }

    async function lookupRental() {
        const rentalId = trackRentalIdInput.value;
        if (!rentalId) {
            alert('Please enter a Rental Agreement ID.');
            return;
        }

        trackResult.style.display = 'none';
        trackNotFound.style.display = 'none';

        try {
            const res = await fetch(`${API_BASE}/rentals/${rentalId}`);
            if (res.status === 404) {
                trackNotFound.style.display = 'block';
                return;
            }
            const json = await res.json();
            const rental = json.data;

            document.getElementById('trackResultId').textContent = rental.RentalID;
            document.getElementById('trackResultStallId').textContent = rental.StallID;
            document.getElementById('trackResultStartDate').textContent = formatDate(rental.StartDate);
            document.getElementById('trackResultEndDate').textContent = formatDate(rental.EndDate);
            document.getElementById('trackResultFee').textContent = formatMoney(rental.RentalAmount);
            document.getElementById('trackResultStatus').textContent = rental.Status;

            trackResult.style.display = 'block';
        } catch (err) {
            alert('Failed to look up rental agreement. Please try again.');
            console.error(err);
        }
    }

    trackAnotherRentalBtn.addEventListener('click', openTrackModal);
    closeTrackModalX.addEventListener('click', closeTrackModal);
    closeTrackModalBtn.addEventListener('click', closeTrackModal);
    trackLookupBtn.addEventListener('click', lookupRental);
    trackModal.addEventListener('click', e => { if (e.target === trackModal) closeTrackModal(); });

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
