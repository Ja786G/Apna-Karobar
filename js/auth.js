/* =========================================================
   APNA KAROBAR - 4-DIGIT PIN SECURITY LOCK & AUTH
   Developed by Javed Ahmad
   ========================================================= */

const AppAuth = {
  // نیا PIN کوڈ سیٹ کرنا
  setPin() {
    const msg = currentLang === 'ur' 
      ? 'اپنی ایپ کی حفاظت کے لیے 4 ہندسوں کا نیا PIN کوڈ لکھیں (مثلاً 1234):' 
      : 'Enter a new 4-digit security PIN (e.g., 1234):';
    const newPin = prompt(msg);

    if (newPin && /^\d{4}$/.test(newPin.trim())) {
      localStorage.setItem('ak_app_pin', newPin.trim());
      alert(currentLang === 'ur' ? '✅ سیکیورٹی PIN کامیابی سے لگ گیا!' : '✅ Security PIN enabled!');
    } else if (newPin !== null) {
      alert(currentLang === 'ur' ? '❌ براہ کرم صرف 4 ہندسے درج کریں۔' : '❌ Please enter exactly 4 digits.');
    }
  },

  // PIN لاک ختم کرنا
  removePin() {
    localStorage.removeItem('ak_app_pin');
    sessionStorage.removeItem('ak_unlocked');
    alert(currentLang === 'ur' ? 'PIN لاک ختم کر دیا گیا ہے۔' : 'PIN lock removed.');
  },

  // ایپ کھلتے وقت PIN چیک کرنا
  verifyOnLoad() {
    const savedPin = localStorage.getItem('ak_app_pin');
    if (!savedPin) return; // اگر PIN نہیں لگا ہوا تو سیدھا کھل جائے

    if (sessionStorage.getItem('ak_unlocked') === 'true') return;

    const entered = prompt(
      currentLang === 'ur' 
        ? '🔒 Apna Karobar محفوظ ہے! کھولنے کے لیے اپنا 4 ہندسوں کا PIN درج کریں:' 
        : '🔒 Apna Karobar is locked! Enter your 4-digit PIN:'
    );

    if (entered === savedPin) {
      sessionStorage.setItem('ak_unlocked', 'true');
    } else {
      alert(currentLang === 'ur' ? '❌ غلط PIN کوڈ! دوبارہ کوشش کریں۔' : '❌ Incorrect PIN! Try again.');
      location.reload();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => AppAuth.verifyOnLoad());

