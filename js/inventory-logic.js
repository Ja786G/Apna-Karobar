/* =========================================================
   APNA KAROBAR - MULTI-CATEGORY INVENTORY & UNIT LOGIC
   Developed by Javed Ahmad
   ========================================================= */

let inventoryItems = JSON.parse(localStorage.getItem('ak_inventory')) || [];
let selectedCategoryFilter = 'all';

// ہر کیٹیگری کی اپنی مخصوص اکائیاں (Units)
const CATEGORY_UNITS = {
  grocery: [
    { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
    { value: 'g', ur: 'گرام (g)', en: 'Gram (g)' },
    { value: 'ltr', ur: 'لیٹر (Ltr)', en: 'Liter (Ltr)' },
    { value: 'ml', ur: 'ملی لیٹر (ml)', en: 'Milliliter (ml)' },
    { value: 'mann', ur: 'من (40 kg)', en: 'Maund (40 kg)' }
  ],
  cloth: [
    { value: 'm', ur: 'میٹر (Meter)', en: 'Meter (m)' },
    { value: 'yd', ur: 'گز (Yard)', en: 'Yard (yd)' },
    { value: 'ft', ur: 'فٹ (Feet)', en: 'Feet (ft)' },
    { value: 'suit', ur: 'سوٹ (Suit)', en: 'Suit' },
    { value: 'thaan', ur: 'تھان (Roll)', en: 'Roll / Thaan' }
  ],
  hardware: [
    { value: 'pcs', ur: 'عدد / پیس (Pcs)', en: 'Pieces (Pcs)' },
    { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
    { value: 'doz', ur: 'درجن (Dozen)', en: 'Dozen' },
    { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' },
    { value: 'ft', ur: 'فٹ (Feet - پائپ/تار)', en: 'Feet (Pipe/Wire)' }
  ]
};

const CATEGORY_LABELS = {
  grocery: { ur: '🛒 پرچون', en: '🛒 Grocery' },
  cloth: { ur: '👕 کپڑا', en: '👕 Cloth' },
  hardware: { ur: '🛠️ ہارڈویئر', en: '🛠️ Hardware' }
};

document.addEventListener('DOMContentLoaded', () => {
  updateUnitOptions();
  renderInventory();

  const form = document.getElementById('add-item-form');
  if (form) {
    form.addEventListener('submit', addNewItem);
  }
});

// 1. کیٹیگری بدلنے پر اکائیاں (Units) خودکار اپ ڈیٹ کرنا
function updateUnitOptions() {
  const catSelect = document.getElementById('item-category');
  const unitSelect = document.getElementById('item-unit');
  if (!catSelect || !unitSelect) return;

  const selectedCat = catSelect.value;
  const units = CATEGORY_UNITS[selectedCat] || [];

  unitSelect.innerHTML = '';
  units.forEach(u => {
    const option = document.createElement('option');
    option.value = u.value;
    option.textContent = currentLang === 'ur' ? u.ur : u.en;
    unitSelect.appendChild(option);
  });
}

// 2. نیا سامان اسٹاک میں شامل کرنا
function addNewItem(e) {
  e.preventDefault();

  const category = document.getElementById('item-category').value;
  const unit = document.getElementById('item-unit').value;
  const name = document.getElementById('item-name').value.trim();
  const costPrice = Number(document.getElementById('cost-price').value);
  const salePrice = Number(document.getElementById('sale-price').value);
  const qty = Number(document.getElementById('item-qty').value);
  const minLimit = Number(document.getElementById('min-limit').value);

  if (!name) return;

  const newItem = {
    id: Date.now(),
    category: category,
    unit: unit,
    name: name,
    costPrice: costPrice,
    salePrice: salePrice,
    qty: qty,
    minLimit: minLimit,
    updatedAt: new Date().toISOString().split('T')[0],
    synced: false
  };

  inventoryItems.unshift(newItem);
  saveAndRefresh();

  document.getElementById('item-name').value = '';
  document.getElementById('cost-price').value = '';
  document.getElementById('sale-price').value = '';
  document.getElementById('item-qty').value = '';
}

// 3. اسٹاک کی مقدار فوری بڑھانا یا کم کرنا
function updateStockQty(id, change) {
  const index = inventoryItems.findIndex(item => item.id === id);
  if (index === -1) return;

  const newQty = Number((inventoryItems[index].qty + change).toFixed(2));
  if (newQty < 0) return;

  inventoryItems[index].qty = newQty;
  inventoryItems[index].synced = false;
  saveAndRefresh();
}

// 4. آئٹم حذف کرنا
function deleteStockItem(id) {
  const confirmMsg = currentLang === 'ur' 
    ? 'کیا آپ واقعی یہ سامان اسٹاک سے ختم کرنا چاہتے ہیں؟' 
    : 'Are you sure you want to delete this item?';

  if (confirm(confirmMsg)) {
    inventoryItems = inventoryItems.filter(item => item.id !== id);
    saveAndRefresh();
  }
}

function saveAndRefresh() {
  localStorage.setItem('ak_inventory', JSON.stringify(inventoryItems));
  applyAllFilters();
}

// 5. کیٹیگری ٹیب سے فلٹر کرنا
function filterByCategory(category, btnElement) {
  selectedCategoryFilter = category;

  document.querySelectorAll('.cat-tab').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  applyAllFilters();
}

// 6. کیٹیگری اور سرچ دونوں فلٹرز ایک ساتھ لگانا
function applyAllFilters() {
  const query = document.getElementById('search-inventory').value.toLowerCase().trim();

  const filtered = inventoryItems.filter(item => {
    const matchesCategory = selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
    const matchesSearch = item.name.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  renderInventory(filtered);
}

// 7. اسکرین پر اسٹاک کی فہرست اور خلاصہ دکھانا
function renderInventory(itemsToDisplay = inventoryItems) {
  const listContainer = document.getElementById('inventory-list');
  const totalValueEl = document.getElementById('total-stock-value');
  const lowCountEl = document.getElementById('low-stock-count');

  let totalValue = 0;
  let lowStockItems = 0;

  inventoryItems.forEach(item => {
    totalValue += (item.costPrice * item.qty);
    if (item.qty <= item.minLimit) {
      lowStockItems++;
    }
  });

  if (totalValueEl) totalValueEl.textContent = `Rs. ${Math.round(totalValue).toLocaleString()}`;
  if (lowCountEl) {
    lowCountEl.textContent = currentLang === 'ur' 
      ? `${lowStockItems} آئٹمز` 
      : `${lowStockItems} Items`;
  }

  if (!listContainer) return;

  if (itemsToDisplay.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state form-card">
        <p>${currentLang === 'ur' ? 'اس کیٹیگری میں ابھی کوئی سامان موجود نہیں ہے۔ اوپر فارم سے شامل کریں!' : 'No items found in this category. Add items from the form above!'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = '';

  itemsToDisplay.forEach(item => {
    const isLow = item.qty <= item.minLimit;
    const catInfo = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.grocery;
    const catLabel = currentLang === 'ur' ? catInfo.ur : catInfo.en;
    const unitText = item.unit || 'pcs';

    const lowBadgeHTML = isLow 
      ? `<span class="low-badge">⚠️ ${currentLang === 'ur' ? 'کم اسٹاک الرٹ' : 'Low Stock'}</span>` 
      : '';

    const cardHTML = `
      <div class="stock-item-card ${isLow ? 'low-stock' : ''}">
        <div class="item-details">
          <span class="cat-pill">${catLabel}</span>
          <h4>${item.name}</h4>
          <span class="price-tags">Buy: Rs.${item.costPrice}/${unitText} | Sell: Rs.${item.salePrice}/${unitText}</span>
          <div>${lowBadgeHTML}</div>
        </div>

        <div class="qty-controls">
          <button class="qty-btn" onclick="updateStockQty(${item.id}, -1)">-</button>
          <span class="qty-badge ${isLow ? 'low' : ''}">${item.qty} ${unitText}</span>
          <button class="qty-btn" onclick="updateStockQty(${item.id}, 1)">+</button>
          <button class="del-btn" onclick="deleteStockItem(${item.id})" title="Delete">🗑️</button>
        </div>
      </div>
    `;
    listContainer.insertAdjacentHTML('beforeend', cardHTML);
  });
}

