import { auth, isFirebaseConfigured } from './firebase'

async function parseJsonSafe(res) {
  try {
    return await res.json()
  } catch {
    return {}
  }
}

export async function requestPasswordResetOtp(email) {
  const res = await fetch('/api/password-reset-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'send', email }),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) {
    throw new Error(data.error || 'Could not send reset code.')
  }
  return data
}

export async function verifyOtpAndResetPassword({ email, code, newPassword }) {
  const res = await fetch('/api/password-reset-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'verify-and-reset', email, code, newPassword }),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) {
    throw new Error(data.error || 'Could not reset password.')
  }
  return data
}

/**
 * Non-blocking notification email after an authenticated password change.
 */
export async function notifyPasswordChanged({ email, name }) {
  if (!isFirebaseConfigured) return
  try {
    const user = auth?.currentUser
    if (!user) return
    const idToken = await user.getIdToken()

    const res = await fetch('/api/send-password-changed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ email: email || user.email, name }),
    })

    if (!res.ok) {
      const data = await parseJsonSafe(res)
      console.warn('[Password Email] Failed:', res.status, data.error)
    }
  } catch (err) {
    console.warn('[Password Email] Request error:', err?.message || err)
  }
}
