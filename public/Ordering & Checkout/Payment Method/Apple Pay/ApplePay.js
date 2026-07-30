// Load order totals when page loads
window.addEventListener('DOMContentLoaded', function() {
    loadOrderTotals();
});

// Load order totals from localStorage
function loadOrderTotals() {
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));

    if (orderTotals) {
        document.getElementById('subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
<<<<<<< HEAD
        document.getElementById('serviceFee').textContent = `$${orderTotals.serviceFee.toFixed(2)}`;
=======
>>>>>>> main
        document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
    } else {
        alert('No order found. Please add items to your cart first.');
        window.location.href = '../../Cart/Cart.html';
    }
}

// Apple Pay Form Handler
document.getElementById('applePayForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const customerName = localStorage.getItem('checkoutCustomerName');
    const email = localStorage.getItem('checkoutEmail');

    if (!customerName || !email) {
        alert('Missing customer details. Please go back and try again.');
        window.location.href = '../PaymentMethod.html';
        return;
    }

    localStorage.setItem('userEmail', document.getElementById('email').value);
    localStorage.setItem('paymentMethod', 'Apple Pay');

    alert('Redirecting to Apple Pay authentication...\n\nPlease use Touch ID or Face ID to complete the payment.');

    try {
        await submitOrder(customerName, email);
        window.location.href = '../../PaymentSucessful/Success.html?method=Apple Pay';
    } catch (err) {
        alert(`Payment could not be completed: ${err.message}`);
    }
});