import { getToken, onMessage } from 'firebase/messaging'
import { auth, getMessagingInstance, isFirebaseConfigured } from './firebase'
import { saveUserFcmToken } from './coupleService'

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY?.trim() || ''

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator
  )
}

export function getNotificationPermissionState() {
  if (!isPushSupported()) return 'unsupported'
  return Notification.permission // 'default' | 'granted' | 'denied'
}

export async function enablePushNotifications(uid) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase must be configured before enabling notifications.')
  }
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported in this browser.')
  }
  if (!VAPID_KEY) {
    throw new Error(
      'Missing VITE_FIREBASE_VAPID_KEY in environment variables.'
    )
  }

  const permission = await Notification.requestPermission()
  if (permission === 'denied') {
    throw new Error(
      'Notifications are blocked. Enable them in your browser site settings.'
    )
  }
  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.')
  }

  const messaging = await getMessagingInstance()
  if (!messaging) {
    throw new Error('Firebase Messaging is not supported on this device.')
  }

  const registration = await navigator.serviceWorker.register(
    '/firebase-messaging-sw.js'
  )
  await navigator.serviceWorker.ready

  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration,
  })

  if (!token) {
    throw new Error('Could not generate a notification token.')
  }

  const targetUid = uid || auth?.currentUser?.uid
  await saveUserFcmToken(targetUid, token)
  return token
}

/**
 * Listens for FCM push messages while the app tab is open in the foreground.
 * Returns an async cleanup function.
 */
export async function subscribeToForegroundMessages(onPayload) {
  if (!isFirebaseConfigured || !isPushSupported()) return () => {}
  const messaging = await getMessagingInstance()
  if (!messaging) return () => {}
  return onMessage(messaging, (payload) => {
    if (onPayload) onPayload(payload)
  })
}

/**
 * Triggers the Vercel serverless push endpoint cleanly without blocking UI actions.
 * Skips gracefully when unpaired (missing coupleId or recipientUid).
 */
export async function sendPushNotification({
  coupleId,
  recipientUid,
  senderName,
  title,
  body,
  url,
  tag,
}) {
  if (!isFirebaseConfigured) return { ok: false, reason: 'unconfigured' }
  if (!coupleId || !recipientUid) return { ok: false, reason: 'unpaired' }

  try {
    const user = auth?.currentUser
    if (!user) return { ok: false, reason: 'unauthenticated' }
    const idToken = await user.getIdToken()

    const safeUrl =
      url || (typeof window !== 'undefined' ? window.location.origin : '')

    const res = await fetch('/api/send-push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        coupleId,
        recipientUid,
        senderName,
        title,
        body,
        url: safeUrl,
        tag,
      }),
    })

    let data = null
    try {
      data = await res.json()
    } catch {
      data = null
    }

    if (!res.ok) {
      console.warn('[Push] /api/send-push failed:', res.status, data?.error || data)
      return { ok: false, status: res.status, data }
    }

    if (data?.sent === 0) {
      console.warn('[Push] No notifications delivered:', data)
    }

    return { ok: true, status: res.status, data }
  } catch (err) {
    console.warn('[Push] Request error:', err?.message || err)
    return { ok: false, error: err?.message }
  }
}
