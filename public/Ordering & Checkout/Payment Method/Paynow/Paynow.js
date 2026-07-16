// Load order totals when page loads
window.addEventListener('DOMContentLoaded', function() {
    loadOrderTotals();
    console.log('QR Code generated for PayNow payment');
});

// Load order totals from localStorage
function loadOrderTotals() {
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));

    if (orderTotals) {
        document.getElementById('subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
        document.getElementById('serviceFee').textContent = `$${orderTotals.serviceFee.toFixed(2)}`;
        document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
    } else {
        alert('No order found. Please add items to your cart first.');
        window.location.href = '../../Cart/Cart.html';
    }
}

// PayNow Form Handler
document.getElementById('payNowForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const customerName = localStorage.getItem('checkoutCustomerName');
    const email = localStorage.getItem('checkoutEmail');

    if (!customerName || !email) {
        alert('Missing customer details. Please go back and try again.');
        window.location.href = '../PaymentMethod.html';
        return;
    }

    localStorage.setItem('userEmail', document.getElementById('email').value);
    localStorage.setItem('paymentMethod', 'PayNow');

    alert('Processing PayNow payment...\n\nPlease complete the payment on your banking app.');

    try {
        await submitOrder(customerName, email);
        window.location.href = '../../PaymentSucessful/Success.html?method=PayNow';
    } catch (err) {
        alert(`Payment could not be completed: ${err.message}`);
    }
});