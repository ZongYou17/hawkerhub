// Load order totals when page loads
window.addEventListener('DOMContentLoaded', function() {
    loadOrderTotals();
    prefillCustomerDetails();
});

// Load order totals from localStorage
function loadOrderTotals() {
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));

    if (orderTotals) {
        document.getElementById('subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
        document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
    } else {
        alert('No order found. Please add items to your cart first.');
        window.location.href = '../../Cart/Cart.html';
    }
}

// Fills the readonly name/email fields with what PaymentMethod.js already
// collected, so the customer sees confirmation rather than a blank form
function prefillCustomerDetails() {
    document.getElementById('name').value = localStorage.getItem('checkoutCustomerName') || '';
    document.getElementById('email').value = localStorage.getItem('checkoutEmail') || '';
}

// PayNow Form Handler
document.getElementById('payNowForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const payNowId = document.getElementById('payNowId').value.trim();

    if (!payNowId) {
        alert('Please enter your PayNow Mobile/UEN/VPA');
        return;
    }

    const customerName = localStorage.getItem('checkoutCustomerName');
    const email = localStorage.getItem('checkoutEmail');

    if (!customerName || !email) {
        alert('Missing customer details. Please go back and try again.');
        window.location.href = '../PaymentMethod.html';
        return;
    }

    try {
        await submitOrder(customerName, email);
        window.location.href = '../../PaymentSucessful/Success.html?method=PayNow';
    } catch (err) {
        alert(`Payment could not be completed: ${err.message}`);
    }
});