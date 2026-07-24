// Populates the success page with real order data - reads:
// - ?method= query param (set by each payment page's redirect, e.g. ApplePay.js)
// - checkoutEmail (set by PaymentMethod.js)
// - orderTotals (set by Cart.js's updateOrderSummary)
// - myOrderIds (set by api.js's submitOrder, after a successful checkout)
document.addEventListener('DOMContentLoaded', function () {
    displayOrderDetails();
});

function displayOrderDetails() {
    // Payment method - from the URL query string, e.g. Success.html?method=Apple Pay
    const urlParams = new URLSearchParams(window.location.search);
    const method = urlParams.get('method') || 'Unknown';
    document.getElementById('paymentMethod').textContent = method;

    // Order number - use the most recent order ID from this checkout
    const orderIds = JSON.parse(sessionStorage.getItem('myOrderIds')) || [];
    const latestOrderId = orderIds.length > 0 ? orderIds[orderIds.length - 1] : null;
    document.getElementById('orderNumber').textContent = latestOrderId
        ? `#ORD-${latestOrderId}`
        : 'N/A';

    // Date & time - current time, since this page loads right after checkout completes
    const now = new Date();
    document.getElementById('dateTime').textContent = now.toLocaleString('en-SG', {
        year: 'numeric', month: 'short', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
    });

    // Email - set by PaymentMethod.js before redirecting to the payment sub-page
    const email = localStorage.getItem('checkoutEmail') || 'N/A';
    document.getElementById('email').textContent = email;

    // Order totals - set by Cart.js right before checkout began
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));
    if (orderTotals) {
        document.getElementById('successSubtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
        document.getElementById('successTotal').textContent = `$${orderTotals.total.toFixed(2)}`;
    }
}