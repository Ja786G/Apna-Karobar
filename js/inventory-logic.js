/* =========================================================
   APNA KAROBAR - ALL-BUSINESS MULTI-CATEGORY INVENTORY LOGIC
   Developed by Javed Ahmad
   ========================================================= */

let inventoryItems = JSON.parse(localStorage.getItem('ak_inventory')) || [];
let selectedCategoryFilter = 'all';

const BUSINESS_CATEGORIES = {
  grocery: {
    ur: '🛒 پرچون و جنرل', en: '🛒 Grocery & General',
    units: [
      { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
      { value: 'g', ur: 'گرام (g)', en: 'Gram (g)' },
      { value: 'ltr', ur: 'لیٹر (Ltr)', en: 'Liter (Ltr)' },
      { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'mann', ur: 'من (40 kg)', en: 'Maund (40 kg)' }
    ]
  },
  carpet: {
    ur: '🧶 کارپٹ و قالین', en: '🧶 Carpet & Rugs',
    units: [
      { value: 'sq.ft', ur: 'مربع فٹ (Sq.Ft)', en: 'Square Feet (Sq.Ft)' },
      { value: 'ft', ur: 'فٹ (Feet)', en: 'Feet (ft)' },
      { value: 'm', ur: 'میٹر (Meter)', en: 'Meter (m)' },
      { value: 'yd', ur: 'گز (Yard)', en: 'Yard (yd)' },
      { value: 'roll', ur: 'رول (Roll)', en: 'Roll' },
      { value: 'pcs', ur: 'قالین / عدد (Pcs)', en: 'Rug / Piece' }
    ]
  },
  medicine: {
    ur: '💊 میڈیسن', en: '💊 Medicine',
    units: [
      { value: 'strip', ur: 'پتہ (Strip)', en: 'Strip' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'bottle', ur: 'بوتل / شربت (Bottle)', en: 'Bottle' },
      { value: 'tab', ur: 'گولی / کیپسول (Tab)', en: 'Tablet / Cap' },
      { value: 'tube', ur: 'ٹیوب / کریم (Tube)', en: 'Tube' },
      { value: 'inj', ur: 'انجیکشن (Inj)', en: 'Injection' }
    ]
  },
  cosmetics: {
    ur: '💄 کاسمیٹکس', en: '💄 Cosmetics',
    units: [
      { value: 'pcs', ur: 'عدد (Pcs)', en: 'Piece (Pcs)' },
      { value: 'bottle', ur: 'بوتل (Bottle)', en: 'Bottle' },
      { value: 'jar', ur: 'جار / ڈبی (Jar)', en: 'Jar' },
      { value: 'box', ur: 'ڈبہ / کِٹ (Box)', en: 'Box / Kit' },
      { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' }
    ]
  },
  jewelry: {
    ur: '💍 جیولری', en: '💍 Jewelry',
    units: [
      { value: 'tola', ur: 'تولہ (Tola)', en: 'Tola' },
      { value: 'masha', ur: 'ماشہ (Masha)', en: 'Masha' },
      { value: 'ratti', ur: 'رتی (Ratti)', en: 'Ratti' },
      { value: 'g', ur: 'گرام (Gram)', en: 'Gram (g)' },
      { value: 'pcs', ur: 'سیٹ / عدد (Set/Pcs)', en: 'Set / Piece' }
    ]
  },
  stationery: {
    ur: '📚 اسٹیشنری', en: '📚 Stationery',
    units: [
      { value: 'pcs', ur: 'عدد (Pcs)', en: 'Piece (Pcs)' },
      { value: 'doz', ur: 'درجن (Dozen)', en: 'Dozen' },
      { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'ream', ur: 'رم (Ream)', en: 'Ream' },
      { value: 'book', ur: 'کاپی / کتاب (Book)', en: 'Copy / Book' }
    ]
  },
  produce: {
    ur: '🍎 فروٹ و سبزی', en: '🍎 Fruits & Veg',
    units: [
      { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
      { value: 'g', ur: 'گرام (g)', en: 'Gram (g)' },
      { value: 'doz', ur: 'درجن (Dozen)', en: 'Dozen' },
      { value: 'crate', ur: 'پیٹی / کریٹ (Crate)', en: 'Crate / Peti' },
      { value: 'mann', ur: 'من (40 kg)', en: 'Maund (40 kg)' },
      { value: 'gaddi', ur: 'گڈی / بنڈل (Bunch)', en: 'Bunch / Gaddi' }
    ]
  },
  shoes: {
    ur: '👟 جوتے و چپل', en: '👟 Footwear',
    units: [
      { value: 'pair', ur: 'جوڑا (Pair)', en: 'Pair' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'carton', ur: 'کارٹن (Carton)', en: 'Carton' }
    ]
  },
  mobile: {
    ur: '📱 موبائل و اسیسریز', en: '📱 Mobile & Acc.',
    units: [
      { value: 'pcs', ur: 'عدد / پیس (Pcs)', en: 'Piece (Pcs)' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' },
      { value: 'set', ur: 'سیٹ (Set)', en: 'Set' }
    ]
  },
  sweets: {
    ur: '🍰 مٹھائی و بیکری', en: '🍰 Sweets & Bakery',
    units: [
      { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
      { value: 'g', ur: 'گرام (g)', en: 'Gram (g)' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'pcs', ur: 'پیس / عدد (Pcs)', en: 'Piece (Pcs)' },
      { value: 'doz', ur: 'درجن (Dozen)', en: 'Dozen' },
      { value: 'lb', ur: 'پاؤنڈ (Pound - کیک)', en: 'Pound (Cake)' }
    ]
  },
  cloth: {
    ur: '👕 کپڑا و فیبرک', en: '👕 Cloth & Fabric',
    units: [
      { value: 'm', ur: 'میٹر (Meter)', en: 'Meter (m)' },
      { value: 'yd', ur: 'گز (Yard)', en: 'Yard (yd)' },
      { value: 'ft', ur: 'فٹ (Feet)', en: 'Feet (ft)' },
      { value: 'suit', ur: 'سوٹ (Suit)', en: 'Suit' },
      { value: 'thaan', ur: 'تھان (Roll)', en: 'Roll / Thaan' }
    ]
  },
  hardware: {
    ur: '🛠️ ہارڈویئر', en: '🛠️ Hardware',
    units: [
      { value: 'pcs', ur: 'عدد / پیس (Pcs)', en: 'Piece (Pcs)' },
      { value: 'ft', ur: 'فٹ (Feet)', en: 'Feet (ft)' },
      { value: 'm', ur: 'میٹر (Meter)', en: 'Meter (m)' },
      { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' },
      { value: 'doz', ur: 'درجن (Dozen)', en: 'Dozen' }
    ]
  },
  other: {
    ur: '📦 دیگر کاروبار', en: '📦 Other Business',
    units: [
      { value: 'pcs', ur: 'عدد (Pcs)', en: 'Piece (Pcs)' },
      { value: 'kg', ur: 'کلوگرام (kg)', en: 'Kilogram (kg)' },
      { value: 'm', ur: 'میٹر (Meter)', en: 'Meter (m)' },
      { value: 'pkt', ur: 'پیکٹ (Packet)', en: 'Packet' },
      { value: 'box', ur: 'ڈبہ (Box)', en: 'Box' }
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  renderCategoryTabs();
  updateUnitOptions();
  renderInventory();

  const form = document.getElementById('add-item-form');
  if (form) form.addEventListener('submit', addNewItem);
});

// 1. تمام کیٹیگریز کے فلٹر بٹن خودکار بنانا
function renderCategoryTabs() {
  const bar = document.getElementById('category-tabs-bar');
  if (!bar) return;

  const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
  const allLabel = isEn ? 'All Products' : 'سب پروڈکٹس (All)';
  let html = `<button class="cat-tab ${selectedCategoryFilter === 'all' ? 'active' : ''}" onclick="filterByCategory('all', this)">${allLabel}</button>`;

  Object.keys(BUSINESS_CATEGORIES).forEach(key => {
    const cat = BUSINESS_CATEGORIES[key];
    const label = isEn ? cat.en : cat.ur;
    const activeCls = selectedCategoryFilter === key ? 'active' : '';
    html += `<button class="cat-tab ${activeCls}" onclick="filterByCategory('${key}', this)">${label}</button>`;
  });

  bar.innerHTML = html;
}

// 2. کیٹیگری بدلنے پر اکائیاں (Units) اپ ڈیٹ کرنا
function updateUnitOptions() {
  const catSelect = document.getElementById('item-category');
  const unitSelect = document.getElementById('item-unit');
  if (!catSelect || !unitSelect) return;

  const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
  const catObj = BUSINESS_CATEGORIES[catSelect.value] || BUSINESS_CATEGORIES.grocery;
  unitSelect.innerHTML = '';

  catObj.units.forEach(u => {
    const option = document.createElement('option');
    option.value = u.value;
    option.textContent = isEn ? u.en : u.ur;
    unitSelect.appendChild(option);
  });
}

// 3. نیا سامان اسٹاک میں شامل کرنا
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

  inventoryItems.unshift({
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
  });

  saveAndRefresh();
  document.getElementById('item-name').value = '';
  document.getElementById('cost-price').value = '';
  document.getElementById('sale-price').value = '';
  document.getElementById('item-qty').value = '';
}

function updateStockQty(id, change) {
  const index = inventoryItems.findIndex(item => item.id === id);
  if (index === -1) return;

  const newQty = Number((inventoryItems[index].qty + change).toFixed(2));
  if (newQty < 0) return;

  inventoryItems[index].qty = newQty;
  inventoryItems[index].synced = false;
  saveAndRefresh();
}

function deleteStockItem(id) {
  const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
  const msg = isEn ? 'Delete this product?' : 'کیا آپ واقعی یہ پروڈکٹ حذف کرنا چاہتے ہیں؟';
  if (confirm(msg)) {
    inventoryItems = inventoryItems.filter(item => item.id !== id);
    saveAndRefresh();
  }
}

function saveAndRefresh() {
  localStorage.setItem('ak_inventory', JSON.stringify(inventoryItems));
  applyAllFilters();
}

function filterByCategory(category, btnElement) {
  selectedCategoryFilter = category;
  document.querySelectorAll('.cat-tab').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  applyAllFilters();
}

function applyAllFilters() {
  const query = (document.getElementById('search-inventory')?.value || '').toLowerCase().trim();
  const filtered = inventoryItems.filter(item => {
    const matchCat = selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
    const matchText = item.name.toLowerCase().includes(query);
    return matchCat && matchText;
  });
  renderInventory(filtered);
}

function renderInventory(itemsToDisplay = inventoryItems) {
  const listContainer = document.getElementById('inventory-list');
  const totalValueEl = document.getElementById('total-stock-value');
  const lowCountEl = document.getElementById('low-stock-count');
  const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';

  let totalValue = 0;
  let lowStockItems = 0;

  inventoryItems.forEach(item => {
    totalValue += (item.costPrice * item.qty);
    if (item.qty <= item.minLimit) {
      lowStockItems++;
    }
  });

  if (totalValueEl) {
    totalValueEl.textContent = `Rs. ${Math.round(totalValue).toLocaleString()}`;
  }
  
  if (lowCountEl) {
    lowCountEl.textContent = isEn ? `${lowStockItems} Items` : `${lowStockItems} آئٹمز`;
  }

  if (!listContainer) return;

  if (itemsToDisplay.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state form-card">
        <p>${isEn ? 'No products found in this category. Add items from the form above!' : 'اس کیٹیگری میں ابھی کوئی پروڈکٹ موجود نہیں ہے۔ اوپر فارم سے شامل کریں!'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = '';

  itemsToDisplay.forEach(item => {
    const isLow = item.qty <= item.minLimit;
    const catInfo = BUSINESS_CATEGORIES[item.category] || BUSINESS_CATEGORIES.other;
    const catLabel = isEn ? catInfo.en : catInfo.ur;
    const unitText = item.unit || 'pcs';

    const lowBadgeHTML = isLow
      ? `<span class="low-badge">⚠️ ${isEn ? 'Low Stock' : 'کم اسٹاک الرٹ'}</span>`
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
