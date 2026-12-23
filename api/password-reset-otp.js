import crypto from 'node:crypto'
import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import {
  initAdminApp,
  sendOtpEmail,
  sendPasswordChangedEmail,
} from './_lib/serverAuth.js'

const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes
const MAX_ATTEMPTS = 5

function hashOtp(code, email) {
  return crypto
    .createHash('sha256')
    .update(`${String(code).trim()}:${email.trim().toLowerCase()}`)
    .digest('hex')
}

function hashesMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a, 'hex')
  const bufB = Buffer.from(b, 'hex')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

async function resolveDisplayName(db, userRecord) {
  if (userRecord?.displayName?.trim()) return userRecord.displayName.trim()
  if (userRecord?.uid) {
    try {
      const snap = await db.collection('users').doc(userRecord.uid).get()
      const name = snap.exists ? snap.data()?.name : ''
      if (typeof name === 'string' && name.trim()) return name.trim()
    } catch {
      // Fallback below
    }
  }
  return 'there'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const action = body.action
    const email = (body.email || '').trim().toLowerCase()

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' })
    }

    const adminApp = initAdminApp()
    const adminAuth = getAuth(adminApp)
    const db = getFirestore(adminApp)
    const resetRef = db.collection('passwordResets').doc(email)

    if (action === 'send') {
      let userRecord
      try {
        userRecord = await adminAuth.getUserByEmail(email)
      } catch (err) {
        if (err?.code === 'auth/user-not-found') {
          return res.status(404).json({
            error: 'No account found with that email address.',
          })
        }
        throw err
      }

      const code = String(crypto.randomInt(100000, 1000000))
      const codeHash = hashOtp(code, email)

      await resetRef.set({
        codeHash,
        expiresAt: Date.now() + OTP_TTL_MS,
        attempts: 0,
        createdAt: new Date().toISOString(),
      })

      const name = await resolveDisplayName(db, userRecord)
      await sendOtpEmail({
        email: userRecord.email || email,
        name,
        code,
      })

      return res.status(200).json({
        ok: true,
        message: '6-digit code sent to your email.',
      })
    }

    if (action === 'verify-and-reset') {
      const code = String(body.code || '').trim()
      const newPassword = String(body.newPassword || '')

      if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({ error: 'Please enter the 6-digit numeric code.' })
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ error: 'New password must be at least 6 characters.' })
      }

      const snap = await resetRef.get()
      if (!snap.exists) {
        return res.status(400).json({
          error: 'No active reset code found. Please request a new code.',
        })
      }

      const record = snap.data() || {}
      if ((record.attempts || 0) >= MAX_ATTEMPTS) {
        await resetRef.delete()
        return res.status(400).json({
          error: 'Too many incorrect attempts. Please request a new code.',
        })
      }

      if (Date.now() > (record.expiresAt || 0)) {
        await resetRef.delete()
        return res.status(400).json({
          error: 'This code has expired. Please request a new one.',
        })
      }

      const incomingHash = hashOtp(code, email)
      if (!hashesMatch(incomingHash, record.codeHash)) {
        const nextAttempts = (record.attempts || 0) + 1
        await resetRef.update({ attempts: FieldValue.increment(1) })
        const remaining = Math.max(0, MAX_ATTEMPTS - nextAttempts)
        return res.status(400).json({
          error:
            remaining > 0
              ? `Incorrect code. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} left.`
              : 'Incorrect code. Too many attempts — please request a new code.',
        })
      }

      const userRecord = await adminAuth.getUserByEmail(email)
      await adminAuth.updateUser(userRecord.uid, { password: newPassword })
      await resetRef.delete()

      try {
        const name = await resolveDisplayName(db, userRecord)
        await sendPasswordChangedEmail({
          email: userRecord.email || email,
          name,
        })
      } catch (mailErr) {
        console.warn('Password changed email warning:', mailErr?.message)
      }

      return res.status(200).json({
        ok: true,
        message: 'Password updated successfully.',
      })
    }

    return res.status(400).json({ error: 'Invalid action.' })
  } catch (err) {
    console.error('password-reset-otp error:', err)
    return res.status(500).json({
      error: err?.message || 'Could not process password reset request.',
    })
  }
}
