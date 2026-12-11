// Firebase কনসোল থেকে পাওয়া কী এখানে বসান (README দেখুন)
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyD3hqglZCcoE8J6jgbQhYocdDwC3GVbEio",
  authDomain: "projukti-mess-21efa.firebaseapp.com",
  projectId: "projukti-mess-21efa",
  storageBucket: "projukti-mess-21efa.firebasestorage.app",
  messagingSenderId: "357796709653",
  appId: "1:357796709653:web:5d77e26d0285643256151c",
  measurementId: "G-TBFG7VSGYS"
};

// Firebase কনসোল > Project settings > Cloud Messaging > Web Push certificates > "Generate key pair" চেপে যে লম্বা কী পাবেন সেটা এখানে বসান
export const vapidKey = "BMW31ThT4h_eVgVPIh5s7FEsmYpijsGTbPgwCUxF-kj-BriW5q-pUkUUGIfpOziHDlUNn2jEEXLG8-hUqakEoMA";

// Cloudflare Worker এর ঠিকানা (README গ-২ ধাপ), যেমন https://mess-push.আপনার-নাম.workers.dev
export const pushUrl = "https://mess-push.porjuktimess.workers.dev";
