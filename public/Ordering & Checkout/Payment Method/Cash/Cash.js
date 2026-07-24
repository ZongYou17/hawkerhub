// Load order totals when page loads
/*
window.addEventListener('DOMContentLoaded', function() {
    loadOrderTotals();
});

// Load order totals from localStorage
function loadOrderTotals() {
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));

    if (orderTotals) {
        document.getElementById('subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
        document.getElementById('serviceFee').textContent = `$${orderTotals.serviceFee.toFixed(2)}`;
        document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
        document.getElementById('exactAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
    } else {
        alert('No order found. Please add items to your cart first.');
        window.location.href = '../../Cart/Cart.html';
    }
}

// Cash Payment Form Handler
document.getElementById('cashForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));
    const customerName = localStorage.getItem('checkoutCustomerName');
    const email = localStorage.getItem('checkoutEmail');

    if (!customerName || !email) {
        alert('Missing customer details. Please go back and try again.');
        window.location.href = '../PaymentMethod.html';
        return;
    }

    const address = document.getElementById('address').value;

    localStorage.setItem('userEmail', document.getElementById('email').value);
    localStorage.setItem('paymentMethod', 'Cash on Delivery');

    alert(`Order confirmed!\n\nYour order will be delivered to:\n${address}\n\nPlease prepare exact amount: $${orderTotals.total.toFixed(2)}`);

    try {
        await submitOrder(customerName, email);
        window.location.href = '../../PaymentSucessful/Success.html?method=Cash on Delivery';
    } catch (err) {
        alert(`Order could not be placed: ${err.message}`);
    }
});
*/

// Load order totals when page loads
window.addEventListener('DOMContentLoaded', function() {
    loadOrderTotals();
    prefillCustomerDetails();
});

function loadOrderTotals() {
    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));

    if (orderTotals) {
        document.getElementById('subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
        document.getElementById('totalAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
        document.getElementById('exactAmount').textContent = `$${orderTotals.total.toFixed(2)}`;
    } else {
        alert('No order found. Please add items to your cart first.');
        window.location.href = '../../Cart/Cart.html';
    }
}

function prefillCustomerDetails() {
    document.getElementById('name').value = localStorage.getItem('checkoutCustomerName') || '';
    document.getElementById('email').value = localStorage.getItem('checkoutEmail') || '';
}

// Cash Payment Form Handler
document.getElementById('cashForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const orderTotals = JSON.parse(localStorage.getItem('orderTotals'));
    const customerName = localStorage.getItem('checkoutCustomerName');
    const email = localStorage.getItem('checkoutEmail');

    if (!customerName || !email) {
        alert('Missing customer details. Please go back and try again.');
        window.location.href = '../PaymentMethod.html';
        return;
    }

    try {
        await submitOrder(customerName, email);
        window.location.href = '../../PaymentSucessful/Success.html?method=Cash on Delivery';
    } catch (err) {
        alert(`Order could not be placed: ${err.message}`);
    }
});