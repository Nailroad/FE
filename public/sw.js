/*
 * 서비스 워커 - 푸시 알림만 처리 (페이지 캐시 X → 예전 화면이 남는 문제 없음)
 * - FCM이 보낸 알림을 받아 휴대폰 알림으로 띄움 (앱이 꺼져 있어도)
 * - 알림을 누르면 data.link 화면을 엶. 없으면 알림 목록
 */

const DEFAULT_LINK = "/notifications";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// FCM 웹 푸시 형식: { notification: { title, body }, data: { ... } }
self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { body: event.data ? event.data.text() : "" } };
  }

  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title || "Nailroad";

  event.waitUntil(
    self.registration.showNotification(title, {
      body: notification.body || data.body || "",
      icon: "/icons/icon-192.png",
      data: { link: data.link || DEFAULT_LINK },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.link || DEFAULT_LINK, self.location.origin).href;

  // 이미 열린 앱 창이 있으면 그 창에서 이동, 없으면 새로 엶
  // 열린 창 이동이 실패하면(서비스 워커가 관리하지 않는 창 등) 새 창으로
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const opened = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (opened) {
        return opened
          .focus()
          .then(() => opened.navigate(url))
          .catch(() => self.clients.openWindow(url));
      }
      return self.clients.openWindow(url);
    }),
  );
});
