/*
function goBack() {
  // CORRECT path based on your real folder structure
  window.location.href = "../Main-Page/MainPage.html";
}


const ordersData = [
  {
    id: "ORD-1001",
    hawker: "Maxwell Food Centre",
    stall: "Tian Tian Chicken Rice",
    items: ["Chicken Rice"],
    total: 6.5,
    status: "Completed",
    date: "2026-01-30"
  },
  {
    id: "ORD-1002",
    hawker: "Lau Pa Sat",
    stall: "Satay Stall",
    items: ["Chicken Satay", "Mutton Satay"],
    total: 12,
    status: "Completed",
    date: "2026-02-01"
  },
  {
    id: "ORD-1003",
    hawker: "Chinatown Complex",
    stall: "Roast Meat Store",
    items: ["Roast Pork Rice"],
    total: 8,
    status: "Preparing",
    date: "2026-02-02"
  },
  {
    id: "ORD-1004",
    hawker: "Tekka Centre",
    stall: "Indian Muslim Food",
    items: ["Nasi Briyani"],
    total: 7,
    status: "Completed",
    date: "2026-02-03"
  },
  {
    id: "ORD-1005",
    hawker: "Old Airport Road",
    stall: "Char Kway Teow Stall",
    items: ["Char Kway Teow"],
    total: 5.5,
    status: "Completed",
    date: "2026-02-04"
  },
  {
    id: "ORD-1006",
    hawker: "Tiong Bahru Market",
    stall: "Laksa Stall",
    items: ["Laksa"],
    total: 6,
    status: "Preparing",
    date: "2026-02-05"
  }
];

// duplicate until 15 orders
while (ordersData.length < 15) {
  const base = ordersData[ordersData.length % 6];
  ordersData.push({
    ...base,
    id: "ORD-" + (1000 + ordersData.length + 1)
  });
}

const container = document.getElementById("orderHistoryContainer");
const hawkerFilter = document.getElementById("hawkerFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");

function renderOrders() {
  let list = [...ordersData];

  if (hawkerFilter.value !== "all") {
    list = list.filter(o => o.hawker === hawkerFilter.value);
  }

  if (statusFilter.value !== "all") {
    list = list.filter(o => o.status === statusFilter.value);
  }

  list.sort((a, b) =>
    sortFilter.value === "new"
      ? new Date(b.date) - new Date(a.date)
      : new Date(a.date) - new Date(b.date)
  );

  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = `<p class="empty">No orders found.</p>`;
    return;
  }

  list.forEach(order => {
    const card = document.createElement("div");
    card.className = "order-card";
    card.innerHTML = `
      <h3>${order.stall}</h3>
      <p><strong>Order ID:</strong> ${order.id}</p>
      <p><strong>Hawker:</strong> ${order.hawker}</p>
      <p><strong>Items:</strong> ${order.items.join(", ")}</p>
      <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
      <p><strong>Status:</strong>
        <span class="status ${order.status.toLowerCase()}">
          ${order.status}
        </span>
      </p>
      <p><strong>Date:</strong> ${order.date}</p>
    `;
    container.appendChild(card);
  });
}

hawkerFilter.onchange = renderOrders;
statusFilter.onchange = renderOrders;
sortFilter.onchange = renderOrders;

document.getElementById("clearOrders").onclick = () => {
  if (confirm("Clear all order history?")) {
    ordersData.length = 0;
    renderOrders();
  }
};

renderOrders();
*/

function goBack() {
  window.location.href = "../Main-Page/MainPage.html";
}

let ordersData = [];

const container = document.getElementById("orderHistoryContainer");
const hawkerFilter = document.getElementById("hawkerFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");

