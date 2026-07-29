document.addEventListener('DOMContentLoaded', function() {
    // ZY ADDED: dynamic stall header (was hardcoded "Selera Rasa Nasi Lemak" etc in the HTML)
    const API_BASE = '';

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

    // ZY ADDED: pull real Alerts / Today's Sales / Upcoming data instead of the
    // hardcoded "200 orders / $1500 / 15 days" placeholders that used to be here.
    async function loadHomeSummary(stallId) {
        try {
            const res = await fetch(`${API_BASE}/stalls/${stallId}/home-summary`);
            const json = await res.json();
            const data = json.data || {};

            const rentalAlertText = document.getElementById('rentalAlertText');
            if (rentalAlertText) {
                rentalAlertText.innerHTML = data.rental
                    ? `📃 Rental renewal due in <strong>${data.rental.daysUntilExpiry}</strong> days`
                    : '📃 No active rental agreement found';
            }

            const feedbackAlertText = document.getElementById('feedbackAlertText');
            if (feedbackAlertText) {
                feedbackAlertText.innerHTML = `❗ <strong>${data.unrepliedFeedbackCount ?? 0}</strong> unreplied complaint(s) / feedback`;
            }

            const todayOrderCount = document.getElementById('todayOrderCount');
            const todayRevenue = document.getElementById('todayRevenue');
            if (todayOrderCount) todayOrderCount.textContent = data.todaySales?.orderCount ?? 0;
            if (todayRevenue) todayRevenue.textContent = `$${Number(data.todaySales?.revenue ?? 0).toFixed(2)}`;

            const hygieneInfoText = document.getElementById('hygieneInfoText');
            if (hygieneInfoText) {
                if (data.hygiene) {
                    const days = data.hygiene.daysRemaining;
                    const validityText = days >= 0
                        ? `valid for <strong>${days}</strong> more day${days === 1 ? '' : 's'}`
                        : `expired <strong>${Math.abs(days)}</strong> day${Math.abs(days) === 1 ? '' : 's'} ago`;
                    hygieneInfoText.innerHTML = `🧼 Current hygiene grade: <strong class="home-grade-letter home-grade-${data.hygiene.grade.toLowerCase()}">${data.hygiene.grade}</strong> (${validityText})`;
                } else {
                    hygieneInfoText.textContent = '🧼 No hygiene grade recorded yet';
                }
            }
        } catch (err) {
            console.error('Failed to load home summary', err);
        }
    }

    resolveStallId().then(stallId => {
        populateStallHeader(stallId);
        loadHomeSummary(stallId);
    }).catch(err => console.error(err));

    // Navigation highlight
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            // Highlight active nav item
            navLinks.forEach(l => {
                l.style.background = '#f0f0f0';
                l.style.color = '#333';
                l.style.borderColor = '#ccc';
            });
            
            // Active state for clicked link
            this.style.background = '#0066cc';
            this.style.color = 'white';
            this.style.borderColor = '#0066cc';
            
            console.log(`Navigating to: ${this.textContent} (${this.href})`);
        });
    });
    
    // Set active state for current page
    const currentPage = window.location.pathname.split('/').pop();
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.style.background = '#0066cc';
            link.style.color = 'white';
            link.style.borderColor = '#0066cc';
        }
    });
});
