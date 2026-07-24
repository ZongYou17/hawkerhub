document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // ZY CHANGED: no more hardcoded STALL_ID - resolved dynamically from
    // ?stallId= in the URL, or the first stall from GET /stalls.
    // API_BASE is '' since this app.js has no /api prefix on its routes.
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
        if (link.getAttribute('href') === 'vendor-dashboard.html') {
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
    const weeklyAverageValue = document.getElementById('weeklyAverageValue');
    const performanceValue = document.getElementById('performanceValue');
    const popularItemsList = document.getElementById('popularItemsList');
    const peakHoursChart = document.getElementById('peakHoursChart');

    // ============================================================
    // Formatting
    // ============================================================
    function formatValue(value) {
        if (value >= 1000) return `$${(value / 1000).toFixed(3)}K`;
        return `$${Number(value).toFixed(2)}`;
    }

    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function dayLabel(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
    }

    function hourLabel(hour) {
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        return `${displayHour}${period}`;
    }

    // ============================================================
    // Sales chart (last 7 days)
    // ============================================================
    async function loadDailySalesChart() {
        const salesChart = document.querySelector('.sales-chart');
        if (!salesChart) return;

        try {
            // ZY CHANGED: route now nested under /stalls/:stallId/dashboard/...
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/dashboard/daily-sales`);
            const json = await res.json();
            const dailySales = json.data || [];

            salesChart.innerHTML = '';

            if (dailySales.length === 0) {
                salesChart.innerHTML = '<p style="text-align:center; color:#888;">No sales data for this week.</p>';
                return;
            }

            const maxRevenue = Math.max(...dailySales.map(d => Number(d.Revenue)), 1);

            dailySales.forEach(item => {
                const revenue = Number(item.Revenue);
                const heightPercent = Math.max((revenue / maxRevenue) * 95, 5);

                const barContainer = document.createElement('div');
                barContainer.className = 'chart-bar-container';

                const valueLabel = document.createElement('div');
                valueLabel.className = 'chart-bar-value';
                valueLabel.textContent = formatValue(revenue);

                const bar = document.createElement('div');
                bar.className = 'chart-bar';
                bar.style.height = `${heightPercent}%`;

                const dayLabelEl = document.createElement('div');
                dayLabelEl.className = 'chart-day';
                dayLabelEl.textContent = dayLabel(item.SaleDate);

                barContainer.appendChild(valueLabel);
                barContainer.appendChild(bar);
                barContainer.appendChild(dayLabelEl);
                salesChart.appendChild(barContainer);
            });
        } catch (err) {
            salesChart.innerHTML = '<p style="text-align:center; color:#888;">Failed to load sales chart.</p>';
            console.error(err);
        }
    }

    // ============================================================
    // Weekly average + performance %
    // ============================================================
    async function loadWeeklyPerformance() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/dashboard/weekly-performance`);
            const json = await res.json();
            const perf = json.data;

            weeklyAverageValue.textContent = `≈ ${formatValue(perf.weeklyAverage)}`;

            const arrow = perf.performanceChangePercent >= 0 ? '↑' : '↓';
            performanceValue.textContent = `${arrow}${Math.abs(perf.performanceChangePercent)}%`;
            performanceValue.style.color = perf.performanceChangePercent >= 0 ? '#27ae60' : '#e74c3c';
        } catch (err) {
            weeklyAverageValue.textContent = 'N/A';
            performanceValue.textContent = 'N/A';
            console.error(err);
        }
    }

    // ============================================================
    // ZY ADDED: Popular Items (Analytics & Reporting)
    // ============================================================
    async function loadPopularItems() {
        if (!popularItemsList) return;
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/dashboard/popular-items?limit=5`);
            const json = await res.json();
            const items = json.data || [];

            if (items.length === 0) {
                popularItemsList.innerHTML = '<li class="inspection-item">No sales data yet.</li>';
                return;
            }

            popularItemsList.innerHTML = `
                <li class="inspection-record inspection-record-columns-header popular-items-header">
                    <span class="inspection-col inspection-col-number">Number</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col popular-col-item">Menu Item</span>
                    <span class="inspection-record-divider"></span>
                    <span class="inspection-col popular-col-sold">Total Sold</span>
                </li>
                ${items
                    .map((item, index) => `
                        <li class="inspection-record">
                            <span class="inspection-col inspection-col-number">${index + 1}.</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col popular-col-item">${item.ItemName}</span>
                            <span class="inspection-record-divider"></span>
                            <span class="inspection-col popular-col-sold"><strong>${item.TotalQuantitySold} sold (${formatValue(item.TotalRevenue)})</strong></span>
                        </li>
                    `)
                    .join('')}
            `;
        } catch (err) {
            popularItemsList.innerHTML = '<li class="inspection-item">Failed to load popular items.</li>';
            console.error(err);
        }
    }

    // ============================================================
    // ZY ADDED: Peak Hours (Analytics & Reporting)
    // ============================================================
    async function loadPeakHours() {
        if (!peakHoursChart) return;
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/dashboard/peak-hours`);
            const json = await res.json();
            const hours = json.data || [];

            peakHoursChart.innerHTML = '';

            if (hours.length === 0) {
                peakHoursChart.innerHTML = '<p style="text-align:center; color:#888;">No order data yet.</p>';
                return;
            }

            const maxOrders = Math.max(...hours.map(h => Number(h.OrderCount)), 1);

            hours.forEach(item => {
                const orderCount = Number(item.OrderCount);
                const heightPercent = Math.max((orderCount / maxOrders) * 95, 5);

                const barContainer = document.createElement('div');
                barContainer.className = 'chart-bar-container';

                const valueLabel = document.createElement('div');
                valueLabel.className = 'chart-bar-value';
                valueLabel.textContent = `${orderCount} order${orderCount === 1 ? '' : 's'}`;

                const bar = document.createElement('div');
                bar.className = 'chart-bar';
                bar.style.height = `${heightPercent}%`;

                const hourLabelEl = document.createElement('div');
                hourLabelEl.className = 'chart-day';
                hourLabelEl.textContent = hourLabel(item.HourOfDay);

                barContainer.appendChild(valueLabel);
                barContainer.appendChild(bar);
                barContainer.appendChild(hourLabelEl);
                peakHoursChart.appendChild(barContainer);
            });
        } catch (err) {
            peakHoursChart.innerHTML = '<p style="text-align:center; color:#888;">Failed to load peak hours.</p>';
            console.error(err);
        }
    }

    // ============================================================
    // Init
    // ============================================================
    async function init() {
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        loadDailySalesChart();
        loadWeeklyPerformance();
        loadPopularItems();
        loadPeakHours();
    }

    init();
});
