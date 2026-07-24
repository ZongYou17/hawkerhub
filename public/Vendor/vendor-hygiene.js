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

    const currentGradeDisplay = document.getElementById('currentGradeDisplay');
    const trendBadge = document.getElementById('trendBadge');
    const gradeHistoryList = document.getElementById('gradeHistoryList');
    const inspectionHistoryList = document.getElementById('inspectionHistoryList');

    async function loadHygieneGrades() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/hygiene-grades`);
            const json = await res.json();
            const { grades, trend } = json.data;

            if (grades.length === 0) {
                currentGradeDisplay.innerHTML = '<li class="hygiene-grade-item">No hygiene grade recorded yet.</li>';
                gradeHistoryList.innerHTML = '<li class="past-hygiene-item">No history yet.</li>';
                trendBadge.textContent = 'N/A';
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
                    <li class="inspection-item">
                        ${formatDate(i.InspectionDate)} - Score: ${i.Score}/100
                        ${i.OfficerName ? ` (Officer: ${i.OfficerName})` : ''}
                        ${i.Remarks ? `<br><em>${i.Remarks}</em>` : ''}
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
