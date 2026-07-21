const sgMail = require("@sendgrid/mail");

console.log("SendGrid key loaded:", !!process.env.SENDGRID_API_KEY);
console.log("From email:", process.env.SENDGRID_FROM_EMAIL);

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendOrderReceipt(customerEmail, customerName, ordersData) {
    const orderBlocks = ordersData.map(order => {
        const itemLines = order.items.map(i =>
            `${i.itemName} x${i.quantity} - $${i.subtotal.toFixed(2)}`
        ).join("<br>");
        return `<p><strong>Stall ${order.stallId}</strong><br>${itemLines}<br>
                <strong>Subtotal: $${order.totalAmount.toFixed(2)}</strong></p>`;
    }).join("<hr>");

    const msg = {
        to: customerEmail,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: "Your hawkerDB Order Receipt",
        html: `<h2>Thanks for your order, ${customerName}!</h2>${orderBlocks}`
    };

    await sgMail.send(msg);
}

module.exports = { sendOrderReceipt };