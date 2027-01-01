/* =========================================================
   APNA KAROBAR - CLOUD DATABASE (FIREBASE) CONFIGURATION
   Developed by Javed Ahmad
   ========================================================= */

// جب آپ Firebase Console پر نیا پروجیکٹ بنائیں تو اپنی keys یہاں پیسٹ کریں
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "https://firebaseapp.com",
  projectId: "apna-karobar-app",
  storageBucket: "https://appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:000000000000"
};

// کلاؤڈ کنکشن اسٹیٹس چیک کرنا
const CloudConfig = {
  isConfigured() {
    return firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY";
  },

  getShopId() {
    let shopId = localStorage.getItem('ak_cloud_shop_id');
    if (!shopId) {
      shopId = 'shop_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      localStorage.setItem('ak_cloud_shop_id', shopId);
    }
    return shopId;
  }
};

