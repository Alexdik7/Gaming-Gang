// Nur für Mitteilungen: zeigt die Nachricht an und öffnet beim Antippen die App.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (err) { /* ohne Inhalt */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Postfach', { body: d.body || '', icon: 'icon.svg', tag: 'postfach' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => (l[0] ? l[0].focus() : self.clients.openWindow('/'))));
});
