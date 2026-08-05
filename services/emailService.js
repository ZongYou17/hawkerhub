const sgMail = require("@sendgrid/mail");

console.log("SendGrid key loaded:", !!process.env.SENDGRID_API_KEY);
console.log("From email:", process.env.SENDGRID_FROM_EMAIL);

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendOrderReceipt(customerEmail, customerName, ordersData) {
    // build up the html for each stall's order one by one
    let orderBlocks = "";
    for (let i = 0; i < ordersData.length; i++) {
        const order = ordersData[i];

        let itemLines = "";
        for (const item of order.items) {
            itemLines += `${item.itemName} x${item.quantity} - $${item.subtotal.toFixed(2)}<br>`;
        }

        orderBlocks += `<p><strong>Stall ${order.stallId}</strong><br>
            ${itemLines}
            <strong>Subtotal: $${order.totalAmount.toFixed(2)}</strong></p>`;

        // separate each stall's order with a line, but not after the last one
        if (i < ordersData.length - 1) {
            orderBlocks += "<hr>";
        }
    }

    const msg = {
        to: customerEmail,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: "Your hawkerDB Order Receipt",
        html: `<h2>Thanks for your order, ${customerName}!</h2>${orderBlocks}`
    };

    await sgMail.send(msg);
}

async function sendEmailVerify(customerEmail, customerName, vCode) {
    const codesent = `<p><strong>Verifcation Code</strong><br>
    <h3>${vCode}</h3>`;
    const msg = {
        to: customerEmail,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: "Your HawkerHub Account Verification Code",
        html: `<h2>Here's Your Verification Code, ${customerName}</h2>
        <p>In the event you didn't send this. Please ignore this Email</p><br>${codesent}`
    }

    await sgMail.send(msg);
}

module.exports = { 
    sendOrderReceipt,
    sendEmailVerify,
};