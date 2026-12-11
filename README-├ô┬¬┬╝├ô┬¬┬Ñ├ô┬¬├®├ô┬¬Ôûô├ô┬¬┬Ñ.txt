মেস হিসাব: APK বানানোর প্রজেক্ট
================================

এই ফোল্ডারটাই পুরো অ্যাপ। এখানে দুই ধাপ আছে:
  ক) অনলাইন ডেটাবেস ও লগইন চালু করা (Firebase, বিনামূল্যে)
  খ) অ্যাপটা ইন্টারনেটে রেখে APK বানানো

সময় লাগবে আনুমানিক ২০ থেকে ৩০ মিনিট। বাটনের নাম সাইটে একটু আলাদা হতে পারে।

ক) Firebase চালু করা
---------------------
১. console.firebase.google.com এ যান, মাস্টার জিমেইল দিয়ে ঢুকুন।
২. "Add project" চাপুন, যেকোনো নাম দিন (যেমন mess-hisab), Analytics বন্ধ রাখুন।
৩. প্রজেক্টের ভেতরে "Web" আইকন (</>) চেপে একটা ওয়েব অ্যাপ যোগ করুন।
   যে firebaseConfig কোড দেখাবে, তার apiKey, authDomain, projectId, appId
   এই ফোল্ডারের firebase-config.js ফাইলে PASTE... লেখার জায়গায় বসান।
৪. Build > Authentication > Get started > Sign-in method > "Email/Password" চালু করুন।
৫. Authentication > Users > Add user। তিনজন যোগ করুন:
      ইমেইল: soikot@mess.app          পাসওয়ার্ড: SOIKOT4321      (মালিক)
      ইমেইল: mess.manager@mess.app    পাসওয়ার্ড: Mess manager    (ম্যানেজার)
      ইমেইল: ragular@mess.app         পাসওয়ার্ড: Ragular         (দর্শক)
   অ্যাপের লগইনে আইডি লিখবেন "Soikot", "Mess manager", "Ragular"
   (অ্যাপ নিজে এগুলোকে ওপরের ইমেইলে বদলে নেয়। আইডির ফাঁকা জায়গা বদলে ডট হয়।)
৬. Build > Firestore Database > Create database। Production mode বেছে নিন, যেকোনো রিজিয়ন।
৭. Firestore এর "Rules" ট্যাবে সব মুছে এই ফোল্ডারের firestore.rules ফাইলের লেখা বসান, Publish চাপুন।
   (এই নিয়মই আসল নিরাপত্তা। কোন ইমেইল কী পারবে সেটা এখানেই বাঁধা।)

