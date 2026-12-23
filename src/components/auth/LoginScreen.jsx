import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import {
  Heart,
  Lock,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  ArrowLeft,
  ShieldCheck,
  User,
} from 'lucide-react'
import { auth, isFirebaseConfigured } from '../../lib/firebase'
import { DEMO_PARTNERS } from '../../lib/storage'
import { ensureUserProfile } from '../../lib/coupleService'
import {
  notifyPasswordChanged,
  requestPasswordResetOtp,
  verifyOtpAndResetPassword,
} from '../../lib/passwordApi'

const DEMO_PASSCODE = import.meta.env.VITE_COUPLE_PASSCODE?.trim() || ''

function mapAuthError(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please try again.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.'
    default:
      return 'Could not complete request right now. Please try again.'
  }
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete = 'off',
  required = true,
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <KeyRound className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-11 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
        required={required}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="p-1.5 rounded-full text-[#8C8178] hover:text-[#1F1B18] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  )
}

export function LoginScreen({ onAuthenticated, onPasswordChangedToast }) {
  // 'login' | 'signup' | 'forgot-send' | 'forgot-verify' | 'change-password'
  const [mode, setMode] = useState('login')
  const [selectedProfile, setSelectedProfile] = useState(DEMO_PARTNERS[0].uid)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passcode, setPasscode] = useState('')

  // OTP reset & change password fields
  const [otpCode, setOtpCode] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
    setSuccessMsg('')
    setPassword('')
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    if (nextMode !== 'forgot-verify') {
      setOtpCode('')
    }
  }

  async function handleFirebaseSignIn(e) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    setError('')
    setSuccessMsg('')
    setLoading(true)
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
      await ensureUserProfile(cred.user)
      onAuthenticated({
        mode: 'cloud',
        user: cred.user,
      })
    } catch (err) {
      setError(mapAuthError(err?.code))
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateAccount(e) {
    e.preventDefault()
    const trimmedName = fullName.trim()
    if (!trimmedName) {
      setError('Please enter your name.')
      return
    }
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError('')
    setSuccessMsg('')
    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )
      await updateProfile(cred.user, { displayName: trimmedName })
      await ensureUserProfile(cred.user, trimmedName)
      onAuthenticated({
        mode: 'cloud',
        user: cred.user,
      })
    } catch (err) {
      setError(mapAuthError(err?.code))
    } finally {
      setLoading(false)
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    setError('')
    setSuccessMsg('')
    setLoading(true)
    try {
      await requestPasswordResetOtp(email.trim())
      setSuccessMsg('6-digit code sent to your email.')
      setMode('forgot-verify')
    } catch (err) {
      setError(err?.message || 'Could not send reset code.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyAndReset(e) {
    e.preventDefault()
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter the 6-digit code from your email.')
      return
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    setError('')
    setSuccessMsg('')
    setLoading(true)
    try {
      await verifyOtpAndResetPassword({
        email: email.trim(),
        code: otpCode.trim(),
        newPassword,
      })
      setOtpCode('')
      setNewPassword('')
      setConfirmPassword('')
      setMode('login')
      setSuccessMsg('Password reset! You can now sign in with your new password.')
    } catch (err) {
      setError(err?.message || 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (!email.trim() || !currentPassword) {
      setError('Please enter your email and current password.')
      return
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    setError('')
    setSuccessMsg('')
    setLoading(true)
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        currentPassword
      )
      await updatePassword(cred.user, newPassword)
      notifyPasswordChanged({
        email: cred.user.email,
        name: cred.user.displayName || '',
      })
      if (onPasswordChangedToast) {
        onPasswordChangedToast('Password updated and confirmation email sent.')
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMode('login')
      setSuccessMsg('Password changed! Signed in with your updated account.')
    } catch (err) {
      setError(mapAuthError(err?.code))
    } finally {
      setLoading(false)
    }
  }

  function handleDemoUnlock(e) {
    e.preventDefault()
    if (DEMO_PASSCODE && passcode.trim() !== DEMO_PASSCODE) {
      setError('Incorrect couple passcode. Please try again.')
      return
    }
    setError('')
    onAuthenticated({
      mode: 'demo',
      partner: selectedProfile,
    })
  }

  const showAuthTabs = isFirebaseConfigured && (mode === 'login' || mode === 'signup')

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-[#FBF8F3]">
      <div className="w-full max-w-md animate-fade-up">
        <div className="card-hero rounded-3xl p-7 sm:p-9">
          {/* Brand mark */}
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#B85D43] flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" strokeWidth={2} />
            </div>
            <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#1F1B18]">
              Us.
            </h1>
            <p className="mt-1 font-serif italic text-base text-[#6E655E]">
              Just you and me.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-medium text-[#6E655E]">
              <Lock className="w-3 h-3 text-[#B85D43]" />
              <span>A private space for two</span>
            </div>
          </div>

          {/* Toggle tabs: Log In | Create Account */}
          {showAuthTabs && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-6 grid grid-cols-2 p-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#B85D43] text-white'
                    : 'text-[#6E655E] hover:text-[#1F1B18]'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#B85D43] text-white'
                    : 'text-[#6E655E] hover:text-[#1F1B18]'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {!isFirebaseConfigured ? (
            <form onSubmit={handleDemoUnlock} className="mt-7 space-y-4">
              <div className="rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] p-3.5 text-xs leading-relaxed text-[#6E655E]">
                <p className="font-semibold text-[#1F1B18] mb-0.5">
                  Local mode — cloud keys not configured yet
                </p>
                <p>
                  Add your Firebase and Cloudinary keys to{' '}
                  <code className="text-[#B85D43] font-medium">.env</code> to enable
                  real-time syncing across both phones.
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#6E655E] mb-1.5">
                  Choose who you&apos;re viewing as
                </p>
                <div className="grid grid-cols-2 p-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC]">
                  {DEMO_PARTNERS.map((partner) => (
                    <button
                      key={partner.uid}
                      type="button"
                      onClick={() => setSelectedProfile(partner.uid)}
                      className={`py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        selectedProfile === partner.uid
                          ? 'bg-[#B85D43] text-white'
                          : 'text-[#6E655E] hover:text-[#1F1B18]'
                      }`}
                    >
                      {partner.name}
                    </button>
                  ))}
                </div>
              </div>

              {DEMO_PASSCODE && (
                <div>
                  <label
                    htmlFor="couple-passcode"
                    className="block text-xs font-medium text-[#6E655E] mb-1.5"
                  >
                    Couple Passcode
                  </label>
                  <input
                    id="couple-passcode"
                    type="password"
                    inputMode="numeric"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value)
                      setError('')
                    }}
                    placeholder="Enter your secret passcode"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {DEMO_PASSCODE ? 'Unlock Journal' : 'Enter Local Journal'}
              </button>
            </form>
          ) : mode === 'login' ? (
            <form onSubmit={handleFirebaseSignIn} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Password
                </label>
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Enter your password"
                />
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot-send')}
                    className="text-[#6E655E] hover:text-[#B85D43] transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('change-password')}
                    className="text-[#6E655E] hover:text-[#B85D43] transition-colors cursor-pointer"
                  >
                    Change Password
                  </button>
                </div>
              </div>

              {successMsg && (
                <p
                  role="status"
                  className="text-xs font-medium text-[#2E6B50] bg-[#EEF5F1] border border-[#C9E1D4] rounded-xl px-3.5 py-2.5"
                >
                  {successMsg}
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors active:scale-[0.99] cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Open Our Journal'}
              </button>
            </form>
          ) : mode === 'signup' ? (
            <form onSubmit={handleCreateAccount} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    maxLength={40}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      setError('')
                    }}
                    placeholder="e.g., Aarav or Maya"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Password
                </label>
                <PasswordInput
                  id="signup-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Confirm Password
                </label>
                <PasswordInput
                  id="signup-confirm-password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Re-enter your password"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors active:scale-[0.99] cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          ) : mode === 'forgot-send' ? (
            <form onSubmit={handleSendOtp} className="mt-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#1F1B18]">
                  Forgot Password
                </h2>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1 text-xs text-[#6E655E] hover:text-[#1F1B18] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              </div>
              <p className="text-xs text-[#6E655E] leading-relaxed">
                Enter your email and we&apos;ll send a 6-digit verification code to reset your password.
              </p>

              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Sending code...' : 'Send 6-Digit Code'}
              </button>
            </form>
          ) : mode === 'forgot-verify' ? (
            <form onSubmit={handleVerifyAndReset} className="mt-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#1F1B18]">
                  Enter Reset Code
                </h2>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1 text-xs text-[#6E655E] hover:text-[#1F1B18] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              </div>

              {successMsg && (
                <p
                  role="status"
                  className="text-xs font-medium text-[#2E6B50] bg-[#EEF5F1] border border-[#C9E1D4] rounded-xl px-3.5 py-2.5"
                >
                  {successMsg}
                </p>
              )}

              <div>
                <label
                  htmlFor="reset-otp"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  6-Digit Code
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setError('')
                    }}
                    placeholder="123456"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm tracking-[0.22em] font-semibold text-[#1F1B18] placeholder:text-[#9E958C] placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  New Password
                </label>
                <PasswordInput
                  id="reset-new-password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Confirm New Password
                </label>
                <PasswordInput
                  id="reset-confirm-password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Re-enter new password"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Updating password...' : 'Verify & Reset Password'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                className="w-full text-xs text-[#6E655E] hover:text-[#B85D43] transition-colors cursor-pointer disabled:opacity-50"
              >
                Didn&apos;t get it? Resend code
              </button>
            </form>
          ) : (
            <form onSubmit={handleChangePassword} className="mt-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#1F1B18]">
                  Change Password
                </h2>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="inline-flex items-center gap-1 text-xs text-[#6E655E] hover:text-[#1F1B18] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="change-email"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C8178] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="change-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] pl-10 pr-4 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="change-current-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Current Password
                </label>
                <PasswordInput
                  id="change-current-password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label
                  htmlFor="change-new-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  New Password
                </label>
                <PasswordInput
                  id="change-new-password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="change-confirm-password"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Confirm New Password
                </label>
                <PasswordInput
                  id="change-confirm-password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Re-enter new password"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Updating password...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-[#8C8178] font-serif italic">
          A quiet place built for two
        </p>
      </div>
    </div>
  )
}
