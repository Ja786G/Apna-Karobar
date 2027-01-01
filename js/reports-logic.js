/* =========================================================
   APNA KAROBAR - PROFIT & LOSS REPORTS ANALYTICS LOGIC
   Developed by Javed Ahmad
   ========================================================= */

let currentPeriod = 'today';

document.addEventListener('DOMContentLoaded', () => {
  generateReport('today');
});

// 1. مدت تبدیل کرنا (Today, Week, Month, All)
function changeReportPeriod(period, btnEl) {
  currentPeriod = period;

  document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  generateReport(period);
}

// 2. منتخب مدت کے مطابق منافع اور فروخت کا حساب لگانا
function generateReport(period) {
  const allBills = JSON.parse(localStorage.getItem('ak_bills')) || [];
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const filteredBills = allBills.filter(bill => {
    if (!bill.date) return false;
    if (period === 'all') return true;
    if (period === 'today') return bill.date === todayStr;

    const billDate = new Date(bill.date);
    const diffDays = (now - billDate) / (1000 * 60 * 60 * 24);

    if (period === 'week') return diffDays <= 7;
    if (period === 'month') return diffDays <= 30;
    return true;
  });

  let totalSale = 0;
  let netProfit = 0;
  let cashSale = 0;
  let udhaarSale = 0;

  filteredBills.forEach(bill => {
    const amount = Number(bill.totalAmount || 0);
    const profit = Number(bill.profit || 0);

    totalSale += amount;
    netProfit += profit;

    if (bill.paymentMode === 'cash') {
      cashSale += amount;
    } else {
      udhaarSale += amount;
    }
  });

  // اسکرین پر اعداد و شمار دکھانا
  const profitEl = document.getElementById('rep-net-profit');
  const saleEl = document.getElementById('rep-total-sale');
  const countEl = document.getElementById('rep-bill-count');
  const cashTextEl = document.getElementById('rep-cash-text');
  const udhaarTextEl = document.getElementById('rep-udhaar-text');

  if (profitEl) profitEl.textContent = `Rs. ${netProfit.toLocaleString()}`;
  if (saleEl) saleEl.textContent = `Rs. ${totalSale.toLocaleString()}`;
  if (countEl) countEl.textContent = filteredBills.length;

  if (cashTextEl) cashTextEl.textContent = `Rs. ${cashSale.toLocaleString()}`;
  if (udhaarTextEl) udhaarTextEl.textContent = `Rs. ${udhaarSale.toLocaleString()}`;

  // چارٹ کی لکیروں (Progress Bars) کی چوڑائی سیٹ کرنا
  const cashPercent = totalSale > 0 ? Math.round((cashSale / totalSale) * 100) : 0;
  const udhaarPercent = totalSale > 0 ? Math.round((udhaarSale / totalSale) * 100) : 0;

  const barCash = document.getElementById('bar-cash');
  const barUdhaar = document.getElementById('bar-udhaar');

  if (barCash) barCash.style.width = `${cashPercent}%`;
  if (barUdhaar) barUdhaar.style.width = `${udhaarPercent}%`;

  renderReportBills(filteredBills);
}

// 3. بلز کی تفصیلی فہرست دکھانا
function renderReportBills(bills) {
  const listContainer = document.getElementById('report-bills-list');
  if (!listContainer) return;

  if (bills.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state">
        <p>${typeof currentLang !== 'undefined' && currentLang === 'en' ? 'No bills recorded for this period.' : 'اس مدت میں کوئی بل نہیں بنایا گیا۔'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = '';

  bills.slice().reverse().forEach(bill => {
    const isCash = bill.paymentMode === 'cash';
    const badgeColor = isCash ? 'green-text' : 'red-text';
    const profitVal = Number(bill.profit || 0);

    const rowHTML = `
      <div class="bill-history-item">
        <div>
          <strong style="color: var(--navy-primary); font-size: 0.95rem;">${bill.customerName}</strong>
          <small style="display: block; color: var(--text-muted); font-size: 0.75rem;">${bill.id} • ${bill.date}</small>
        </div>
        <div style="text-align: left;">
          <span class="${badgeColor}" style="font-family: 'Inter', sans-serif; font-weight: 800; display: block; direction: ltr;">
            Rs. ${Number(bill.totalAmount).toLocaleString()}
          </span>
          <small class="green-text" style="font-family: 'Inter', sans-serif; font-size: 0.74rem; direction: ltr;">
            Profit: +Rs.${profitVal.toLocaleString()}
          </small>
        </div>
      </div>
    `;
    listContainer.insertAdjacentHTML('beforeend', rowHTML);
  });
}

