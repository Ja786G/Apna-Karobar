const CACHE_NAME = 'apna-karobar-v1';

// وہ تمام فائلیں جو انٹرنیٹ نہ ہونے پر بھی موبائل میں کھلیں گی
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './pages/khata.html',
  './pages/inventory.html',
  './pages/billing.html',
  './pages/reports.html',
  './assets/css/style.css',
  './assets/css/urdu-rtl.css',
  './js/app.js',
  './js/auth.js',
  './js/khata-logic.js',
  './js/inventory-logic.js',
  './js/billing-logic.js',
  './js/reports-logic.js',
  './database/firebase-config.js',
  './database/offline-db.js',
  './database/sync-manager.js'
];

// 1. ایپ انسٹال ہوتے ہی تمام فائلوں کو محفوظ (Cache) کرنا
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Apna Karobar: فائلیں آف لائن استعمال کے لیے محفوظ ہو رہی ہیں');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. پرانے کیشے (Old Cache) کو صاف کرنا
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. انٹرنیٹ نہ ہونے پر محفوظ شدہ فائلوں سے ایپ چلانا
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // اگر فائل میموری میں موجود ہے تو فوراً دکھائیں، ورنہ انٹرنیٹ سے لائیں
      return cachedResponse || fetch(event.request).catch(() => {
        // اگر آف لائن ہیں اور کوئی نیا صفحہ مانگا جائے تو ہوم پیج دکھائیں
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

