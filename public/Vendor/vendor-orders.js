document.addEventListener('DOMContentLoaded', function () {
    const API_BASE = '';
    const POLL_INTERVAL_MS = 5000; // near real-time, matches the tracking feature's polling design
    let STALL_ID = null;

    const NEXT_STATUS = {
        'Pending': 'Preparing',
        'Preparing': 'Ready',
        'Ready': 'Completed'
    };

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
});
