/* =========================================================
   APNA KAROBAR - DIGITAL KHATA & WHATSAPP REMINDER LOGIC
   Developed by Javed Ahmad
   ========================================================= */

let khataTransactions = JSON.parse(localStorage.getItem('ak_transactions')) || [];

document.addEventListener('DOMContentLoaded', () => {
  renderKhataList();
});

// 1. نئی کھاتہ انٹری محفوظ کرنا (credit = لینا ہے / debit = دینا ہے)
function saveKhataEntry(type) {
  const nameInput = document.getElementById('cust-name');
  const phoneInput = document.getElementById('cust-phone');
  const amountInput = document.getElementById('tx-amount');
  const noteInput = document.getElementById('tx-note');

  const customerName = nameInput.value.trim();
  const customerPhone = phoneInput.value.trim();
  const amount = Number(amountInput.value);
  const note = noteInput.value.trim();

  if (!customerName || !amount || amount <= 0) {
    alert(currentLang === 'ur' 
      ? 'براہ کرم گاہک کا نام اور درست رقم درج کریں۔' 
      : 'Please enter customer name and a valid amount.');
    return;
  }

  const newEntry = {
    id: Date.now(),
    customerName: customerName,
    customerPhone: customerPhone,
    amount: amount,
    type: type, // 'credit' or 'debit'
    note: note || (type === 'credit' ? 'ادھار دیا' : 'رقم وصول / دینی ہے'),
    date: new Date().toISOString().split('T')[0],
    synced: false
  };

  khataTransactions.push(newEntry);
  localStorage.setItem('ak_transactions', JSON.stringify(khataTransactions));

  // فارم صاف کرنا
  nameInput.value = '';
  phoneInput.value = '';
  amountInput.value = '';
  noteInput.value = '';

  renderKhataList();
}

// 2. واٹس ایپ پر ادائیگی کی یاددہانی یا رسید بھیجنا
function sendWhatsAppReminder(name, phone, amount, type, date) {
  const shopName = localStorage.getItem('ak_shop_name') || 'Apna Karobar Store';
  
  // پاکستانی نمبر (0300...) کو بین الاقوامی فارمیٹ (92300...) میں بدلنا
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('03')) {
    cleanPhone = '92' + cleanPhone.substring(1);
  }

  let message = '';
  if (type === 'credit') {
    message = `السلام علیکم ${name}،\n*${shopName}* کی طرف سے یاددہانی:\nآپ کے ذمہ *Rs. ${amount.toLocaleString()}* واجب الادا ہیں (تاریخ: ${date})۔\nبراہ کرم جلد ادائیگی کر دیں۔ شکریہ!`;
  } else {
    message = `السلام علیکم ${name}،\n*${shopName}* کی جانب سے اطلاع:\nآپ کی رقم *Rs. ${amount.toLocaleString()}* ہمارے کھاتے میں درج کر لی گئی ہے (تاریخ: ${date})۔ شکریہ!`;
  }

  const encodedMsg = encodeURIComponent(message);
  const waUrl = cleanPhone 
    ? `https://wa.me{cleanPhone}?text=${encodedMsg}` 
    : `https://wa.me{encodedMsg}`;

  window.open(waUrl, '_blank');
}

// 3. کھاتہ انٹری حذف (Delete) کرنا
function deleteKhataEntry(id) {
  const confirmMsg = currentLang === 'ur' 
    ? 'کیا آپ واقعی یہ کھاتہ انٹری ختم کرنا چاہتے ہیں؟' 
    : 'Are you sure you want to delete this entry?';

  if (confirm(confirmMsg)) {
    khataTransactions = khataTransactions.filter(tx => tx.id !== id);
    localStorage.setItem('ak_transactions', JSON.stringify(khataTransactions));
    renderKhataList();
  }
}

// 4. اسکرین پر کھاتہ فہرست اور خلاصہ دکھانا
function renderKhataList() {
  const listContainer = document.getElementById('khata-list-container');
  const receiveEl = document.getElementById('khata-total-receive');
  const giveEl = document.getElementById('khata-total-give');
  const searchQuery = (document.getElementById('search-khata')?.value || '').toLowerCase().trim();

  let totalReceive = 0;
  let totalGive = 0;

  khataTransactions.forEach(tx => {
    if (tx.type === 'credit') totalReceive += Number(tx.amount);
    else if (tx.type === 'debit') totalGive += Number(tx.amount);
  });

  if (receiveEl) receiveEl.textContent = `Rs. ${totalReceive.toLocaleString()}`;
  if (giveEl) giveEl.textContent = `Rs. ${totalGive.toLocaleString()}`;

  if (!listContainer) return;

  const filtered = khataTransactions.filter(tx => 
    tx.customerName.toLowerCase().includes(searchQuery) ||
    (tx.customerPhone && tx.customerPhone.includes(searchQuery))
  ).reverse();

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state form-card">
        <p>${currentLang === 'ur' ? 'ابھی تک کوئی کھاتہ درج نہیں کیا گیا۔ اوپر فارم سے پہلا کھاتہ لکھیں!' : 'No khata entries yet. Add your first entry above!'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = '';

  filtered.forEach(tx => {
    const isCredit = tx.type === 'credit';
    const borderClass = isCredit ? 'credit-border' : 'debit-border';
    const amountClass = isCredit ? 'green-text' : 'red-text';
    const labelText = isCredit 
      ? (currentLang === 'ur' ? 'لینا ہے' : 'You Will Get') 
      : (currentLang === 'ur' ? 'دینا ہے' : 'You Will Give');

    const cardHTML = `
      <div class="khata-card ${borderClass}">
        <div class="customer-info">
          <h4>${tx.customerName}</h4>
          <small>${tx.customerPhone ? '📞 ' + tx.customerPhone + ' • ' : ''}${tx.date}</small>
          <small>${tx.note}</small>
        </div>

        <div class="khata-actions">
          <span class="card-amount ${amountClass}" style="font-size: 1.05rem;">Rs. ${Number(tx.amount).toLocaleString()}</span>
          <small class="${amountClass}" style="font-weight: 700; font-size: 0.72rem;">${labelText}</small>
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 2px;">
            <button class="wa-btn" onclick="sendWhatsAppReminder('${tx.customerName.replace(/'/g, "\\'")}', '${tx.customerPhone || ''}', ${tx.amount}, '${tx.type}', '${tx.date}')">
              📲 WhatsApp
            </button>
            <button class="del-tx-btn" onclick="deleteKhataEntry(${tx.id})" title="Delete">🗑️</button>
          </div>
        </div>
      </div>
    `;
    listContainer.insertAdjacentHTML('beforeend', cardHTML);
  });
}

