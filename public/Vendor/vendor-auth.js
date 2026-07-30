// Jeffy: vendor authentication for my pages (vendor-promotions.html,
// vendor-orders.html). The rest of the app's vendor login page
// (Vendor.js) is wired to Firebase, not this backend's own JWT/Vendors
// login - which already works (VendorController.LogInVendor), it's just
// never been called from any page. Rather than touch Taylon's login page,
// this is a small, self-contained login gate scoped to my own pages only,
// so my authenticateToken-protected routes (create/edit/delete promotion,
// update order status) have a real token to send.
const VENDOR_TOKEN_KEY = 'vendorAccessToken';
const VENDOR_ID_KEY = 'vendorId';

function getVendorToken() {
    return localStorage.getItem(VENDOR_TOKEN_KEY);
}

function getStoredVendorId() {
    return localStorage.getItem(VENDOR_ID_KEY);
}

function vendorAuthHeader() {
    const token = getVendorToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// Decodes the JWT payload segment to pull out the vendorID it was issued
// for. Not verifying the signature client-side - the server already does
// that on every protected request; this is just so the frontend knows
// which vendor is logged in.
// JWTs use base64url encoding (- and _ instead of + and /, no padding),
// which plain atob() doesn't handle - convert to standard base64 first.
function decodeVendorIdFromToken(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
        const payload = JSON.parse(atob(padded));
        return payload.userID || null;
    } catch (err) {
        return null;
    }
}

function clearVendorAuth() {
    localStorage.removeItem(VENDOR_TOKEN_KEY);
    localStorage.removeItem(VENDOR_ID_KEY);
}

function showVendorLoginOverlay(onSuccess) {
    if (document.getElementById('vendor-login-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'vendor-login-overlay';
    overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.5);
        display: flex; align-items: center; justify-content: center;
        z-index: 10000; font-family: Arial, sans-serif;
    `;
    overlay.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 30px; width: 320px; box-shadow: 0 8px 30px rgba(0,0,0,0.2);">
            <h2 style="margin-bottom: 6px; color: #222;">Vendor Login</h2>
            <p style="font-size: 13px; color: #666; margin-bottom: 18px;">Log in to manage promotions and orders.</p>
            <input id="vendorLoginEmail" type="email" placeholder="Email" style="width:100%; padding:10px; margin-bottom:10px; border:2px solid #ddd; border-radius:8px;">
            <input id="vendorLoginPassword" type="password" placeholder="Password" style="width:100%; padding:10px; margin-bottom:14px; border:2px solid #ddd; border-radius:8px;">
            <button id="vendorLoginSubmit" style="width:100%; padding:12px; background:#237023; color:white; border:none; border-radius:8px; font-weight:700; cursor:pointer;">Log In</button>
            <p id="vendorLoginError" style="color:#b3261e; font-size:13px; margin-top:10px; display:none;"></p>
        </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('vendorLoginSubmit').addEventListener('click', async () => {
        const vendorEmail = document.getElementById('vendorLoginEmail').value.trim();
        const vendorPassword = document.getElementById('vendorLoginPassword').value;
        const errorEl = document.getElementById('vendorLoginError');

        try {
            const res = await fetch('/Vendors/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vendorEmail, vendorPassword })
            });

            if (!res.ok) {
                throw new Error('Invalid email or password');
            }

            const { accessToken } = await res.json();
            const vendorId = decodeVendorIdFromToken(accessToken);

            localStorage.setItem(VENDOR_TOKEN_KEY, accessToken);
            if (vendorId) localStorage.setItem(VENDOR_ID_KEY, vendorId);

            overlay.remove();
            onSuccess(accessToken, vendorId);
        } catch (err) {
            errorEl.textContent = err.message;
            errorEl.style.display = 'block';
        }
    });
}

// Call this at the top of a vendor page's init. Resolves with a token,
// showing the login overlay first if none is stored yet.
function requireVendorAuth() {
    return new Promise((resolve) => {
        const existingToken = getVendorToken();
        if (existingToken) {
            resolve(existingToken);
            return;
        }
        showVendorLoginOverlay((token) => resolve(token));
    });
}
