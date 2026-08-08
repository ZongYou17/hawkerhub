document.addEventListener('DOMContentLoaded', function () {
    const API_BASE = '';
    const POLL_INTERVAL_MS = 5000; // near real-time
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
            if (nameEl) nameEl.textContent = stall.StallName || stall.stallName || 'Stall';
            if (locationEl) locationEl.textContent = stall.HawkerCentreName || stall.Location || '';
        } catch (err) {
            console.error('Failed to load stall header info', err);
        }
    }

    // Preserve query params across nav links (same as vendor-promotions.js),
    // and highlight the current page's nav link, same as every other vendor page.
    const params = new URLSearchParams(window.location.search);
    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link').forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.style.background = '#0066cc';
            link.style.color = 'white';
            link.style.borderColor = '#0066cc';
        }
        const url = new URL(link.href);
        params.forEach((value, key) => url.searchParams.set(key, value));
        link.href = url.toString();
    });

    const activeOrdersList = document.getElementById('activeOrdersList');
    const orderHistoryList = document.getElementById('orderHistoryList');

    // Cancelled orders stay in Active until the vendor actually processes
    // the refund - Order History is only for orders that reached a truly
    // final, settled state (Completed or Refunded).
    const ACTIVE_STATUSES = ['Pending', 'Preparing', 'Ready', 'Cancelled'];
    const STATUS_CLASS = {
        Pending: 'status-pending',
        Preparing: 'status-preparing',
        Ready: 'status-ready',
        Completed: 'status-completed',
        Cancelled: 'status-cancelled',
        Refunded: 'status-refunded',
    };

    // Statuses a vendor is allowed to move an order INTO via the dropdown.
    // Cancelled/Refunded are deliberately excluded - only the patron can
    // cancel their own order (while it's still Pending), and "Refunded"
    // only ever happens through the dedicated Refund button/action below.
    const VENDOR_STATUSES = ['Preparing', 'Ready', 'Completed'];

    function formatMoney(amount) {
        return `$${Number(amount).toFixed(2)}`;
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

    function columnsHeaderHtml() {
        return `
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
        `;
    }

    // Active order rows:
    // - Pending / Preparing / Ready: a dropdown the vendor uses to advance
    //   the order forward.
    // - Cancelled: a static badge plus a Refund button underneath - this
    //   is the vendor's only way to move it out of Active, into History.
    function buildActiveStatusHtml(order) {
        if (order.OrderStatus === 'Cancelled') {
            return `
                <span class="status-wrapper">
                    <span class="status-badge status-cancelled">Cancelled</span>
                    <button class="refund-button" data-order-id="${order.OrderID}">Refund</button>
                </span>
            `;
        }

        const allOptions = [order.OrderStatus, ...VENDOR_STATUSES.filter(s => s !== order.OrderStatus)];
        const seen = new Set();
        const optionsHtml = allOptions
            .filter(s => (seen.has(s) ? false : seen.add(s)))
            .map(s => `<option value="${s}" ${s === order.OrderStatus ? 'selected' : ''}>${s}</option>`)
            .join('');

        return `<select class="status-select ${STATUS_CLASS[order.OrderStatus] || ''}" data-order-id="${order.OrderID}">${optionsHtml}</select>`;
    }

    // History order rows: Completed or Refunded - both final, both just a
    // plain static badge, nothing left for the vendor to do.
    function buildHistoryStatusHtml(order) {
        return `<span class="status-badge ${STATUS_CLASS[order.OrderStatus] || ''}">${order.OrderStatus}</span>`;
    }

    function buildRow(order, statusHtml) {
        return `
            <li class="order-record" data-order-id="${order.OrderID}">
                <span class="order-col order-col-id">${order.OrderID}</span>
                <span class="order-record-divider"></span>
                <span class="order-col order-col-customer">${escapeHtml(order.CustomerName)}<br><small style="color:#888;">${formatDateTime(order.OrderDateTime)}</small></span>
                <span class="order-record-divider"></span>
                <span class="order-col order-col-items">${formatItems(order.Items)}</span>
                <span class="order-record-divider"></span>
                <span class="order-col order-col-total">${formatMoney(order.TotalAmount)}</span>
                <span class="order-record-divider"></span>
                <span class="order-col order-col-status">${statusHtml}</span>
            </li>
        `;
    }

    async function loadOrders() {
        try {
            const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/orders/incoming`, { headers: authHeaders() });
            const json = await res.json();
            const orders = json.data || [];

            const active = orders.filter(o => ACTIVE_STATUSES.includes(o.OrderStatus));
            const history = orders.filter(o => !ACTIVE_STATUSES.includes(o.OrderStatus));

            renderActiveOrders(active);
            renderOrderHistory(history);
        } catch (err) {
            activeOrdersList.innerHTML = '<li class="order-record empty-state">Failed to load orders.</li>';
            orderHistoryList.innerHTML = '<li class="order-record empty-state">Failed to load order history.</li>';
            console.error(err);
        }
    }

    function renderActiveOrders(orders) {
        if (orders.length === 0) {
            activeOrdersList.innerHTML = '<li class="order-record empty-state">No active orders right now.</li>';
            return;
        }
        activeOrdersList.innerHTML = columnsHeaderHtml() + orders.map(o => buildRow(o, buildActiveStatusHtml(o))).join('');

        activeOrdersList.querySelectorAll('.status-select').forEach(select => {
            select.addEventListener('change', () => {
                Object.values(STATUS_CLASS).forEach(c => select.classList.remove(c));
                select.classList.add(STATUS_CLASS[select.value] || '');
                updateStatus(select.dataset.orderId, select.value);
            });
        });

        activeOrdersList.querySelectorAll('.refund-button').forEach(btn => {
            btn.addEventListener('click', () => processRefund(btn.dataset.orderId));
        });
    }

    function renderOrderHistory(orders) {
        if (orders.length === 0) {
            orderHistoryList.innerHTML = '<li class="order-record empty-state">No order history yet.</li>';
            return;
        }
        orderHistoryList.innerHTML = orders.map(o => buildRow(o, buildHistoryStatusHtml(o))).join('');
    }

    async function updateStatus(orderId, status) {
        try {
            const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    authorization: 'Bearer ' + localStorage.getItem('vendorAccessToken'),
                },
                body: JSON.stringify({ status }),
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
            console.error(err);
        }
    }

    async function processRefund(orderId) {
        if (!confirm('Process refund for this cancelled order? This will remove it from your sales figures.')) return;
        try {
            const res = await fetch(`${API_BASE}/orders/${orderId}/refund`, { method: 'POST', headers: authHeaders() });
            if (!res.ok) {
                const json = await res.json().catch(() => ({}));
                throw new Error(json.error || json.message || 'Failed to process refund');
            }
            await loadOrders();
        } catch (err) {
            alert(err.message);
            console.error(err);
        }
    }

    async function init() {
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadOrders();
        setInterval(loadOrders, POLL_INTERVAL_MS);
    }

    init().catch(err => console.error('Failed to initialise orders page', err));
});
