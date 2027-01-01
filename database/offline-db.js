/* =========================================================
   APNA KAROBAR - OFFLINE DATABASE & BACKUP MANAGER
   Developed by Javed Ahmad
   ========================================================= */

const OfflineDB = {
  // 1. تمام کاروباری ڈیٹا ایک جگہ اکٹھا کرنا
  getAllData() {
    return {
      shopName: localStorage.getItem('ak_shop_name') || 'Apna Karobar Store',
      inventory: JSON.parse(localStorage.getItem('ak_inventory')) || [],
      transactions: JSON.parse(localStorage.getItem('ak_transactions')) || [],
      bills: JSON.parse(localStorage.getItem('ak_bills')) || [],
      lastUpdated: new Date().toISOString()
    };
  },

  // 2. مکمل بیک اپ فائل (.json) ڈاؤن لوڈ کرنا
  exportBackupFile() {
    const data = this.getAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `ApnaKarobar-Backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // 3. بیک اپ فائل سے ڈیٹا واپس بحال (Restore) کرنا
  restoreFromBackup(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.shopName) localStorage.setItem('ak_shop_name', data.shopName);
      if (data.inventory) localStorage.setItem('ak_inventory', JSON.stringify(data.inventory));
      if (data.transactions) localStorage.setItem('ak_transactions', JSON.stringify(data.transactions));
      if (data.bills) localStorage.setItem('ak_bills', JSON.stringify(data.bills));
      return true;
    } catch (err) {
      console.error('Backup Restore Error:', err);
      return false;
    }
  }
};

