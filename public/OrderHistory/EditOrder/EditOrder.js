// Reads ?orderId= from the URL. Matches the link built in OrderHistory.js
// (window.location.href = `EditOrder.html?orderId=${orderId}`)
const urlParams = new URLSearchParams(window.location.search);
const ORDER_ID = parseInt(urlParams.get("orderId"));

const container = document.getElementById("editOrderContainer");

// menuItemId -> quantity for the currently-edited order. Populated once
// both the order and the stall's menu have loaded.
let quantities = {};
// menuItemId -> { ItemName, Price } lookup, built from the stall menu so we
// can render names/prices even for items not currently in the order.
let menuLookup = {};

document.addEventListener("DOMContentLoaded", loadEditOrder);

async function loadEditOrder() {
  if (!ORDER_ID || isNaN(ORDER_ID)) {
    container.innerHTML = `<p class="error-message">No order specified.</p>`;
    return;
  }

  try {
    // GET /orders/:id returns the authoritative current state, including
    // StallID and full item details (MenuItemID, UnitPrice, Quantity) —
    // matches orderModel.getOrderById.
    const order = await apiRequest(`/orders/${ORDER_ID}`);

    // Matches the backend rule in orderModel.updateOrderItems(): only
    // Pending orders can be edited. Re-checked server-side on save too, in
    // case the status changes between page load and save.
    if (order.OrderStatus !== "Pending") {
      container.innerHTML = `
        <p class="error-message">
          This order can no longer be edited because it is now
          <strong>${order.OrderStatus}</strong>.
        </p>
        <button class="back-to-history-btn" onclick="goBack()">Back to Order History</button>
      `;
      return;
    }

    // Matches GET /stalls/:stallId/menu (menuController.getMenuByStall) —
    // used both to let the user add items and to show current prices.
    const menu = await apiRequest(`/stalls/${order.StallID}/menu`);

    menuLookup = {};
    menu.forEach(item => {
      menuLookup[item.MenuItemID] = { ItemName: item.ItemName, Price: item.Price };
      quantities[item.MenuItemID] = 0;
    });

    // Seed quantities from the order's existing items. Also cover the edge
    // case where an order item's menu item is no longer on the live menu
    // (e.g. discontinued) by adding it to the lookup too, using the price
    // that was charged at order time.
    order.items.forEach(item => {
      quantities[item.MenuItemID] = item.Quantity;
      if (!menuLookup[item.MenuItemID]) {
        menuLookup[item.MenuItemID] = { ItemName: item.ItemName, Price: item.UnitPrice };
      }
    });

    renderEditOrder(order);
  } catch (err) {
    console.error("Error loading order for edit:", err);
    container.innerHTML = `<p class="error-message">Couldn't load this order. Please try again later.</p>`;
  }
}

function renderEditOrder(order) {
  container.innerHTML = `
    <div class="edit-order-card">
      <h2>${order.StallName}</h2>
      <p class="edit-order-meta">Order #${order.OrderID} &middot; Placed ${new Date(order.OrderDateTime).toLocaleString()}</p>

      <div id="menuItemsList" class="menu-items-list"></div>

      <div class="edit-order-summary">
        <span>Total</span>
        <span id="editOrderTotal">$0.00</span>
      </div>

      <div class="edit-order-actions">
        <button class="save-order-btn" onclick="saveOrderChanges()">Save Changes</button>
        <button class="cancel-edit-btn" onclick="goBack()">Discard Changes</button>
      </div>
    </div>
  `;

  renderMenuItemsList();
}

function renderMenuItemsList() {
  const list = document.getElementById("menuItemsList");
  list.innerHTML = "";

  Object.keys(menuLookup).forEach(menuItemId => {
    const item = menuLookup[menuItemId];
    const qty = quantities[menuItemId] || 0;

    const row = document.createElement("div");
    row.className = "menu-item-row";
    row.innerHTML = `
      <div class="menu-item-row-info">
        <span class="menu-item-row-name">${item.ItemName}</span>
        <span class="menu-item-row-price">$${item.Price.toFixed(2)} each</span>
      </div>
      <div class="menu-item-row-controls">
        <button type="button" class="qty-btn" onclick="decreaseQty(${menuItemId})">-</button>
        <span class="quantity" id="qty-${menuItemId}">${qty}</span>
        <button type="button" class="qty-btn" onclick="increaseQty(${menuItemId})">+</button>
      </div>
    `;
    list.appendChild(row);
  });

  updateEditOrderTotal();
}

function increaseQty(menuItemId) {
  quantities[menuItemId] = (quantities[menuItemId] || 0) + 1;
  document.getElementById(`qty-${menuItemId}`).textContent = quantities[menuItemId];
  updateEditOrderTotal();
}

function decreaseQty(menuItemId) {
  if ((quantities[menuItemId] || 0) > 0) {
    quantities[menuItemId] -= 1;
    document.getElementById(`qty-${menuItemId}`).textContent = quantities[menuItemId];
    updateEditOrderTotal();
  }
}

function updateEditOrderTotal() {
  let total = 0;
  Object.keys(quantities).forEach(menuItemId => {
    total += (quantities[menuItemId] || 0) * menuLookup[menuItemId].Price;
  });
  const totalEl = document.getElementById("editOrderTotal");
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

async function saveOrderChanges() {
  const items = Object.keys(quantities)
    .filter(menuItemId => quantities[menuItemId] > 0)
    .map(menuItemId => ({
      menuItemId: Number(menuItemId),
      quantity: quantities[menuItemId]
    }));

  // Matches updateOrderSchema in orderValidation.js: items must be non-empty.
  // A fully-emptied order should be cancelled instead of saved with 0 items.
  if (items.length === 0) {
    alert("Your order must contain at least one item. Use Cancel Order from Order History instead if you want to remove it entirely.");
    return;
  }

  try {
    await apiRequest(`/orders/${ORDER_ID}`, {
      method: "PUT",
      body: JSON.stringify({ items })
    });

    alert("Order updated successfully.");
    goBack();
  } catch (err) {
    console.error("Error saving order changes:", err);
    // Covers the 409 case from orderController.updateOrder, e.g. the stall
    // started preparing the order while this page was open.
    alert(err.message || "Couldn't save your changes. Please try again.");
  }
}

function goBack() {
  window.location.href = "../OrderHistory.html";
}