খ) অ্যাপ অনলাইনে রাখা ও APK বানানো
-----------------------------------
৯. এই ফোল্ডার (firebase-config.js ভরার পর) app.netlify.com/drop পেজে টেনে ফেলুন।
   একটা লিংক পাবেন (যেমন https://xxxx.netlify.app)। ব্রাউজারে খুলে লগইন করে দেখে নিন।
   লিংকটা স্থায়ী রাখতে Netlify তে বিনামূল্যে অ্যাকাউন্ট খুলে নিন।
১০. pwabuilder.com এ যান, ওই লিংক বসিয়ে Start চাপুন।
    ফলাফল পাতায় "Package for stores" > Android বেছে নিন, Generate চাপুন।
    যে ZIP নামবে তার ভেতরে .apk ফাইল থাকবে।
১১. APK ফোনে পাঠান (হোয়াটসঅ্যাপ, ড্রাইভ বা ব্লুটুথ)। ফোনের সেটিংসে "অজানা উৎস থেকে ইনস্টল" চালু করে ইনস্টল করুন।
    এই APK বন্ধুদের ও ম্যানেজারদেরও পাঠাতে পারবেন।

জেনে রাখুন
-----------
* নেট ছাড়া অ্যাপ খুললে আগের হিসাব দেখা যায় ও লেখা যায়। নেট এলে নিজে থেকে অনলাইনে মিলে যায়।
  তবে প্রথমবার লগইনে ইন্টারনেট লাগবে, আর অ্যাপটা অন্তত একবার নেট দিয়ে খুলতে হবে।
* "লগইন সেভ রাখুন" টিক দিলে পরের বার নিজে ঢুকবে। না দিলে অ্যাপ বন্ধ করলে লগআউট হয়ে যাবে।
* PWABuilder এর APK তে উপরে ব্রাউজারের ঠিকানার লাইন দেখা যেতে পারে। সেটা ঠিক করতে
  PWABuilder এর দেওয়া assetlinks.json ফাইলটা অ্যাপের ফোল্ডারে ".well-known" ফোল্ডারে রেখে আবার আপলোড করতে হয়।
  না করলেও অ্যাপ কাজ করবে।
* পাসওয়ার্ড বদলাতে Firebase এর Authentication > Users থেকে বদলান। নতুন আইডি যোগ করতে হলে আমাকে বলুন, কোড ও নিয়ম দুটোই বদলাতে হবে।
* Google Drive এ ব্যাকআপ: অ্যাপের "আমার খাতা" থেকে Excel বা JSON নামিয়ে ড্রাইভে রাখুন।
* এই প্রজেক্ট আমি Firebase এর আসল সার্ভারের সাথে চালিয়ে দেখিনি। কোথাও আটকে গেলে স্ক্রিনশট দিলে ঠিক করে দেব।

গ) অ্যাপ বন্ধ থাকলেও নোটিফিকেশন (ফ্রি, কার্ড লাগে না)
-----------------------------------------------------
গ-১. Firebase কনসোলে
  ১. Project settings (গিয়ার আইকন) > Cloud Messaging > "Web Push certificates" > "Generate key pair"।
     যে লম্বা কী পাবেন সেটা firebase-config.js এ PASTE_VAPID_KEY_HERE এর জায়গায় বসান।
  ২. Project settings > Service accounts > "Generate new private key" চাপুন। একটা .json ফাইল নামবে।
     এটা গোপন রাখুন, কাউকে পাঠাবেন না, অ্যাপের ফোল্ডারেও রাখবেন না।
  ৩. Firestore > Rules ট্যাবে এই ফোল্ডারের নতুন firestore.rules ফাইলের লেখা বসিয়ে Publish করুন (fcmTokens এর নিয়ম যোগ হয়েছে)।
গ-২. Cloudflare এ (dash.cloudflare.com, বিনামূল্যে অ্যাকাউন্ট, কার্ড লাগে না)
  ১. Workers & Pages > Create > "Hello World" Worker বানান, নাম দিন mess-push, Deploy চাপুন।
  ২. "Edit code" চাপুন, সব মুছে cloudflare/worker.js ফাইলের পুরো লেখা বসান, Deploy চাপুন।
  ৩. Settings > Variables and Secrets > Add: Type = Secret, নাম = SA_JSON, মান = ওই .json ফাইলের পুরো লেখা (খুলে কপি করে)। Deploy চাপুন।
  ৪. Worker এর ঠিকানাটা (https://mess-push.xxxx.workers.dev) কপি করে firebase-config.js এ PASTE_WORKER_URL_HERE এর জায়গায় বসান।
গ-৩. অ্যাপ
  ফোল্ডারটা আবার Netlify তে আপলোড করুন। APK আবার বানাতে হবে না।
  প্রত্যেক সদস্য একবার অ্যাপ খুলে নোটিফিকেশন Allow করবেন। এরপর অ্যাপ বন্ধ থাকলেও নতুন চ্যাট ও নোটিস ফোনে পপ-আপ আসবে।
  ফোনের সেটিংসে অ্যাপের নোটিফিকেশন বন্ধ না থাকা আর ব্যাটারি "Restricted" না থাকা দরকার।
