document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // Same convention as vendor-menu.js: STALL_ID comes from ?stallId= in
    // the URL, falling back to the first stall. There's no real vendor
    // auth wired up anywhere in this app yet (no VendorID is stored after
    // login), so VENDOR_ID follows the same pattern via ?vendorId=,
    // falling back to the first vendor returned by GET /Vendors.
    // ============================================================
    const API_BASE = '';
    let STALL_ID = null;
    let VENDOR_ID = null;
    let menuItems = [];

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

    async function resolveVendorId() {
        // Jeffy: prefer the actually-logged-in vendor over the old
        // guess-from-URL/first-vendor fallback, now that real login exists
        const authedVendorId = getStoredVendorId();
        if (authedVendorId) return Number(authedVendorId);

        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get('vendorId');
        if (fromUrl) return Number(fromUrl);

        const res = await fetch(`${API_BASE}/Vendors`);
        const json = await res.json();
        const vendors = json.data || json || [];
        if (vendors.length === 0) throw new Error('No vendors found in the database');
        return vendors[0].VendorID || vendors[0].vendorId || vendors[0].id;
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

    // ============================================================
    // Nav highlighting - preserve query params when switching pages so
    // stallId/vendorId keep flowing through, same as other vendor pages
    // ============================================================
    const params = new URLSearchParams(window.location.search);
    document.querySelectorAll('.nav-link').forEach(link => {
        const url = new URL(link.href);
        params.forEach((value, key) => url.searchParams.set(key, value));
        link.href = url.toString();
    });

    // ============================================================
    // DOM elements
    // ============================================================
    const menuItemSelect = document.getElementById('menuItemSelect');
    const promoForm = document.getElementById('promoForm');
    const formMessage = document.getElementById('formMessage');
    const promoList = document.getElementById('promoList');

    // ============================================================
    // Data loading
    // ============================================================
    async function loadMenuItems() {
        const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/menu-items`);
        const json = await res.json();
        menuItems = json.data || [];

        menuItemSelect.innerHTML = menuItems
            .map(item => `<option value="${item.MenuItemID}">${item.ItemName} ($${Number(item.Price).toFixed(2)})</option>`)
            .join('');
    }

    async function loadPromotions() {
        const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/promotions`);
        const json = await res.json();
        renderPromotions(json.data || []);
    }

    // ============================================================
    // Rendering
    // ============================================================
    const PROMO_LABELS = { '1FOR1': '1-for-1', '10PCT': '10% Off', '20PCT': '20% Off' };

    function renderPromotions(promotions) {
        if (promotions.length === 0) {
            promoList.innerHTML = '<div class="empty-state">No promotions yet. Add one above.</div>';
            return;
        }

        promoList.innerHTML = promotions.map(promo => `
            <div class="promo-card ${promo.IsActive ? '' : 'inactive'}" data-id="${promo.PromotionID}">
                <div>
                    <div class="promo-item-name">${promo.ItemName}</div>
                    <div class="promo-preview">
                        <span class="promo-badge">${PROMO_LABELS[promo.PromoType] || promo.PromoType}</span>
                        ${promo.IsActive ? 'Active' : 'Inactive'}
                        ${promo.EndDate ? ` &middot; ends ${new Date(promo.EndDate).toLocaleDateString()}` : ''}
                    </div>
                </div>
                <div class="promo-actions">
                    <button class="toggle-btn" data-id="${promo.PromotionID}" data-active="${promo.IsActive}">
                        ${promo.IsActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button class="delete-btn" data-id="${promo.PromotionID}">Delete</button>
                </div>
            </div>
        `).join('');
    }

    // ============================================================
    // Form submit - create promotion
    // ============================================================
    promoForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        formMessage.className = 'form-message';
        formMessage.textContent = '';

        const menuItemId = Number(menuItemSelect.value);
        const promoType = document.getElementById('promoTypeSelect').value;
        const endDateRaw = document.getElementById('endDateInput').value;

        try {
            const res = await fetch(`${API_BASE}/promotions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...vendorAuthHeader() },
                body: JSON.stringify({
                    menuItemId,
                    vendorId: VENDOR_ID,
                    promoType,
                    endDate: endDateRaw ? new Date(endDateRaw).toISOString() : undefined
                })
            });
            const json = await res.json();

            if (res.status === 401 || res.status === 403) {
                throw new Error('Your vendor session expired - please log in again.');
            }
            if (!res.ok || !json.success) {
                throw new Error(json.message || 'Failed to create promotion');
            }

            formMessage.className = 'form-message success';
            formMessage.textContent = 'Promotion added!';
            promoForm.reset();
            await loadPromotions();
        } catch (err) {
            formMessage.className = 'form-message error';
            formMessage.textContent = err.message;
        }
    });

    // ============================================================
    // Toggle / delete actions (event delegation)
    // ============================================================
    promoList.addEventListener('click', async function (e) {
        const toggleBtn = e.target.closest('.toggle-btn');
        const deleteBtn = e.target.closest('.delete-btn');

        if (toggleBtn) {
            const id = toggleBtn.dataset.id;
            const currentlyActive = toggleBtn.dataset.active === 'true';
            await fetch(`${API_BASE}/promotions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...vendorAuthHeader() },
                body: JSON.stringify({ isActive: !currentlyActive })
            });
            await loadPromotions();
        }

        if (deleteBtn) {
            const id = deleteBtn.dataset.id;
            if (!confirm('Delete this promotion?')) return;
            await fetch(`${API_BASE}/promotions/${id}`, { method: 'DELETE', headers: vendorAuthHeader() });
            await loadPromotions();
        }
    });

    // ============================================================
    // Init
    // ============================================================
    (async function init() {
        try {
            await requireVendorAuth();
            STALL_ID = await resolveStallId();
            VENDOR_ID = await resolveVendorId();
            await populateStallHeader(STALL_ID);
            await loadMenuItems();
            await loadPromotions();
        } catch (err) {
            console.error('Failed to initialise promotions page', err);
        }
    })();
});
