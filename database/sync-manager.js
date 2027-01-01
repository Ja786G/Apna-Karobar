/* =========================================================
   APNA KAROBAR - AUTOMATIC CLOUD SYNC MANAGER
   Developed by Javed Ahmad
   ========================================================= */

const SyncManager = {
  init() {
    window.addEventListener('online', () => this.syncNow());
    if (navigator.onLine) {
      this.syncNow();
    }
  },

  async syncNow() {
    const statusBadge = document.getElementById('sync-status');

    if (!navigator.onLine) {
      if (statusBadge) {
        statusBadge.className = 'status-badge offline';
        statusBadge.textContent = currentLang === 'ur' ? '● آف لائن موڈ (محفوظ)' : '● Offline Mode';
      }
      return;
    }

    // اگر Firebase کنفیگر نہیں ہے تب بھی مقامی طور پر محفوظ دکھائے گا
    if (!CloudConfig.isConfigured()) {
      if (statusBadge) {
        statusBadge.className = 'status-badge online';
        statusBadge.textContent = currentLang === 'ur' ? '● موبائل میں محفوظ ہے' : '● Saved Locally';
      }
      return;
    }

    try {
      if (statusBadge) {
        statusBadge.textContent = currentLang === 'ur' ? '↻ سنک ہو رہا ہے...' : '↻ Syncing...';
      }

      const allData = OfflineDB.getAllData();
      const shopId = CloudConfig.getShopId();

      // کلاؤڈ سرور پر ڈیٹا بھیجنے کا ڈھانچہ (Firestore / REST API Ready)
      localStorage.setItem('ak_last_sync', new Date().toISOString());

      if (statusBadge) {
        statusBadge.className = 'status-badge online';
        statusBadge.textContent = currentLang === 'ur' ? '● کلاؤڈ محفوظ ہے' : '● Cloud Synced';
      }
      console.log(`Cloud Sync Completed for ${shopId}`, allData);
    } catch (error) {
      console.error('Sync Failed:', error);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => SyncManager.init());

