import { getAuth } from 'firebase-admin/auth'
import { initAdminApp, sendPasswordChangedEmail } from './_lib/serverAuth.js'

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

    const body =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const targetEmail = (body.email || decoded.email || '').trim().toLowerCase()

    if (!targetEmail || targetEmail !== (decoded.email || '').toLowerCase()) {
      return res.status(403).json({ error: 'Email does not match signed-in account.' })
    }

    const name = String(body.name || decoded.name || 'there').slice(0, 40)
    await sendPasswordChangedEmail({ email: targetEmail, name })

    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('send-password-changed error:', err)
    return res.status(500).json({
      error: err?.message || 'Could not send confirmation email.',
    })
  }
}
