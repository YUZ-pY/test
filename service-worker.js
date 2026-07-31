// اسم الكاش — غيّر الرقم كل ما تحدّث محتوى التطبيق عشان يتحدث عند المستخدمين
const CACHE_NAME = "planner-app-v1";

const APP_SHELL = [
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// عند التنصيب: خزّن كل ملفات التطبيق في الكاش فوراً
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// عند التفعيل: احذف أي نسخ كاش قديمة من إصدارات سابقة
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// استراتيجية "الكاش أولاً": يشتغل من الكاش دائماً (بدون إنترنت)،
// وإذا صار تحديث بالملفات على السيرفر بيتحدث الكاش بصمت بالخلفية لمرة الجاية
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