/*async function loadOrderHistory() {
  const authToken = localStorage.getItem('accessToken'); // set by login flow, once it exists
  const user = await getTokenUser(authToken);
  const role = user.role;
  try {
    let rawOrders;

    if (role != "Guest") {
      const response = await fetch('/orders/my-history', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!response.ok) throw new Error('Failed to fetch order history');
      rawOrders = await response.json();
    } else {
      const orderIds = JSON.parse(sessionStorage.getItem('myOrderIds')) || [];
      if (orderIds.length === 0) {
        container.innerHTML = `<p class="empty">You haven't placed any orders yet.</p>`;
        return;
      }
      const response = await fetch(`/orders/history?orderIds=${orderIds.join(',')}`);
      if (!response.ok) throw new Error('Failed to fetch order history');
      rawOrders = await response.json();
    }

    ordersData = rawOrders.map(o => ({
      id: o.OrderID,
      hawker: o.Location,
      stall: o.StallName,
      items: o.items.map(i => `${i.ItemName} x${i.Quantity}`),
      total: o.TotalAmount,
      status: o.OrderStatus,
      date: o.OrderDateTime,
      readyBy: o.ReadyBy // Jeffy: Orders.ReadyBy = OrderDateTime + 15min, server-computed
    }));

    renderOrders();
  } catch (err) {
    console.error('Error loading order history:', err);
    container.innerHTML = `<p class="empty">Couldn't load your orders. Please try again later.</p>`;
  }
}
  */

async function loadOrderHistory() {
  const authToken = localStorage.getItem('accessToken'); // set by login flow, once it exists
  const user = await getTokenUser(authToken);
  const role = user.role;
  try {
    let rawOrders;

    if (role != "Guest") {
      const response = await fetch('/orders/my-history', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });

      if (response.status === 401) {
        // Token expired or invalid - fall back to guest view for this session
        console.warn('Patron token expired or invalid, falling back to guest order history');
        const orderIds = JSON.parse(sessionStorage.getItem('myOrderIds')) || [];
        if (orderIds.length === 0) {
          container.innerHTML = `<p class="empty">Your session expired. Please log in again to view your full order history.</p>`;
          return;
        }
        const fallbackResponse = await fetch(`/orders/history?orderIds=${orderIds.join(',')}`);
        if (!fallbackResponse.ok) throw new Error('Failed to fetch order history');
        rawOrders = await fallbackResponse.json();
      } else if (!response.ok) {
        throw new Error('Failed to fetch order history');
      } else {
        rawOrders = await response.json();
      }
    } else {
      const orderIds = JSON.parse(sessionStorage.getItem('myOrderIds')) || [];
      if (orderIds.length === 0) {
        container.innerHTML = `<p class="empty">You haven't placed any orders yet.</p>`;
        return;
      }
      const response = await fetch(`/orders/history?orderIds=${orderIds.join(',')}`);
      if (!response.ok) throw new Error('Failed to fetch order history');
      rawOrders = await response.json();
    }

    ordersData = rawOrders.map(o => ({
      id: o.OrderID,
      hawker: o.Location,
      stall: o.StallName,
      items: o.items.map(i => `${i.ItemName} x${i.Quantity}`),
      total: o.TotalAmount,
      status: o.OrderStatus,
      date: o.OrderDateTime,
      readyBy: o.ReadyBy // Jeffy: Orders.ReadyBy = OrderDateTime + 15min, server-computed
    }));

    renderOrders();
  } catch (err) {
    console.error('Error loading order history:', err);
    container.innerHTML = `<p class="empty">Couldn't load your orders. Please try again later.</p>`;
  }
}

