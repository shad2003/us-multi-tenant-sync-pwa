/* eslint-disable no-undef */
// Compatibility bridge: existing devices that registered /sw.js will
// automatically receive the unified FCM + PWA service worker on update.
importScripts('/firebase-messaging-sw.js')
