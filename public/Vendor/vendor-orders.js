document.addEventListener('DOMContentLoaded', function () {
    const API_BASE = '';
<<<<<<< HEAD
    const POLL_INTERVAL_MS = 5000; // near real-time, matches the tracking feature's polling design
    let STALL_ID = null;

    const NEXT_STATUS = {
        'Pending': 'Preparing',
        'Preparing': 'Ready',
        'Ready': 'Completed'
    };

=======
    let STALL_ID = null;

>>>>>>> main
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

<<<<<<< HEAD
    // Preserve query params across nav links, same as vendor-promotions.js
    const params = new URLSearchParams(window.location.search);
    document.querySelectorAll('.nav-link').forEach(link => {
        const url = new URL(link.href);
        params.forEach((value, key) => url.searchParams.set(key, value));
        link.href = url.toString();
    });

    const container = document.getElementById('ordersContainer');

    async function loadOrders() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/orders/active`);
            const json = await res.json();
            renderOrders(json.data || []);
        } catch (err) {
            console.error('Failed to load active orders', err);
        }
    }

    function renderOrders(orders) {
        if (orders.length === 0) {
            container.innerHTML = '<div class="empty-state">No active orders right now.</div>';
            return;
        }

        container.innerHTML = orders.map(order => {
            const itemsHtml = order.items.map(i => `<li>${i.ItemName} x${i.Quantity}</li>`).join('');
            const nextStatus = NEXT_STATUS[order.OrderStatus];

            const advanceButtonHtml = nextStatus
                ? `<button class="advance-btn" data-order-id="${order.OrderID}" data-next-status="${nextStatus}">
                       Mark as ${nextStatus}
                   </button>`
                : '';

            const cancelButtonHtml = order.OrderStatus === 'Pending'
                ? `<button class="cancel-btn" data-order-id="${order.OrderID}" data-next-status="Cancelled">Cancel</button>`
                : '';

            return `
                <div class="order-card">
                    <div class="order-card-header">
                        <div>
                            <div class="order-id">Order #${order.OrderID} - ${order.CustomerName}</div>
                            <div class="order-meta">${new Date(order.OrderDateTime).toLocaleString()} &middot; $${Number(order.TotalAmount).toFixed(2)}</div>
                        </div>
                        <span class="status-badge ${order.OrderStatus.toLowerCase()}">${order.OrderStatus}</span>
                    </div>
                    <ul class="order-items">${itemsHtml}</ul>
                    <div class="order-actions">
                        ${advanceButtonHtml}
                        ${cancelButtonHtml}
                    </div>
                </div>
            `;
        }).join('');
    }

    container.addEventListener('click', async function (e) {
        const btn = e.target.closest('button[data-order-id]');
        if (!btn) return;

        const orderId = btn.dataset.orderId;
        const nextStatus = btn.dataset.nextStatus;

        try {
            const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...vendorAuthHeader() },
                body: JSON.stringify({ status: nextStatus })
            });
            if (res.status === 401 || res.status === 403) {
                throw new Error('Your vendor session expired - please log in again.');
            }
            if (!res.ok) {
                const json = await res.json();
                throw new Error(json.error || 'Failed to update order status');
            }
            await loadOrders();
        } catch (err) {
            alert(err.message);
        }
    });

    (async function init() {
        try {
            await requireVendorAuth();
            STALL_ID = await resolveStallId();
            await populateStallHeader(STALL_ID);
            await loadOrders();
            setInterval(loadOrders, POLL_INTERVAL_MS);
        } catch (err) {
            console.error('Failed to initialise orders page', err);
        }
    })();
=======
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

    // Renders an order's line items as a bulleted list, one item per line,
    // with the quantity bolded:
    // • 3x Rice
    // • 2x Soup
    function formatItems(items) {
        if (!items || items.length === 0) return '-';
        return `<ul style="margin:0; padding-left:18px;">${items
            .map(i => `<li><strong>${i.Quantity}x</strong> ${escapeHtml(i.ItemName)}</li>`)
            .join('')}</ul>`;
    }

    const STATUS_CLASS = {
        Pending: 'status-pending',
        Preparing: 'status-preparing',
        Ready: 'status-ready',
        Completed: 'status-completed',
        Cancelled: 'status-cancelled',
    };

    // Statuses a vendor is allowed to move an order INTO.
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
                    <span class="order-col order-col-items">Order</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-total">Total</span>
                    <span class="order-record-divider"></span>
                    <span class="order-col order-col-status">Status</span>
                </li>
                ${orders.map(o => `
                    <li class="order-record" data-order-id="${o.OrderID}">
                        <span class="order-col order-col-id">${o.OrderID}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-customer">${escapeHtml(o.CustomerName)}<br><small style="color:#888;">${formatDateTime(o.OrderDateTime)}</small></span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-items">${formatItems(o.Items)}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-total">${formatMoney(o.TotalAmount)}</span>
                        <span class="order-record-divider"></span>
                        <span class="order-col order-col-status">
                            ${buildStatusHtml(o)}
                        </span>
                    </li>
                `).join('')}
            `;

            orders.forEach(o => {
                const li = ordersList.querySelector(`li[data-order-id="${o.OrderID}"]`);
                if (!li) return;

                const select = li.querySelector('.status-select');
                if (select) {
                    // Set initial badge colour to match the order's current status
                    select.classList.add(STATUS_CLASS[o.OrderStatus] || '');
                    select.addEventListener('change', () => {
                        // Optimistic recolour immediately on selection
                        Object.values(STATUS_CLASS).forEach(c => select.classList.remove(c));
                        select.classList.add(STATUS_CLASS[select.value] || '');
                        updateStatus(o.OrderID, select.value);
                    });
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

    // The Status column itself is now the control - no separate Action column.
    // - Pending/Preparing/Ready: a dropdown styled as the coloured status badge,
    //   letting the vendor pick the next stage directly from the status itself.
    // - Completed: a plain static badge, nothing left to change.
    // - Cancelled: a plain static badge, plus the Refund button (or "Refunded"
    //   label) stacked underneath it, since there's no Action column anymore.
    function buildStatusHtml(order) {
        if (order.OrderStatus === 'Cancelled') {
            const belowHtml = order.IsRefunded
                ? '<span class="refunded-label">Refunded</span>'
                : '<button class="refund-button">Refund</button>';
            return `
                <span class="status-wrapper">
                    <span class="status-badge status-cancelled">Cancelled</span>
                    ${belowHtml}
                </span>
            `;
        }

        if (order.OrderStatus === 'Completed') {
            return `<span class="status-badge status-completed">Completed</span>`;
        }

        // Pending, Preparing, Ready - vendor can progress the status directly
        // from this dropdown. Current status is always shown as the first
        // (selected) option, even if it's "Pending" which isn't itself a
        // choice the vendor can move back into.
        const allOptions = [order.OrderStatus, ...VENDOR_STATUSES.filter(s => s !== order.OrderStatus)];
        const seen = new Set();
        const optionsHtml = allOptions
            .filter(s => (seen.has(s) ? false : seen.add(s)))
            .map(s => `<option value="${s}" ${s === order.OrderStatus ? 'selected' : ''}>${s}</option>`)
            .join('');

        return `<select class="status-select">${optionsHtml}</select>`;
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
>>>>>>> main
});
