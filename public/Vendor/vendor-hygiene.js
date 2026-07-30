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

        const width = 1000;
        const height = 240;
        const paddingX = 90;
        const paddingTop = 30;
        const paddingBottom = 65;
        const plotWidth = width - paddingX * 2;
        const plotHeight = height - paddingTop - paddingBottom;

        const gradeToY = (grade) => {
            const score = GRADE_SCORE[grade] || 1; // 1 (D) - 4 (A)
            const ratio = (score - 1) / 3; // 0 (D) - 1 (A)
            return paddingTop + (1 - ratio) * plotHeight;
        };

        const stepX = chronological.length > 1 ? plotWidth / (chronological.length - 1) : 0;
        const points = chronological.map((g, i) => ({
            x: paddingX + stepX * i,
            y: gradeToY(g.Grade),
            grade: g.Grade,
            date: new Date(g.StartDate).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
        }));

        const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const gradeColors = { A: '#27ae60', B: '#f39c12', C: '#e74c3c', D: '#c0392b' };

        const gridLines = ['A', 'B', 'C', 'D'].map(letter => {
            const y = gradeToY(letter);
            return `
                <line x1="${paddingX}" y1="${y}" x2="${width - paddingX}" y2="${y}" stroke="#eee" stroke-width="1" />
                <text x="${paddingX - 45}" y="${y + 5}" font-size="15" font-weight="700" fill="#666" text-anchor="middle">${letter}</text>
            `;
        }).join('');

        const pointMarkers = points.map(p => `
            <circle cx="${p.x}" cy="${p.y}" r="6" fill="${gradeColors[p.grade] || '#0066cc'}" stroke="white" stroke-width="2" />
            <text x="${p.x}" y="${height - 20}" font-size="13" font-weight="700" fill="#444" text-anchor="middle">${p.date}</text>
        `).join('');

        trendChart.innerHTML = `
            <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:100%;">
                ${gridLines}
                <path d="${pathD}" fill="none" stroke="#0066cc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                ${pointMarkers}
            </svg>
        `;
    }

    async function loadHygieneGrades() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/hygiene-grades`);
            const json = await res.json();
            const { grades, trend } = json.data;

            if (grades.length === 0) {
                currentGradeDisplay.innerHTML = '<li class="hygiene-grade-item">No hygiene grade recorded yet.</li>';
                gradeHistoryList.innerHTML = '<li class="past-hygiene-item">No history yet.</li>';
                if (trendChart) trendChart.innerHTML = '<p style="text-align:center; color:#888;">No grade history to chart yet.</p>';
                return;
            }

            const [current, ...history] = grades;
            currentGradeDisplay.innerHTML = `
                <li class="hygiene-grade-item">
                    <div class="validity-label">Validity</div>
                    <div class="hygiene-grade-text">${formatDate(current.StartDate)} - ${formatDate(current.EndDate)}</div>
                    <div class="hygiene-grade-divider"></div>
                    <div class="hygiene-grade-display">
                        <span class="hygiene-grade grade-current grade-${current.Grade.toLowerCase()}">${current.Grade}</span>
                    </div>
                </li>
            `;

            gradeHistoryList.innerHTML = `
                <li class="past-hygiene-item past-hygiene-header">
                    <span class="past-hygiene-number">Inspection ID</span>
                    <span class="past-hygiene-divider"></span>
                    <span class="past-hygiene-date">Date</span>
                    <span class="past-hygiene-divider"></span>
                    <span class="past-hygiene-grade">Grade</span>
                </li>
                ${grades
                    .map(g => `
                        <li class="past-hygiene-item">
                            <span class="past-hygiene-number">${g.InspectionID ?? '-'}</span>
                            <span class="past-hygiene-divider"></span>
                            <span class="past-hygiene-date">${formatDate(g.StartDate)} - ${formatDate(g.EndDate)}</span>
                            <span class="past-hygiene-divider"></span>
                            <span class="hygiene-grade grade-${g.Grade.toLowerCase()} past-hygiene-grade">${g.Grade}</span>
                        </li>
                    `)
                    .join('')}
            `;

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

            inspectionHistoryList.innerHTML = `
                <li class="inspection-record inspection-record-columns-header">
                    <span class="inspection-col inspection-col-number">Inspection ID</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col inspection-col-remarks">Remarks</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col inspection-col-date">Date Of Inspection</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col inspection-col-officer">Inspected By</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col inspection-col-grade">Grade</span>
                </li>
                ${inspections
                    .map(i => `
                        <li class="inspection-record">
                            <span class="inspection-col inspection-col-number">${i.InspectionID}</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col inspection-col-remarks">${i.Remarks || '-'}</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col inspection-col-date">${formatDate(i.InspectionDate)}</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col inspection-col-officer">${i.OfficerName || '-'}</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col inspection-col-grade">${i.Grade ? `<span class="hygiene-grade grade-${i.Grade.toLowerCase()}" style="font-size:20px;">${i.Grade}</span>` : '-'}</span>
                        </li>
                    `)
                    .join('')}
            `;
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
