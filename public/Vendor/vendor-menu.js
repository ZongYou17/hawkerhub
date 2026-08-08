document.addEventListener('DOMContentLoaded', function () {
    // ============================================================
    // CONFIG
    // ZY CHANGED: no more hardcoded STALL_ID. It now comes from ?stallId=
    // in the URL, or falls back to the first stall returned by GET /stalls
    // (a route your teammate already built). API_BASE is '' because this
    // app.js doesn't use an /api prefix on its routes.
    // ============================================================
    const API_BASE = '';
    let STALL_ID = null;

    // resolveStallId() now comes from vendor-session.js (shared script,
    // loaded before this file) - it auto-refreshes the access token on
    // expiry instead of silently returning an undefined StallID.

    // ZY ADDED: fills the shared header (name/location/unit) from the DB
    // instead of the hardcoded text that used to sit in the HTML.
    async function populateStallHeader(stallId) {
        try {
            const res = await fetch(`${API_BASE}/stalls/${stallId}`);
            const json = await res.json();
            const stall = json.data || json;
            const nameEl = document.getElementById('stallNameHeader');
            const locationEl = document.getElementById('stallLocationHeader');
            const unitEl = document.getElementById('stallUnitHeader');
            if (nameEl) nameEl.textContent = stall.StallName || stall.stallName || 'Stall';
            if (locationEl) locationEl.textContent = stall.HawkerCentreName || stall.Location || '';
            if (unitEl) unitEl.textContent = stall.UnitNumber || stall.unitNumber || '';
        } catch (err) {
            console.error('Failed to load stall header info', err);
        }
    }

    // ============================================================
    // Navigation highlighting (unchanged from original)
    // ============================================================
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === 'vendor-menu.html') {
            link.style.background = '#0066cc';
            link.style.color = 'white';
            link.style.borderColor = '#0066cc';
        }
        link.addEventListener('click', function () {
            navLinks.forEach(l => {
                l.style.background = '#f0f0f0';
                l.style.color = '#333';
                l.style.borderColor = '#ccc';
            });
            this.style.background = '#0066cc';
            this.style.color = 'white';
            this.style.borderColor = '#0066cc';
        });
    });

    // ============================================================
    // DOM elements
    // ============================================================
    const menuGrid = document.getElementById('menuGrid');
    const removeModal = document.getElementById('removeModal');
    const removeSuccess = document.getElementById('removeSuccess');
    const closeRemoveModalBtn = document.querySelector('.close-remove-modal');
    const cancelRemoveBtn = document.getElementById('cancelRemove');
    const confirmRemoveBtn = document.getElementById('confirmRemove');
    const closeRemoveSuccessBtn = document.getElementById('closeRemoveSuccess');
    const itemNameDisplay = document.getElementById('itemNameDisplay');
    const itemPriceDisplay = document.getElementById('itemPriceDisplay');
    const removedItemNameDisplay = document.getElementById('removedItemName');

    let currentItemIdToRemove = null;
    let allCuisines = []; // loaded once from /api/menu-items/cuisines

    // ============================================================
    // Data loading
    // ============================================================
    async function loadCuisines() {
        const res = await fetch(`${API_BASE}/menu-items/cuisines`, { headers: authHeaders() });
        const json = await res.json();
        allCuisines = json.data || [];
    }

    async function loadMenuItems() {
        // ZY CHANGED: was ?stallId=, now matches app.js's nested route
        const res = await fetch(`${API_BASE}/stalls/${STALL_ID}/menu-items`, { headers: authHeaders() });
        const json = await res.json();
        renderMenuItems(json.data || []);
    }

    // ============================================================
    // Rendering
    // ============================================================
    function renderMenuItems(items) {
        // Clear everything except the "Add New Menu Item" trigger card
        menuGrid.innerHTML = '';

        const sortedItems = [...items].sort((a, b) => a.ItemName.localeCompare(b.ItemName));

        sortedItems.forEach(item => {
            menuGrid.appendChild(buildItemCard(item));
        });

        menuGrid.appendChild(buildAddItemCard());
    }

    function buildItemCard(item) {
        const card = document.createElement('div');
        card.className = 'menu-item-card';
        card.setAttribute('data-item-id', item.MenuItemID);

        const selectedCuisineIds = (item.CuisineIDs || '')
            .split(',')
            .filter(Boolean)
            .map(Number);

        const imageSrc = item.ImagePath || 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150"><rect width="100%" height="100%" fill="%23eee"/><text x="50%" y="50%" font-size="14" fill="%23999" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>');

        card.innerHTML = `
            <div class="menu-item-header">
                <h3 class="menu-item-title">${escapeHtml(item.ItemName)}</h3>
                <span class="menu-item-divider"></span>
                <div class="menu-item-price">
                    <span class="price-display">$${Number(item.Price).toFixed(2)}</span>
                    <input type="number" class="item-price-input" step="0.01" min="0" value="${Number(item.Price).toFixed(2)}" style="display:none;">
                    <button type="button" class="edit-price-btn" title="Edit price">&#9998;</button>
                </div>
            </div>

            <div class="menu-item-image">
                <img src="${imageSrc}" alt="${escapeHtml(item.ItemName)}">
            </div>

            <button class="change-image-btn">Change Image</button>
            <input type="file" class="hidden-image-input" accept="image/*" style="display:none;">

            <div class="menu-item-details">
                <div class="cuisine-types">
                    <div class="cuisine-dropdown">
                        <button type="button" class="cuisine-dropdown-toggle">
                            <span class="cuisine-dropdown-label">Cuisine type</span>
                            <span class="cuisine-dropdown-arrow">&#9662;</span>
                        </button>
                        <div class="cuisine-checkboxes">
                            ${allCuisines.map(c => `
                                <div class="cuisine-option">
                                    <input type="checkbox" class="cuisine-cb" value="${c.CuisineID}"
                                        id="item${item.MenuItemID}-cuisine${c.CuisineID}"
                                        ${selectedCuisineIds.includes(c.CuisineID) ? 'checked' : ''}>
                                    <label for="item${item.MenuItemID}-cuisine${c.CuisineID}">${escapeHtml(c.CuisineName)}</label>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="cuisine-selected-list"></div>
                </div>
            </div>

            <button class="remove-item-btn"
                    data-item-id="${item.MenuItemID}"
                    data-item-name="${escapeHtml(item.ItemName)}"
                    data-item-price="$${Number(item.Price).toFixed(2)}">
                Remove Item
            </button>
        `;

        setupCardEvents(card, item);
        return card;
    }

    function buildAddItemCard() {
        const addCard = document.createElement('div');
        addCard.className = 'menu-item-card add-item-card';
        addCard.innerHTML = `
            <div class="add-item-content">
                <div class="add-item-icon">+</div>
                <div class="add-item-text">Add New Menu Item</div>
            </div>
        `;
        addCard.addEventListener('click', openAddModal);
        return addCard;
    }

    // Renders the currently checked cuisines as tags in the space below the
    // dropdown box, so vendors can see them without opening it.
    function renderSelectedCuisineTags(card) {
        const listEl = card.querySelector('.cuisine-selected-list');
        const checked = Array.from(card.querySelectorAll('.cuisine-cb:checked'));

        if (checked.length === 0) {
            listEl.innerHTML = '<span class="cuisine-selected-empty">No cuisines selected</span>';
            return;
        }

        listEl.innerHTML = checked
            .map(cb => `<span class="cuisine-tag">${cb.nextElementSibling.textContent}</span>`)
            .join('');
    }

    // Wires up open/close behavior for a .cuisine-dropdown element.
    function setupCuisineDropdown(dropdownEl) {
        const toggleBtn = dropdownEl.querySelector('.cuisine-dropdown-toggle');

        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            dropdownEl.classList.toggle('open');
        });

        // Close the dropdown when clicking anywhere outside it
        document.addEventListener('click', function (e) {
            if (!dropdownEl.contains(e.target)) {
                dropdownEl.classList.remove('open');
            }
        });
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============================================================
    // Per-card event wiring
    // ============================================================
    function setupCardEvents(card, item) {
        // Cuisine dropdown -> open/close toggle
        setupCuisineDropdown(card.querySelector('.cuisine-dropdown'));
        renderSelectedCuisineTags(card);

        // Price edit button -> toggles between showing the price and an
        // editable input; second click (now a checkmark) saves via PUT.
        const priceDisplay = card.querySelector('.price-display');
        const priceInput = card.querySelector('.item-price-input');
        const editPriceBtn = card.querySelector('.edit-price-btn');

        function enterEditMode() {
            priceDisplay.style.display = 'none';
            priceInput.style.display = 'inline-block';
            priceInput.value = Number(item.Price).toFixed(2);
            priceInput.focus();
            priceInput.select();
            editPriceBtn.innerHTML = '&#10003;'; // checkmark
            editPriceBtn.title = 'Save price';
        }

        function exitEditMode() {
            priceInput.style.display = 'none';
            priceDisplay.style.display = 'inline';
            editPriceBtn.innerHTML = '&#9998;'; // pencil
            editPriceBtn.title = 'Edit price';
        }

        async function savePrice() {
            const newPrice = parseFloat(priceInput.value);
            if (isNaN(newPrice) || newPrice <= 0) {
                alert('Please enter a valid price.');
                return;
            }

            const selected = Array.from(card.querySelectorAll('.cuisine-cb:checked')).map(el => el.value);

            try {
                const formData = new FormData();
                formData.append('itemName', item.ItemName);
                formData.append('price', newPrice);
                formData.append('cuisineIds', JSON.stringify(selected));

                const res = await fetch(`${API_BASE}/menu-items/${item.MenuItemID}`, {
                    method: 'PUT',
                    headers: authHeaders(),
                    body: formData,
                });
                if (!res.ok) throw new Error('Request failed');

                item.Price = newPrice; // keep in sync so cuisine/image updates below send the latest price
                priceDisplay.textContent = `$${newPrice.toFixed(2)}`;
                card.querySelector('.remove-item-btn').setAttribute('data-item-price', `$${newPrice.toFixed(2)}`);
                exitEditMode();
            } catch (err) {
                alert('Failed to update price. Please try again.');
                console.error(err);
            }
        }

        editPriceBtn.addEventListener('click', function () {
            const isEditing = priceInput.style.display !== 'none';
            if (isEditing) {
                savePrice();
            } else {
                enterEditMode();
            }
        });

        priceInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                savePrice();
            } else if (e.key === 'Escape') {
                exitEditMode();
            }
        });

        // Remove button -> open confirm modal
        card.querySelector('.remove-item-btn').addEventListener('click', function () {
            currentItemIdToRemove = this.getAttribute('data-item-id');
            itemNameDisplay.textContent = this.getAttribute('data-item-name');
            itemPriceDisplay.textContent = this.getAttribute('data-item-price');
            removeModal.classList.add('show');
        });

        // Cuisine checkboxes -> PUT updated cuisine tags immediately
        card.querySelectorAll('.cuisine-cb').forEach(cb => {
            cb.addEventListener('change', async function () {
                renderSelectedCuisineTags(card);
                const selected = Array.from(card.querySelectorAll('.cuisine-cb:checked')).map(el => el.value);
                try {
                    const formData = new FormData();
                    formData.append('itemName', item.ItemName);
                    formData.append('price', item.Price);
                    formData.append('category', item.Category || '');
                    formData.append('cuisineIds', JSON.stringify(selected));

                    await fetch(`${API_BASE}/menu-items/${item.MenuItemID}`, {
                        method: 'PUT',
                        headers: authHeaders(),
                        body: formData,
                    });
                } catch (err) {
                    alert('Failed to update cuisine tags. Please try again.');
                    console.error(err);
                }
            });
        });

        // Change image button -> trigger hidden file input -> PUT with new image
        const changeImageBtn = card.querySelector('.change-image-btn');
        const hiddenInput = card.querySelector('.hidden-image-input');
        changeImageBtn.addEventListener('click', () => hiddenInput.click());

        hiddenInput.addEventListener('change', async function () {
            const file = this.files[0];
            if (!file) return;

            if (!file.type.match('image.*')) {
                alert('Please select an image file (JPEG, PNG, GIF, WEBP)');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            const formData = new FormData();
            formData.append('itemName', item.ItemName);
            formData.append('price', item.Price);
            formData.append('category', item.Category || '');
            formData.append('image', file);

            try {
                await fetch(`${API_BASE}/menu-items/${item.MenuItemID}`, {
                    method: 'PUT',
                    headers: authHeaders(),
                    body: formData,
                });
                loadMenuItems();
            } catch (err) {
                alert('Failed to update image. Please try again.');
                console.error(err);
            }
        });
    }

    // ============================================================
    // Remove modal
    // ============================================================
    function closeRemoveModal() {
        removeModal.classList.remove('show');
        currentItemIdToRemove = null;
    }

    function closeRemoveSuccess() {
        removeSuccess.classList.remove('show');
    }

    closeRemoveModalBtn.addEventListener('click', closeRemoveModal);
    cancelRemoveBtn.addEventListener('click', closeRemoveModal);
    closeRemoveSuccessBtn.addEventListener('click', closeRemoveSuccess);

    confirmRemoveBtn.addEventListener('click', async function () {
        if (!currentItemIdToRemove) return;

        try {
            const res = await fetch(`${API_BASE}/menu-items/${currentItemIdToRemove}`, { method: 'DELETE', headers: authHeaders() });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.message || 'Failed to remove item');
            }
            removedItemNameDisplay.textContent = itemNameDisplay.textContent;
            removeModal.classList.remove('show');
            removeSuccess.classList.add('show');
            loadMenuItems();
        } catch (err) {
            alert('Failed to remove item. Please try again.');
            console.error(err);
        } finally {
            currentItemIdToRemove = null;
        }
    });

    removeModal.addEventListener('click', e => { if (e.target === removeModal) closeRemoveModal(); });
    removeSuccess.addEventListener('click', e => { if (e.target === removeSuccess) closeRemoveSuccess(); });

    // ============================================================
    // Add new item modal (built once, dynamically, with live cuisine list)
    // ============================================================
    let selectedImageFile = null;

    function openAddModal() {
        const cuisineCheckboxesHtml = allCuisines.map(c => `
            <div class="cuisine-option" style="margin-bottom: 6px;">
                <input type="checkbox" class="add-cuisine-cb" value="${c.CuisineID}" id="add-cuisine-${c.CuisineID}" style="transform: scale(0.9);">
                <label for="add-cuisine-${c.CuisineID}" style="font-size: 13px;">${escapeHtml(c.CuisineName)}</label>
            </div>
        `).join('');

        const addModalHTML = `
            <div id="addModal" class="remove-modal show">
                <div class="remove-modal-content" style="max-width: 500px; max-height: 80vh; display: flex; flex-direction: column;">
                    <div class="remove-modal-header" style="flex-shrink: 0;">
                        <h3>Add New Menu Item</h3>
                        <button class="close-remove-modal" id="closeAddModal">&times;</button>
                    </div>
                    <div class="remove-modal-body" style="flex: 1; overflow-y: auto; padding: 20px 25px;">
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: bold; font-size: 14px;">Item Name:</label>
                            <input type="text" id="newItemName" style="width: 100%; padding: 8px 10px; border: 2px solid #ddd; border-radius: 4px; font-size: 14px;" placeholder="e.g., Nasi Lemak - XL">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: bold; font-size: 14px;">Price ($):</label>
                            <input type="number" id="newItemPrice" step="0.01" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #ddd; border-radius: 4px; font-size: 14px;" placeholder="e.g., 7.50">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: bold; font-size: 14px;">Item Image:</label>
                            <div style="border: 2px dashed #ddd; border-radius: 6px; padding: 15px; text-align: center; background: #f9f9f9;">
                                <div id="imagePreview" style="margin-bottom: 10px; min-height: 80px; display: flex; align-items: center; justify-content: center;">
                                    <div style="color: #666; font-size: 13px;">No image selected</div>
                                </div>
                                <div style="display: flex; gap: 8px; justify-content: center;">
                                    <input type="file" id="imageUpload" accept="image/*" style="display: none;">
                                    <button type="button" id="chooseImageBtn" style="background: #0066cc; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 13px;">
                                        Choose Image
                                    </button>
                                    <button type="button" id="removeImageBtn" style="background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 13px; display: none;">
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div class="cuisine-dropdown">
                                <button type="button" class="cuisine-dropdown-toggle">
                                    <span class="cuisine-dropdown-label">Cuisine type</span>
                                    <span class="cuisine-dropdown-arrow">&#9662;</span>
                                </button>
                                <div class="cuisine-checkboxes">
                                    ${cuisineCheckboxesHtml}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="remove-modal-footer" style="flex-shrink: 0;">
                        <button id="cancelAdd" class="remove-modal-btn cancel-remove-btn" style="padding: 10px 20px; font-size: 14px;">Cancel</button>
                        <button id="saveNewItem" class="remove-modal-btn confirm-remove-btn" style="background: #27ae60; padding: 10px 20px; font-size: 14px;">Add Item</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', addModalHTML);

        const addModal = document.getElementById('addModal');
        const closeAddModalBtn = document.getElementById('closeAddModal');
        const cancelAddBtn = document.getElementById('cancelAdd');
        const saveNewItemBtn = document.getElementById('saveNewItem');
        const chooseImageBtn = document.getElementById('chooseImageBtn');
        const removeImageBtn = document.getElementById('removeImageBtn');
        const imageUpload = document.getElementById('imageUpload');
        const imagePreview = document.getElementById('imagePreview');

        setupCuisineDropdown(addModal.querySelector('.cuisine-dropdown'));

        selectedImageFile = null;

        function closeAddModal() {
            const img = imagePreview.querySelector('img');
            if (img && img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
            selectedImageFile = null;
            addModal.remove();
        }

        chooseImageBtn.addEventListener('click', () => imageUpload.click());

        imageUpload.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file) return;

            if (!file.type.match('image.*')) {
                alert('Please select an image file (JPEG, PNG, GIF, WEBP)');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            selectedImageFile = file;
            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; max-height: 150px; border-radius: 4px;">`;
                removeImageBtn.style.display = 'inline-block';
            };
            reader.readAsDataURL(file);
        });

        removeImageBtn.addEventListener('click', function () {
            selectedImageFile = null;
            imageUpload.value = '';
            imagePreview.innerHTML = '<div style="color: #666; font-size: 13px;">No image selected</div>';
            removeImageBtn.style.display = 'none';
        });

        closeAddModalBtn.addEventListener('click', closeAddModal);
        cancelAddBtn.addEventListener('click', closeAddModal);

        saveNewItemBtn.addEventListener('click', async function () {
            const name = document.getElementById('newItemName').value.trim();
            const price = parseFloat(document.getElementById('newItemPrice').value);

            if (!name || isNaN(price) || price <= 0) {
                alert('Please enter a valid name and price.');
                return;
            }

            const selectedCuisineIds = Array.from(addModal.querySelectorAll('.add-cuisine-cb:checked')).map(cb => cb.value);
            if (selectedCuisineIds.length === 0) {
                alert('Please select at least one cuisine type.');
                return;
            }

            saveNewItemBtn.textContent = 'Adding...';
            saveNewItemBtn.disabled = true;

            try {
                const formData = new FormData();
                formData.append('stallId', STALL_ID);
                formData.append('itemName', name);
                formData.append('price', price);
                formData.append('cuisineIds', JSON.stringify(selectedCuisineIds));
                if (selectedImageFile) formData.append('image', selectedImageFile);

                const res = await fetch(`${API_BASE}/menu-items`, { method: 'POST', headers: authHeaders(), body: formData });
                if (!res.ok) throw new Error('Request failed');

                closeAddModal();
                loadMenuItems();
            } catch (error) {
                alert('Failed to add item. Please try again.');
                console.error(error);
            } finally {
                saveNewItemBtn.textContent = 'Add Item';
                saveNewItemBtn.disabled = false;
            }
        });

        addModal.addEventListener('click', function (e) {
            if (e.target === addModal) closeAddModal();
        });
    }

    // ============================================================
    // Init
    // ============================================================
    async function init() {
        // ZY CHANGED: resolve the stall dynamically instead of hardcoding it
        STALL_ID = await resolveStallId();
        await populateStallHeader(STALL_ID);
        await loadCuisines();
        await loadMenuItems();
    }

    init();
});
