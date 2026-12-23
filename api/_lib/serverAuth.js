import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app'
import nodemailer from 'nodemailer'

export function getAppName() {
  return process.env.APP_NAME?.trim() || 'Us.'
}

export function getAppUrl() {
  return (process.env.APP_URL?.trim() || '').replace(/\/+$/, '')
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function initAdminApp() {
  if (getApps().length > 0) return getApp()

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!raw) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT environment variable.')
  }

  const serviceAccount = typeof raw === 'string' ? JSON.parse(raw) : raw
  if (typeof serviceAccount.private_key === 'string') {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n')
  }

  return initializeApp({
    credential: cert(serviceAccount),
  })
}

export function createMailTransporter() {
  const user = process.env.EMAIL_USER?.trim()
  const pass = process.env.EMAIL_APP_PASS?.trim()
  if (!user || !pass) {
    throw new Error('Missing EMAIL_USER or EMAIL_APP_PASS environment variables.')
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  })
}

function wrapEmailLayout(title, bodyHtml) {
  const appName = escapeHtml(getAppName())
  const appUrl = getAppUrl()
  const linkHtml = appUrl
    ? `<p style="margin:20px 0 0;text-align:center;"><a href="${escapeHtml(appUrl)}" style="display:inline-block;padding:10px 22px;border-radius:999px;background:#B85D43;color:#FFFFFF;font-size:13px;font-weight:600;text-decoration:none;">Open ${appName}</a></p>`
    : ''

  return `
    <div style="margin:0;padding:32px 16px;background-color:#FBF8F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1F1B18;">
      <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #EDE6DC;border-radius:20px;padding:36px 28px;">
        <div style="text-align:center;margin-bottom:24px;">
          <div style="display:inline-block;width:44px;height:44px;line-height:44px;border-radius:14px;background:#B85D43;color:#FFFFFF;font-size:20px;text-align:center;">&#10084;</div>
          <h1 style="margin:14px 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;color:#1F1B18;">${appName}</h1>
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:13px;color:#6E655E;">A private space for two</p>
        </div>
        <h2 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:600;color:#1F1B18;text-align:center;">${escapeHtml(title)}</h2>
        ${bodyHtml}
        ${linkHtml}
        <hr style="border:none;border-top:1px solid #EDE6DC;margin:28px 0 16px;" />
        <p style="margin:0;text-align:center;font-size:11px;color:#8C8178;">${appName} &middot; Private memory journal</p>
      </div>
    </div>
  `
}

export async function sendPasswordChangedEmail({ email, name }) {
  const transporter = createMailTransporter()
  const appName = getAppName()
  const appUrl = getAppUrl()
  const greetingName = String(name || 'there').trim() || 'there'
  const safeGreeting = escapeHtml(greetingName)
  const safeAppName = escapeHtml(appName)
  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })

  const html = wrapEmailLayout(
    'Password Changed',
    `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#4C433D;">
        Hi ${safeGreeting},
      </p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4C433D;">
        Your password for <strong>${safeAppName}</strong> was just changed.
      </p>
      <div style="background:#F6F1EA;border:1px solid #EDE6DC;border-radius:12px;padding:12px 16px;margin:0 0 18px;font-size:13px;color:#6E655E;">
        <strong style="color:#1F1B18;">Time:</strong> ${escapeHtml(timestamp)} IST
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#9E4D36;">
        If this wasn&rsquo;t you, reset it immediately.
      </p>
    `
  )

  const linkLine = appUrl ? `\n\nOpen ${appName}: ${appUrl}` : ''

  await transporter.sendMail({
    from: `"${appName}" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Your password for ${appName} was changed`,
    text: `Hi ${greetingName},\n\nYour password for ${appName} was just changed (${timestamp} IST).\n\nIf this wasn't you, reset it immediately.${linkLine}`,
    html,
  })
}

export async function sendOtpEmail({ email, name, code }) {
  const transporter = createMailTransporter()
  const appName = getAppName()
  const appUrl = getAppUrl()
  const greetingName = String(name || 'there').trim() || 'there'
  const safeGreeting = escapeHtml(greetingName)
  const safeAppName = escapeHtml(appName)
  const safeCode = escapeHtml(code)

  const html = wrapEmailLayout(
    'Reset Your Password',
    `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#4C433D;">
        Hi ${safeGreeting},
      </p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4C433D;">
        Use the 6-digit code below to reset your password for <strong>${safeAppName}</strong>. This code expires in <strong>10 minutes</strong>.
      </p>
      <div style="background:#F6F1EA;border:1px solid #EDE6DC;border-radius:14px;padding:18px;margin:0 0 20px;text-align:center;">
        <span style="font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:700;letter-spacing:0.28em;color:#1F1B18;padding-left:0.28em;">${safeCode}</span>
      </div>
      <p style="margin:0;font-size:12px;line-height:1.6;color:#6E655E;text-align:center;">
        If you didn&rsquo;t request this code, you can safely ignore this email.
      </p>
    `
  )

  const linkLine = appUrl ? `\n\nOpen ${appName}: ${appUrl}` : ''

  await transporter.sendMail({
    from: `"${appName}" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `${code} is your reset code for ${appName}`,
    text: `Hi ${greetingName},\n\nYour 6-digit password reset code for ${appName} is: ${code}\n\nThis code expires in 10 minutes. If you didn't request this, you can safely ignore this email.${linkLine}`,
    html,
  })
}
