import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { getAppName, getAppUrl, initAdminApp } from './_lib/serverAuth.js'

const INVALID_TOKEN_CODES = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
])

function resolveSafeUrl(rawUrl) {
  const fallback = getAppUrl() || '/'
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('/')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // Fall back to default app URL
  }
  return fallback
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const adminApp = initAdminApp()

    const authHeader = req.headers.authorization || ''
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
    if (!idToken) {
      return res.status(401).json({ error: 'Missing authentication token.' })
    }

    let decoded
    try {
      decoded = await getAuth(adminApp).verifyIdToken(idToken)
    } catch {
      return res.status(401).json({ error: 'Invalid authentication token.' })
    }

    const payload =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const {
      coupleId,
      recipientUid: rawRecipientUid,
      senderName,
      title,
      body,
      url,
      tag,
    } = payload

    const safeCoupleId = String(coupleId || '').trim()
    if (!safeCoupleId) {
      return res.status(400).json({ error: 'Missing coupleId.' })
    }

    const db = getFirestore(adminApp)
    const coupleSnap = await db.collection('couples').doc(safeCoupleId).get()
    if (!coupleSnap.exists) {
      return res.status(404).json({ error: 'Couple space not found.' })
    }

    const memberIds = Array.isArray(coupleSnap.data()?.memberIds)
      ? coupleSnap.data().memberIds.filter((id) => typeof id === 'string' && id.trim())
      : []

    if (!memberIds.includes(decoded.uid)) {
      return res.status(403).json({ error: 'Not authorized for this couple space.' })
    }

    let targetRecipientUid = String(rawRecipientUid || '').trim()
    if (!targetRecipientUid) {
      targetRecipientUid = memberIds.find((uid) => uid !== decoded.uid) || ''
    }

    if (!targetRecipientUid) {
      return res.status(200).json({
        ok: true,
        sent: 0,
        failed: 0,
        pruned: 0,
        reason: 'No partner has joined this couple space yet.',
      })
    }

    if (targetRecipientUid === decoded.uid || !memberIds.includes(targetRecipientUid)) {
      return res.status(400).json({ error: 'Invalid recipientUid for this couple space.' })
    }

    const userRef = db.collection('users').doc(targetRecipientUid)
    const userSnap = await userRef.get()
    const rawTokens = userSnap.exists ? userSnap.data()?.fcmTokens : []
    const tokens = Array.isArray(rawTokens)
      ? [...new Set(rawTokens.filter((t) => typeof t === 'string' && t.trim()))]
      : []

    if (tokens.length === 0) {
      return res.status(200).json({
        ok: true,
        sent: 0,
        failed: 0,
        pruned: 0,
        reason: 'No saved FCM tokens found for recipient.',
      })
    }

    const safeSenderName = String(senderName || '').trim().slice(0, 60)
    const defaultTitle = safeSenderName ? `${safeSenderName} sent a note` : getAppName()
    const safeTitle = String(title || defaultTitle).slice(0, 120)
    const safeBody = String(body || 'You have a new note waiting.').slice(0, 240)
    const safeTag = String(tag || 'us-notification').slice(0, 60)
    const safeUrl = resolveSafeUrl(url)

    const response = await getMessaging(adminApp).sendEachForMulticast({
      tokens,
      notification: {
        title: safeTitle,
        body: safeBody,
      },
      data: {
        title: safeTitle,
        body: safeBody,
        url: safeUrl,
        tag: safeTag,
        coupleId: safeCoupleId,
        ...(safeSenderName ? { senderName: safeSenderName } : {}),
      },
      webpush: {
        headers: {
          Urgency: 'high',
        },
        notification: {
          title: safeTitle,
          body: safeBody,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: safeTag,
        },
        fcmOptions: {
          link: safeUrl,
        },
      },
    })

    const staleTokens = []
    const errorCodes = []
    response.responses.forEach((result, idx) => {
      if (!result.success) {
        const code = result.error?.code || 'unknown'
        errorCodes.push(code)
        if (INVALID_TOKEN_CODES.has(code)) {
          staleTokens.push(tokens[idx])
        }
      }
    })

    if (staleTokens.length > 0) {
      await userRef.update({
        fcmTokens: FieldValue.arrayRemove(...staleTokens),
      })
    }

    return res.status(200).json({
      ok: true,
      sent: response.successCount,
      failed: response.failureCount,
      pruned: staleTokens.length,
      ...(errorCodes.length > 0 ? { errorCodes } : {}),
    })
  } catch (err) {
    console.error('send-push error:', err)
    return res.status(500).json({ error: err?.message || 'Failed to send push notification.' })
  }
}
