/* =========================================================
   APNA KAROBAR - CORE APP LOGIC & BILINGUAL ENGINE
   Developed by Javed Ahmad
   ========================================================= */

// 1. ایپ کھلتے ہی تمام سیٹنگز لوڈ کرنا
document.addEventListener('DOMContentLoaded', () => {
  initLanguage();
  initShopName();
  updateNetworkStatus();
  loadDashboardStats();
});

// =========================================================
// 2. دو لسانی نظام (Urdu <-> English Language Switcher)
// =========================================================
let currentLang = localStorage.getItem('ak_language') || 'ur';

function initLanguage() {
  applyLanguage(currentLang);
}

function toggleLanguage() {
  currentLang = currentLang === 'ur' ? 'en' : 'ur';
  localStorage.setItem('ak_language', currentLang);
  applyLanguage(currentLang);
}

function applyLanguage(lang) {
  const htmlTag = document.documentElement;
  const langBtn = document.getElementById('lang-toggle-btn');

  // سمت اور زبان کی تبدیلی (RTL یا LTR)
  if (lang === 'ur') {
    htmlTag.setAttribute('lang', 'ur');
    htmlTag.setAttribute('dir', 'rtl');
    if (langBtn) langBtn.textContent = 'English';
  } else {
    htmlTag.setAttribute('lang', 'en');
    htmlTag.setAttribute('dir', 'ltr');
    if (langBtn) langBtn.textContent = 'اردو';
  }

  // تمام عناصر کا متن منتخب زبان کے مطابق تبدیل کرنا
  const translatableElements = document.querySelectorAll('[data-ur][data-en]');
  translatableElements.forEach((el) => {
    el.textContent = el.getAttribute(`data-${lang}`);
  });

  // انٹرنیٹ اسٹیٹس کا متن بھی زبان کے مطابق اپ ڈیٹ کرنا
  updateNetworkStatus();
}

// =========================================================
// 3. دکان کا نام سیٹ اور محفوظ کرنا (Shop Name Setup)
// =========================================================
function initShopName() {
  const shopNameEl = document.getElementById('shop-name');
  if (!shopNameEl) return;

  const savedShopName = localStorage.getItem('ak_shop_name');
  if (savedShopName) {
    shopNameEl.textContent = savedShopName;
  }

  // دکان کے نام پر کلک کر کے نام تبدیل کرنے کی سہولت
  shopNameEl.style.cursor = 'pointer';
  shopNameEl.title = 'نام تبدیل کرنے کے لیے کلک کریں';
  shopNameEl.addEventListener('click', () => {
    const promptMsg = currentLang === 'ur' 
      ? 'اپنی دکان یا کاروبار کا نام درج کریں:' 
      : 'Enter your Shop or Business Name:';
    const newName = prompt(promptMsg, shopNameEl.textContent);
    if (newName && newName.trim() !== '') {
      shopNameEl.textContent = newName.trim();
      localStorage.setItem('ak_shop_name', newName.trim());
    }
  });
}

// =========================================================
// 4. لائیو انٹرنیٹ اور کلاؤڈ اسٹیٹس (Online / Offline Detection)
// =========================================================
function updateNetworkStatus() {
  const statusBadge = document.getElementById('sync-status');
  if (!statusBadge) return;

  if (navigator.onLine) {
    statusBadge.className = 'status-badge online';
    statusBadge.textContent = currentLang === 'ur' 
      ? '● کلاؤڈ محفوظ ہے' 
      : '● Cloud Synced';
  } else {
    statusBadge.className = 'status-badge offline';
    statusBadge.textContent = currentLang === 'ur' 
      ? '● آف لائن موڈ (محفوظ)' 
      : '● Offline Mode (Saved)';
  }
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

// =========================================================
// 5. ڈیش بورڈ کے اعداد و شمار اور حالیہ لین دین لوڈ کرنا
// =========================================================
function loadDashboardStats() {
  // مقامی اسٹوریج سے کھاتہ اور بل کا ڈیٹا حاصل کرنا
  const transactions = JSON.parse(localStorage.getItem('ak_transactions')) || [];
  const bills = JSON.parse(localStorage.getItem('ak_bills')) || [];

  // آج کی تاریخ (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. آج کی کل فروخت (Today's Sale) کا حساب
  let todaySale = 0;
  bills.forEach(bill => {
    if (bill.date && bill.date.startsWith(todayStr)) {
      todaySale += Number(bill.totalAmount || 0);
    }
  });

  // 2. کل لینا ہے (Credit) اور کل دینا ہے (Debit) کا حساب
  let totalReceive = 0;
  let totalGive = 0;

  transactions.forEach(tx => {
    if (tx.type === 'credit') {
      totalReceive += Number(tx.amount || 0);
    } else if (tx.type === 'debit') {
      totalGive += Number(tx.amount || 0);
    }
  });

  // اسکرین پر رقم دکھانا
  const todaySaleEl = document.getElementById('today-sale-amount');
  const receiveEl = document.getElementById('total-receive');
  const giveEl = document.getElementById('total-give');

  if (todaySaleEl) todaySaleEl.textContent = `Rs. ${todaySale.toLocaleString()}`;
  if (receiveEl) receiveEl.textContent = `Rs. ${totalReceive.toLocaleString()}`;
  if (giveEl) giveEl.textContent = `Rs. ${totalGive.toLocaleString()}`;

  // 3. حالیہ لین دین (Recent Activity) کی فہرست دکھانا
  renderRecentTransactions(transactions);
}

function renderRecentTransactions(transactions) {
  const listContainer = document.getElementById('recent-transactions-list');
  if (!listContainer) return;

  if (transactions.length === 0) return;

  // آخری 5 لین دین اوپر دکھانا
  const recentFive = transactions.slice(-5).reverse();
  listContainer.innerHTML = '';

  recentFive.forEach(tx => {
    const isCredit = tx.type === 'credit';
    const amountClass = isCredit ? 'green-text' : 'red-text';
    const sign = isCredit ? '+' : '-';

    const itemHTML = `
      <div class="transaction-item">
        <div class="tx-info">
          <h4>${tx.customerName || 'گاہک'}</h4>
          <small>${tx.note || ''} • ${tx.date || ''}</small>
        </div>
        <div class="tx-amount ${amountClass}">
          ${sign} Rs. ${Number(tx.amount).toLocaleString()}
        </div>
      </div>
    `;
    listContainer.insertAdjacentHTML('beforeend', itemHTML);
  });
}

