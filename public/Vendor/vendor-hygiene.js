document.addEventListener('DOMContentLoaded', function () {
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

    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    // ============================================================
    // Navigation highlighting (was missing on this page)
    // ============================================================
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === 'vendor-hygiene.html') {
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

    const currentGradeDisplay = document.getElementById('currentGradeDisplay');
    const trendBadge = document.getElementById('trendBadge');
    const trendChart = document.getElementById('trendChart');
    const gradeHistoryList = document.getElementById('gradeHistoryList');
    const inspectionHistoryList = document.getElementById('inspectionHistoryList');

    const GRADE_SCORE = { A: 4, B: 3, C: 2, D: 1 };

    // Visual bar chart of hygiene grades over time (oldest -> newest, left to right)
    function renderTrendChart(grades) {
        if (!trendChart) return;
        trendChart.innerHTML = '';

        // grades comes back newest-first from the API; chart reads left-to-right oldest-first
        const chronological = [...grades].reverse();

        chronological.forEach(g => {
            const barContainer = document.createElement('div');
            barContainer.className = 'chart-bar-container';

            const valueLabel = document.createElement('div');
            valueLabel.className = 'chart-bar-value';
            valueLabel.textContent = g.Grade;

            const bar = document.createElement('div');
            bar.className = `chart-bar grade-bar-${g.Grade.toLowerCase()}`;
            const heightPercent = (GRADE_SCORE[g.Grade] || 1) * 25;
            bar.style.height = `${heightPercent}%`;

            const dateLabelEl = document.createElement('div');
            dateLabelEl.className = 'chart-day';
            dateLabelEl.textContent = new Date(g.StartDate).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });

            barContainer.appendChild(valueLabel);
            barContainer.appendChild(bar);
            barContainer.appendChild(dateLabelEl);
            trendChart.appendChild(barContainer);
        });
    }

    async function loadHygieneGrades() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/hygiene-grades`);
            const json = await res.json();
            const { grades, trend } = json.data;

            if (grades.length === 0) {
                currentGradeDisplay.innerHTML = '<li class="hygiene-grade-item">No hygiene grade recorded yet.</li>';
                gradeHistoryList.innerHTML = '<li class="past-hygiene-item">No history yet.</li>';
                trendBadge.textContent = 'N/A';
                if (trendChart) trendChart.innerHTML = '<p style="text-align:center; color:#888;">No grade history to chart yet.</p>';
                return;
            }

            const [current, ...history] = grades;
            currentGradeDisplay.innerHTML = `
                <li class="hygiene-grade-item">
                    <div class="hygiene-grade-text">Valid ${formatDate(current.StartDate)} - ${formatDate(current.EndDate)}</div>
                    <div class="hygiene-grade-display">
                        <span class="hygiene-grade grade-current grade-${current.Grade.toLowerCase()}">${current.Grade}</span>
                    </div>
                </li>
            `;

            gradeHistoryList.innerHTML = grades
                .map(g => `
                    <li class="past-hygiene-item">
                        <span class="past-hygiene-date">${formatDate(g.StartDate)} - ${formatDate(g.EndDate)}:</span>
                        <span class="hygiene-grade grade-${g.Grade.toLowerCase()} past-hygiene-grade">${g.Grade}</span>
                    </li>
                `)
                .join('');

            const trendClass = trend === 'Improving' ? 'trend-improving' : trend === 'Declining' ? 'trend-declining' : 'trend-steady';
            trendBadge.className = `trend-badge ${trendClass}`;
            trendBadge.textContent = trend;

            renderTrendChart(grades);
        } catch (err) {
            currentGradeDisplay.innerHTML = '<li class="hygiene-grade-item">Failed to load.</li>';
            console.error(err);
        }
    }

    async function loadInspectionHistory() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/inspections`);
            const json = await res.json();
            const inspections = json.data || [];

            if (inspections.length === 0) {
                inspectionHistoryList.innerHTML = '<li class="inspection-item">No inspections recorded yet.</li>';
                return;
            }

            inspectionHistoryList.innerHTML = inspections
                .map(i => `
                    <li class="inspection-record">
                        <div class="inspection-record-header">
                            <span class="inspection-record-date">${formatDate(i.InspectionDate)}</span>
                            ${i.OfficerName ? `<span class="inspection-record-officer">Officer: ${i.OfficerName}</span>` : ''}
                        </div>
                        ${i.Remarks ? `<p class="inspection-record-remarks">${i.Remarks}</p>` : ''}
                    </li>
                `)
                .join('');
        } catch (err) {
            inspectionHistoryList.innerHTML = '<li class="inspection-item">Failed to load inspection history.</li>';
            console.error(err);
        }
    }

    async function init() {
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadHygieneGrades();
        await loadInspectionHistory();
    }

    init();
});
