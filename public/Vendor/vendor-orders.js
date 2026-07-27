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
            if (nameEl) nameEl.textContent = stall.StallName || stall.stallName || 'Stall';
            if (locationEl) locationEl.textContent = stall.HawkerCentreName || stall.Location || '';
        } catch (err) {
            console.error('Failed to load stall header info', err);
        }
    }

    // Nav highlighting
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === 'vendor-orders.html') {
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

    const ordersList = document.getElementById('ordersList');
    const refundsList = document.getElementById('refundsList');

    function formatMoney(amount) {
        return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }

    function formatDateTime(dateStr) {
        return new Date(dateStr).toLocaleString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    const STATUS_CLASS = {
        Pending: 'status-pending',
        Preparing: 'status-preparing',
        Ready: 'status-ready',
        Completed: 'status-completed',
        Cancelled: 'status-cancelled',
    };

    const VENDOR_STATUSES = ['Preparing', 'Ready', 'Completed'];

    async function loadOrders() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/orders/incoming`);
            const json = await res.json();
            const orders = json.data || [];

            if (orders.length === 0) {
                ordersList.innerHTML = '<li class="order-record">No orders yet.</li>';
                return;
            }

            ordersList.innerHTML = `
                <li class="order-record order-record-columns-header">
                    <span class="order-col order-col-id">Order ID</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-customer">Customer</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-total">Total</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-status">Status</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-action">Action</span>
                </li>
                ${orders.map(o => `
                    <li class="order-record" data-order-id="${o.OrderID}">
                        <span class="order-col order-col-id">${o.OrderID}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-customer">${escapeHtml(o.CustomerName)}<br><small style="color:#888;">${formatDateTime(o.OrderDateTime)}</small></span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-total">${formatMoney(o.TotalAmount)}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-status">
                            <span class="status-badge ${STATUS_CLASS[o.OrderStatus] || ''}">${o.OrderStatus}</span>
                        </span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-action">
                            ${buildActionHtml(o)}
                        </span>
                    </li>
                `).join('')}
            `;

            orders.forEach(o => {
                const li = ordersList.querySelector(`li[data-order-id="${o.OrderID}"]`);
                if (!li) return;

                const select = li.querySelector('.status-select');
                if (select) {
                    select.addEventListener('change', () => updateStatus(o.OrderID, select.value));
                }

                const refundBtn = li.querySelector('.refund-button');
                if (refundBtn) {
                    refundBtn.addEventListener('click', () => processRefund(o.OrderID));
                }
            });
        } catch (err) {
            ordersList.innerHTML = '<li class="order-record">Failed to load orders.</li>';
            console.error(err);
        }
    }

    function buildActionHtml(order) {
        if (order.OrderStatus === 'Cancelled') {
            if (order.IsRefunded) {
                return '<span class="refunded-label">Refunded</span>';
            }
            return '<button class="refund-button">Refund</button>';
        }

        if (order.OrderStatus === 'Completed') {
            return '-';
        }

        // Pending, Preparing, Ready - vendor can progress the status
        const options = VENDOR_STATUSES.map(s =>
            `<option value="${s}" ${s === order.OrderStatus ? 'selected' : ''}>${s}</option>`
        ).join('');

        return `<select class="status-select"><option value="" disabled ${!VENDOR_STATUSES.includes(order.OrderStatus) ? 'selected' : ''}>Update status...</option>${options}</select>`;
    }

    async function updateStatus(orderId, status) {
        try {
            await fetch(`${API_BASE}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            await loadOrders();
        } catch (err) {
            alert('Failed to update order status.');
            console.error(err);
        }
    }

    async function processRefund(orderId) {
        if (!confirm('Process refund for this cancelled order? This will remove it from your sales figures.')) return;
        try {
            await fetch(`${API_BASE}/orders/${orderId}/refund`, { method: 'POST' });
            await loadOrders();
            await loadRefunds();
        } catch (err) {
            alert('Failed to process refund.');
            console.error(err);
        }
    }

    async function loadRefunds() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/refunds`);
            const json = await res.json();
            const refunds = json.data || [];

            if (refunds.length === 0) {
                refundsList.innerHTML = '<li class="order-record">No refunds yet.</li>';
                return;
            }

            refundsList.innerHTML = `
                <li class="order-record order-record-columns-header">
                    <span class="order-col order-col-id">Order ID</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-customer">Customer</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-total">Amount</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-status">Refunded On</span>
                </li>
                ${refunds.map(r => `
                    <li class="order-record">
                        <span class="order-col order-col-id">${r.OrderID}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-customer">${escapeHtml(r.CustomerName)}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-total">${formatMoney(r.Amount)}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-status">${formatDateTime(r.RefundDateTime)}</span>
                    </li>
                `).join('')}
            `;
        } catch (err) {
            refundsList.innerHTML = '<li class="order-record">Failed to load refunds.</li>';
            console.error(err);
        }
    }

    async function init() {
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadOrders();
        await loadRefunds();
    }

    init();
});