function renderOrders() {
  let list = [...ordersData];

  if (hawkerFilter.value !== "all") {
    list = list.filter(o => o.hawker === hawkerFilter.value);
  }

  if (statusFilter.value !== "all") {
    list = list.filter(o => o.status === statusFilter.value);
  }

  list.sort((a, b) =>
    sortFilter.value === "new"
      ? new Date(b.date) - new Date(a.date)
      : new Date(a.date) - new Date(b.date)
  );

  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = `<p class="empty">No orders found.</p>`;
    return;
  }

  list.forEach(order => {
    const card = document.createElement("div");
    card.className = "order-card";

    // Only show a Cancel and Edit button for orders still in "Pending" status
    // Matches the backend rule in cancelOrder() (orderModel.js), which only
    // allows cancelling orders that haven't started preparation yet.

    const editButtonHtml = order.status === "Pending"
      ? `<button class="edit-order-btn" data-order-id="${order.id}">Edit Order</button>`
      : "";

    const cancelButtonHtml = order.status === "Pending"
      ? `<button class="cancel-order-btn" data-order-id="${order.id}">Cancel Order</button>`
      : "";

    // Jeffy: order tracking - only show the countdown while it's still
    // meaningfully "in progress" (not Completed/Cancelled)
    const trackingStatuses = ["Pending", "Preparing", "Ready"];
    const countdownHtml = (order.readyBy && trackingStatuses.includes(order.status))
      ? `<p><strong>Ready in:</strong> <span class="order-countdown" data-ready-by="${order.readyBy}">--:--</span></p>`
      : "";

    card.innerHTML = `
      <h3>${order.stall}</h3>
      <p><strong>Order ID:</strong> ${order.id}</p>
      <p><strong>Hawker:</strong> ${order.hawker || 'N/A'}</p>
      <p><strong>Items:</strong> ${order.items.join(", ")}</p>
      <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
      <p><strong>Status:</strong>
        <span class="status ${order.status.toLowerCase()}">
          ${order.status}
        </span>
      </p>
      <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
      ${countdownHtml}
      ${cancelButtonHtml}
      ${editButtonHtml}
    `;
    container.appendChild(card);
  });

  updateAllCountdowns();
}

// Jeffy: ticks every order-countdown element on the page once a second.
// Safe to call renderOrders() again (e.g. on filter change) - it just
// re-queries the DOM for whatever countdown elements exist now.
let countdownIntervalId = null;
function updateAllCountdowns() {
  if (countdownIntervalId) clearInterval(countdownIntervalId);

  function tick() {
    document.querySelectorAll('.order-countdown').forEach(el => {
      const readyBy = new Date(el.dataset.readyBy);
      const msLeft = readyBy.getTime() - Date.now();
      if (msLeft <= 0) {
        el.textContent = 'Ready!';
        return;
      }
      const minutes = Math.floor(msLeft / 60000);
      const seconds = Math.floor((msLeft % 60000) / 1000);
      el.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    });
  }

  tick();
  countdownIntervalId = setInterval(tick, 1000);
}

// Handles the Edit Order button click via event delegation, since order
// cards are created dynamically each time renderOrders() runs. Navigates to
// the edit page, which loads the order fresh via GET /orders/:id.
container.addEventListener("click", (e) => {
  if (!e.target.classList.contains("edit-order-btn")) return;
  const orderId = e.target.dataset.orderId;
  window.location.href = `EditOrder/EditOrder.html?orderId=${orderId}`;
});

// Handles the cancel button click via event delegation on the container,
// since order cards are created dynamically each time renderOrders() runs.
container.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("cancel-order-btn")) return;

  const orderId = e.target.dataset.orderId;
  if (!confirm(`Cancel order #${orderId}? This cannot be undone.`)) return;

  try {
    // Matches app.js route: app.delete("/orders/:id/cancel", ...)
    const response = await fetch(`/orders/${orderId}/cancel`, {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.error || "Failed to cancel order.");
      return;
    }

    const order = ordersData.find(o => o.id === Number(orderId));
    if (order) {
      order.status = "Cancelled";
    }
    renderOrders();
  } catch (err) {
    console.error("Error cancelling order:", err);
    alert("Something went wrong cancelling the order. Please try again.");
  }
});

hawkerFilter.onchange = renderOrders;
statusFilter.onchange = renderOrders;
sortFilter.onchange = renderOrders;

/*
document.getElementById("clearOrders").onclick = () => {
  if (confirm("Clear all order history?")) {
    localStorage.removeItem('myOrderIds');
    ordersData = [];
    renderOrders();
  }
};
*/

function decodeTokenPayload(token) {
    try {
        const payload = token.split('.')[1];
        return JSON.parse(atob(payload));
    } catch (err) {
        return null;
    }
}

function isPatron() {
    const token = localStorage.getItem('accessToken');
    if (!token) return false;
    const payload = decodeTokenPayload(token);
    return payload?.role === 'Patron';
}

document.addEventListener('DOMContentLoaded', loadOrderHistory); 