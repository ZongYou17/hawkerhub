// Populates the success page with real order data - reads:
// - ?method= query param (set by each payment page's redirect, e.g. ApplePay.js)
// - checkoutEmail (set by PaymentMethod.js)
// - orderTotals (set by Cart.js's updateOrderSummary)
// - myOrderIds (set by api.js's submitOrder, after a successful checkout)
document.addEventListener('DOMContentLoaded', function () {
    displayOrderDetails();
    startOrderCountdown();
});

async function displayOrderDetails() {
    const authToken = localStorage.getItem('accessToken'); // set by login flow, once it exists
    const user = await getTokenUser(authToken);
    const role = user.role;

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

    if (role != "Guest") {
        // Patron and Vendors don't use this
        sessionStorage.removeItem('myOrderIds');
    }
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

        if (orderTotals.discount > 0) {
            document.getElementById('successDiscount').textContent = `-$${orderTotals.discount.toFixed(2)}`;
            document.getElementById('successDiscountRow').style.display = 'flex';
        }
    }
}

// Jeffy: order tracking - a 15-min countdown starts the moment the order is
// confirmed. readyBy comes from the server (Orders.ReadyBy, a computed
// column = OrderDateTime + 15min) so a page refresh or a slow browser clock
// can't throw the timer off - we always recompute from the real deadline.
function startOrderCountdown() {
    const orders = JSON.parse(localStorage.getItem('lastOrderDetails')) || [];
    const latestOrder = orders.length > 0 ? orders[orders.length - 1] : null;

    const countdownEl = document.getElementById('orderCountdown');
    const readyByEl = document.getElementById('readyByTime');
    if (!countdownEl || !readyByEl) return;

    // Fall back to "now + 15 min" if we don't have a server readyBy (e.g.
    // page reached directly without a fresh checkout)
    const readyByTime = latestOrder && latestOrder.readyBy
        ? new Date(latestOrder.readyBy)
        : new Date(Date.now() + 15 * 60 * 1000);

    readyByEl.textContent = readyByTime.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' });

    function tick() {
        const msLeft = readyByTime.getTime() - Date.now();
        if (msLeft <= 0) {
            countdownEl.textContent = 'Ready!';
            clearInterval(intervalId);
            return;
        }
        const minutes = Math.floor(msLeft / 60000);
        const seconds = Math.floor((msLeft % 60000) / 1000);
        countdownEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    tick();
    const intervalId = setInterval(tick, 1000);
}