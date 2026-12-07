// Shared across every vendor page. Fixes the "navigate to any tab after
// ~10 min and it just hangs on Loading..." bug: the access token expires
// after 10 minutes (see generateAccessToken in LogInValidation.js), and
// every vendor page's resolveStallId() call used to silently ignore a
// failed/expired-token response - StallID ended up undefined, and every
// fetch depending on it (menu, orders, dashboard, etc.) quietly failed
// inside a swallowed try/catch, leaving the page stuck.
//
// This version actually checks res.ok. On a 401/403 it tries once to
// silently refresh the access token (using the httpOnly refreshToken
// cookie set at login, via authServer.js's POST /token), then retries.
// Only if that refresh also fails does it send the vendor back to login.
const AUTH_BASE = 'http://localhost:4000';

// Dedicated key so a Vendor tab and a Patron tab open at the same time
// (both on http://localhost:3000, sharing the same localStorage) can't
// silently overwrite each other's token.
const VENDOR_SESSION_TOKEN_KEY = 'vendorAccessToken';

function getVendorAccessToken() {
    return localStorage.getItem(VENDOR_SESSION_TOKEN_KEY);
}

// Shared header object for every vendor-only route that now requires
// authenticateToken. Used by all 7 vendor pages instead of repeating
// this in each file.
function authHeaders() {
    return { authorization: 'Bearer ' + getVendorAccessToken() };
}

// Decodes the JWT payload segment to pull out the vendorID it was issued
// for (VendorController.LogInVendor signs { userID: vendor.VendorID, ... }).
// Not verifying the signature client-side - the server already does that
// on every protected request; this is just so the frontend knows which
// vendor is logged in, e.g. for the Promotions page's VendorID field.
// JWTs use base64url encoding (- and _ instead of + and /, no padding),
// which plain atob() doesn't handle - convert to standard base64 first.
function getVendorIdFromToken() {
    const token = getVendorAccessToken();
    if (!token) return null;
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

async function refreshVendorAccessToken() {
    try {
        const res = await fetch(`${AUTH_BASE}/token`, {
            method: 'POST',
            credentials: 'include', // required to send the httpOnly refreshToken cookie cross-origin
        });
        if (!res.ok) return null;
        // /token currently responds with the raw JWT string itself
        // (res.status(200).json(anoToken) in LogInController.js), not
        // wrapped in { accessToken: ... } - handle both shapes so this
        // doesn't silently break again if that response format changes.
        const body = await res.json();
        const accessToken = typeof body === 'string' ? body : body.accessToken;
        if (!accessToken) return null;
        localStorage.setItem(VENDOR_SESSION_TOKEN_KEY, accessToken);
        return accessToken;
    } catch (err) {
        console.error('Token refresh failed', err);
        return null;
    }
}

function redirectToVendorLogin(message) {
    localStorage.removeItem(VENDOR_SESSION_TOKEN_KEY);
    alert(message || 'Your session has expired. Please log in again.');
    window.location.href = '../User-LogIn/Vendor/Vendor-LogIn.html';
}

// Resolves the current vendor's StallID, refreshing the access token
// once and retrying if the first attempt comes back expired/invalid.
// Redirects to login only if the refresh itself fails.
async function resolveStallId() {
    const API_BASE = 'http://localhost:3000';

    async function attempt() {
        return fetch(`${API_BASE}/stalls/vendorid`, {
            headers: {
                authorization: 'Bearer ' + getVendorAccessToken(),
            },
        });
    }

    let res = await attempt();

    if (res.status === 401 || res.status === 403) {
        const newToken = await refreshVendorAccessToken();
        if (!newToken) {
            redirectToVendorLogin('Your session has expired. Please log in again.');
            throw new Error('Session expired');
        }
        res = await attempt();
    }

    // Covers the case where refresh succeeded but the retry STILL comes
    // back unauthorized - e.g. a Patron account has no vendor token to
    // refresh into, so this is a real "not a vendor" case, not just an
    // expired-token case. Without this, the page silently threw to the
    // console and stayed stuck on "Loading..." forever.
    if (res.status === 401 || res.status === 403) {
        redirectToVendorLogin('You need to be logged in as a vendor to view this page.');
        throw new Error('Not authorized as a vendor');
    }

    if (!res.ok) {
        throw new Error('Failed to resolve stall for this vendor');
    }

    const json = await res.json();
    if (!json || !json.StallID) throw new Error('No stalls found in the database');
    return json.StallID;
}
