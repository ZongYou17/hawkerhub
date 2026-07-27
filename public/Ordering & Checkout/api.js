// Shared API helper — include this script BEFORE your page-specific JS
// e.g. <script src="../api.js"></script> then <script src="SelectStall.js"></script>
 
async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
 
    const data = await res.json();
 
    if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
    }
 
    return data;
}

// Shared checkout call - used by every payment method's confirm handler.
// Reads the cart from localStorage, builds the API payload, submits it,
// and clears the cart on success. Throws on failure so callers can alert().
async function submitOrder(customerName, email) {
    const cart = JSON.parse(localStorage.getItem('hawkerCart')) || [];
 
    if (cart.length === 0) {
        throw new Error('Your cart is empty');
    }
 
    const payload = {
        customerName,
        customerEmail: email,
        items: cart.map(item => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity
        }))
    };
 
    const result = await apiRequest('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(payload)
    });

    const newOrderIds = result.orders.map(o => o.orderId);
    const existingIds = JSON.parse(sessionStorage.getItem('myOrderIds')) || [];

    sessionStorage.setItem('myOrderIds', JSON.stringify([...existingIds, ...newOrderIds]));
    localStorage.removeItem('hawkerCart');
 
    return result;
}