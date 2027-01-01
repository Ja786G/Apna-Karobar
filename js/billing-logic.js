/* =========================================================
   APNA KAROBAR - POS BILLING, AUTO-STOCK & RECEIPT LOGIC
   Developed by Javed Ahmad
   ========================================================= */

let stockList = JSON.parse(localStorage.getItem('ak_inventory')) || [];
let currentCart = [];
let lastGeneratedBill = null;

document.addEventListener('DOMContentLoaded', () => {
  populateStockDropdown();
});

// 1. اسٹاک کی اشیاء کو بلنگ مینو میں لوڈ کرنا
function populateStockDropdown() {
  const selectEl = document.getElementById('bill-item-select');
  if (!selectEl) return;

  selectEl.innerHTML = `<option value="">${currentLang === 'ur' ? '-- اسٹاک سے سامان منتخب کریں --' : '-- Select Item from Stock --'}</option>`;

  stockList.forEach(item => {
    const unitText = item.unit || 'pcs';
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.name} (${item.qty} ${unitText} دستیاب) — Rs.${item.salePrice}/${unitText}`;
    selectEl.appendChild(option);
  });
}

// 2. سامان منتخب کرنے پر اس کی قیمت اور اکائی خودکار بھرنا
function onItemSelectChange() {
  const itemId = Number(document.getElementById('bill-item-select').value);
  const priceInput = document.getElementById('bill-item-price');
  const qtyLabel = document.getElementById('qty-unit-label');

  const selectedItem = stockList.find(i => i.id === itemId);
  if (selectedItem) {
    priceInput.value = selectedItem.salePrice;
    const unitText = selectedItem.unit || 'pcs';
    qtyLabel.textContent = currentLang === 'ur' 
      ? `مقدار (${unitText})` 
      : `Quantity (${unitText})`;
  } else {
    priceInput.value = '';
    qtyLabel.textContent = currentLang === 'ur' ? 'مقدار (Quantity)' : 'Quantity';
  }
}

// 3. بل کی فہرست (Cart) میں آئٹم شامل کرنا
function addItemToBill() {
  const selectEl = document.getElementById('bill-item-select');
  const itemId = Number(selectEl.value);
  const qty = Number(document.getElementById('bill-item-qty').value);
  const price = Number(document.getElementById('bill-item-price').value);

  if (!itemId || qty <= 0 || price < 0) {
    alert(currentLang === 'ur' ? 'براہ کرم سامان اور درست مقدار منتخب کریں۔' : 'Please select an item and valid quantity.');
    return;
  }

  const stockItem = stockList.find(i => i.id === itemId);
  if (!stockItem) return;

  const lineTotal = Math.round(qty * price);
  const costTotal = Math.round(qty * (stockItem.costPrice || 0));

  currentCart.push({
    itemId: stockItem.id,
    name: stockItem.name,
    unit: stockItem.unit || 'pcs',
    qty: qty,
    price: price,
    total: lineTotal,
    profit: lineTotal - costTotal
  });

  // ان پٹ صاف کرنا
  selectEl.value = '';
  document.getElementById('bill-item-qty').value = 1;
  document.getElementById('bill-item-price').value = '';

  renderCart();
}

// 4. بل کی اشیاء اور کل رقم اسکرین پر دکھانا
function renderCart() {
  const cartContainer = document.getElementById('bill-cart-list');
  const grandTotalEl = document.getElementById('bill-grand-total');

  cartContainer.innerHTML = '';
  let grandTotal = 0;

  currentCart.forEach((item, index) => {
    grandTotal += item.total;

    const itemHTML = `
      <div class="cart-item">
        <div class="cart-item-info">
          <h5>${item.name}</h5>
          <small>${item.qty} ${item.unit} × Rs.${item.price} = Rs.${item.total.toLocaleString()}</small>
        </div>
        <button onclick="removeCartItem(${index})" style="background:none; border:none; color:#DC2626; font-size:1.1rem; cursor:pointer;">✕</button>
      </div>
    `;
    cartContainer.insertAdjacentHTML('beforeend', itemHTML);
  });

  grandTotalEl.textContent = `Rs. ${grandTotal.toLocaleString()}`;
}

function removeCartItem(index) {
  currentCart.splice(index, 1);
  renderCart();
}

// 5. بل مکمل کرنا (نقد یا ادھار)، اسٹاک کم کرنا اور رسید تیار کرنا
function finalizeBill(paymentMode) {
  if (currentCart.length === 0) {
    alert(currentLang === 'ur' ? 'بل میں کم از کم ایک سامان شامل کریں!' : 'Please add at least one item to the bill!');
    return;
  }

  const custName = document.getElementById('bill-cust-name').value.trim() || (currentLang === 'ur' ? 'نقد گاہک' : 'Walk-in Customer');
  const custPhone = document.getElementById('bill-cust-phone').value.trim();

  if (paymentMode === 'udhaar' && (!document.getElementById('bill-cust-name').value.trim())) {
    alert(currentLang === 'ur' ? 'ادھار بل کے لیے گاہک کا نام لکھنا ضروری ہے!' : 'Customer name is required for Udhaar bill!');
    return;
  }

  let totalAmount = 0;
  let totalProfit = 0;

  // اسٹاک سے فروخت شدہ مقدار خودکار کم کرنا
  currentCart.forEach(cartItem => {
    totalAmount += cartItem.total;
    totalProfit += cartItem.profit;

    const stockIndex = stockList.findIndex(s => s.id === cartItem.itemId);
    if (stockIndex !== -1) {
      stockList[stockIndex].qty = Math.max(0, Number((stockList[stockIndex].qty - cartItem.qty).toFixed(2)));
    }
  });

  localStorage.setItem('ak_inventory', JSON.stringify(stockList));

  // بل محفوظ کرنا
  const billRecord = {
    id: 'INV-' + Math.floor(1000 + Math.random() * 9000),
    customerName: custName,
    customerPhone: custPhone,
    items: [...currentCart],
    totalAmount: totalAmount,
    profit: totalProfit,
    paymentMode: paymentMode,
    date: new Date().toISOString().split('T')[0],
    synced: false
  };

  const allBills = JSON.parse(localStorage.getItem('ak_bills')) || [];
  allBills.push(billRecord);
  localStorage.setItem('ak_bills', JSON.stringify(allBills));

  // اگر بل ادھار (Udhaar) ہے تو خودکار کھاتہ میں بھی ڈال دیں
  if (paymentMode === 'udhaar') {
    const transactions = JSON.parse(localStorage.getItem('ak_transactions')) || [];
    transactions.push({
      id: Date.now(),
      customerName: custName,
      customerPhone: custPhone,
      amount: totalAmount,
      type: 'credit',
      note: `بل نمبر ${billRecord.id}`,
      date: billRecord.date,
      synced: false
    });
    localStorage.setItem('ak_transactions', JSON.stringify(transactions));
  }

  lastGeneratedBill = billRecord;
  showReceiptPreview(billRecord);

  // فارم اور کارٹ ری سیٹ کرنا
  currentCart = [];
  renderCart();
  populateStockDropdown();
  document.getElementById('bill-cust-name').value = '';
  document.getElementById('bill-cust-phone').value = '';
}

// 6. رسید اسکرین پر دکھانا
function showReceiptPreview(bill) {
  const receiptSec = document.getElementById('receipt-section');
  const shopName = localStorage.getItem('ak_shop_name') || 'اپنا کاروبار اسٹور';

  document.getElementById('rec-shop-name').textContent = shopName;
  document.getElementById('rec-meta').textContent = `${bill.id} | Date: ${bill.date} | ${bill.paymentMode.toUpperCase()}`;
  document.getElementById('rec-customer-info').innerHTML = `<strong>گاہک:</strong> ${bill.customerName} ${bill.customerPhone ? '(' + bill.customerPhone + ')' : ''}`;

  const itemsBody = document.getElementById('rec-items-body');
  itemsBody.innerHTML = '';

  bill.items.forEach(item => {
    itemsBody.innerHTML += `
      <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-bottom:4px;">
        <span>${item.name} (${item.qty} ${item.unit})</span>
        <span style="font-family:'Inter',sans-serif; direction:ltr;">Rs. ${item.total.toLocaleString()}</span>
      </div>
    `;
  });

  document.getElementById('rec-total-amount').textContent = `Rs. ${bill.totalAmount.toLocaleString()}`;
  receiptSec.style.display = 'block';
  receiptSec.scrollIntoView({ behavior: 'smooth' });
}

// 7. واٹس ایپ پر بل کی رسید شیئر کرنا
function shareBillOnWhatsApp() {
  if (!lastGeneratedBill) return;

  const shopName = localStorage.getItem('ak_shop_name') || 'Apna Karobar Store';
  let itemsText = '';
  lastGeneratedBill.items.forEach(i => {
    itemsText += `• ${i.name} (${i.qty} ${i.unit}) = Rs.${i.total}\n`;
  });

  const msg = `🧾 *${shopName} — ڈیجیٹل رسید*\nبل نمبر: ${lastGeneratedBill.id}\nتاریخ: ${lastGeneratedBill.date}\nگاہک: ${lastGeneratedBill.customerName}\n------------------\n${itemsText}------------------\n*کل رقم: Rs. ${lastGeneratedBill.totalAmount.toLocaleString()}*\nادائیگی: ${lastGeneratedBill.paymentMode === 'cash' ? 'نقد (Paid)' : 'ادھار (Khata)'}\nشکریہ!`;

  let cleanPhone = (lastGeneratedBill.customerPhone || '').replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('03')) {
    cleanPhone = '92' + cleanPhone.substring(1);
  }

  const encoded = encodeURIComponent(msg);
  const url = cleanPhone ? `https://wa.me{cleanPhone}?text=${encoded}` : `https://wa.me{encoded}`;
  window.open(url, '_blank');
}

