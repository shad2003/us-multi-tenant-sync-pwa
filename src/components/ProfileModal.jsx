import { useEffect, useRef, useState } from 'react'
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth'
import {
  Camera,
  X,
  LogOut,
  Trash2,
  Lock,
  Bell,
  BellOff,
  Check,
  KeyRound,
  Eye,
  EyeOff,
  ChevronDown,
  User,
} from 'lucide-react'
import { Avatar } from './Avatar'
import {
  compressImageToDataUrl,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from '../lib/cloudinary'
import { auth, isFirebaseConfigured } from '../lib/firebase'
import {
  enablePushNotifications,
  getNotificationPermissionState,
} from '../lib/notifications'
import { notifyPasswordChanged } from '../lib/passwordApi'

function ModalPasswordField({ id, value, onChange, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl bg-white border border-[#EDE6DC] pl-3.5 pr-10 py-2 text-xs sm:text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
        required
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="p-1.5 rounded-full text-[#8C8178] hover:text-[#1F1B18] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
      >
        {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
    </div>
  )
}

function mapChangePasswordError(code) {
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Your current password is incorrect.'
    case 'auth/weak-password':
      return 'New password is too weak. Use at least 6 characters.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    default:
      return 'Could not update password. Please try again.'
  }
}

export function ProfileModal({
  myUid,
  myName,
  myEmail,
  myAvatarUrl,
  myTokens,
  partnerName,
  partnerAvatarUrl,
  isPaired,
  onUpdateName,
  onUpdateAvatar,
  onSignOut,
  onShowToast,
  onClose,
}) {
  const emailPrefix = (myEmail || '').split('@')[0]?.toLowerCase() || ''
  const looksLikeEmailPrefix =
    Boolean(emailPrefix) && myName.trim().toLowerCase() === emailPrefix

  const [draftName, setDraftName] = useState(myName)
  const [nameBusy, setNameBusy] = useState(false)
  const [nameError, setNameError] = useState('')
  const [nameSaved, setNameSaved] = useState(false)

  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notifPermission, setNotifPermission] = useState(() =>
    getNotificationPermissionState()
  )
  const [notifBusy, setNotifBusy] = useState(false)
  const [notifMessage, setNotifMessage] = useState('')
  const [notifError, setNotifError] = useState('')

  const [showChangePw, setShowChangePw] = useState(false)
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwBusy, setPwBusy] = useState(false)
  const [pwError, setPwError] = useState('')
  const fileInputRef = useRef(null)

  const hasSavedToken = Array.isArray(myTokens) && myTokens.length > 0
  const notificationsEnabled = notifPermission === 'granted' && hasSavedToken

  useEffect(() => {
    setDraftName(myName)
  }, [myName])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  async function handleSaveName(e) {
    e.preventDefault()
    const trimmed = draftName.trim()
    if (!trimmed) {
      setNameError('Please enter your display name.')
      return
    }
    setNameError('')
    setNameSaved(false)
    setNameBusy(true)
    try {
      await onUpdateName(trimmed)
      setNameSaved(true)
      window.setTimeout(() => setNameSaved(false), 2000)
    } catch (err) {
      setNameError(err?.message || 'Could not update your name.')
    } finally {
      setNameBusy(false)
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, or WebP).')
      return
    }

    setError('')
    setUploading(true)
    try {
      let secureUrl = ''
      if (isCloudinaryConfigured) {
        secureUrl = await uploadToCloudinary(file, {
          folder: myUid ? `users/${myUid}/avatar` : 'users/local/avatar',
        })
      } else {
        secureUrl = await compressImageToDataUrl(file, {
          maxWidth: 400,
          quality: 0.8,
        })
      }
      await onUpdateAvatar(secureUrl)
    } catch (err) {
      setError(err?.message || 'Could not update your profile picture.')
    } finally {
      setUploading(false)
    }
  }

  async function handleRemovePhoto() {
    setError('')
    setUploading(true)
    try {
      await onUpdateAvatar('')
    } catch (err) {
      setError(err?.message || 'Could not remove your profile picture.')
    } finally {
      setUploading(false)
    }
  }

  async function handleEnableNotifications() {
    setNotifError('')
    setNotifMessage('')
    setNotifBusy(true)
    try {
      await enablePushNotifications(myUid)
      setNotifPermission('granted')
      setNotifMessage('Notifications enabled on this device.')
    } catch (err) {
      setNotifPermission(getNotificationPermissionState())
      setNotifError(err?.message || 'Could not enable notifications.')
    } finally {
      setNotifBusy(false)
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (!currentPw) {
      setPwError('Please enter your current password.')
      return
    }
    if (newPw.length < 6) {
      setPwError('New password must be at least 6 characters.')
      return
    }
    if (newPw !== confirmPw) {
      setPwError('New passwords do not match.')
      return
    }

    const user = auth?.currentUser
    if (!user?.email) {
      setPwError('No signed-in Firebase account found.')
      return
    }

    setPwError('')
    setPwBusy(true)
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPw)
      await reauthenticateWithCredential(user, credential)
      await updatePassword(user, newPw)
      notifyPasswordChanged({ email: user.email, name: myName })
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
      setShowChangePw(false)
      if (onShowToast) {
        onShowToast('Password updated successfully.')
      }
    } catch (err) {
      setPwError(mapChangePasswordError(err?.code))
    } finally {
      setPwBusy(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1F1B18]/50 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[#EDE6DC] shadow-2xl p-6 sm:p-7 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EDE6DC]">
          <div>
            <h2
              id="profile-modal-title"
              className="font-serif text-2xl font-semibold text-[#1F1B18]"
            >
              Your Profile
            </h2>
            <p className="text-xs text-[#6E655E] mt-0.5">
              Synced across both phones in real time
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="p-2 rounded-full text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active user's 96px avatar + camera upload button */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="relative">
            <Avatar
              name={myName}
              url={myAvatarUrl}
              sizeClass="w-24 h-24 text-3xl"
              isActive
              ringOffsetClass="ring-offset-white"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              id="profile-avatar-upload"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload profile picture"
              title="Change profile picture"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white border-2 border-white shadow-sm flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
            >
              <Camera className={`w-4 h-4 ${uploading ? 'animate-pulse' : ''}`} />
            </button>
          </div>

          <h3 className="mt-4 font-serif text-xl font-semibold text-[#1F1B18]">
            {myName}
          </h3>
          <p className="mt-0.5 text-xs text-[#6E655E] inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2E9E6E]" />
            Signed in
          </p>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {uploading
                ? 'Uploading...'
                : myAvatarUrl
                  ? 'Change Photo'
                  : 'Upload Photo'}
            </button>

            {myAvatarUrl && (
              <button
                type="button"
                disabled={uploading}
                onClick={handleRemovePhoto}
                aria-label="Remove profile photo"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#B85D43] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 w-full text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2"
            >
              {error}
            </p>
          )}
        </div>

        {/* Display Name editor */}
        <form
          onSubmit={handleSaveName}
          className="mt-6 rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="profile-display-name"
              className="flex items-center gap-1.5 text-xs font-medium text-[#1F1B18]"
            >
              <User className="w-3.5 h-3.5 text-[#B85D43]" />
              <span>Your Name</span>
            </label>
            {nameSaved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E9E6E]">
                <Check className="w-3 h-3" />
                Saved
              </span>
            )}
          </div>

          {looksLikeEmailPrefix && (
            <p className="text-[11px] text-[#9E4D36] leading-snug">
              Looks like your name is still your email prefix — set a display name for your partner to see.
            </p>
          )}

          <div className="flex items-center gap-2">
            <input
              id="profile-display-name"
              type="text"
              maxLength={40}
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value)
                setNameError('')
                setNameSaved(false)
              }}
              placeholder="Enter your display name"
              className="flex-1 min-w-0 rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
            <button
              type="submit"
              disabled={nameBusy || draftName.trim() === myName.trim()}
              className="px-4 py-2 rounded-xl bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              {nameBusy ? 'Saving...' : 'Save'}
            </button>
          </div>
          {nameError && (
            <p role="alert" className="text-[11px] font-medium text-[#9E4D36]">
              {nameError}
            </p>
          )}
        </form>

        {/* Push Notifications */}
        <div className="mt-3 rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
                {notifPermission === 'denied' ? (
                  <BellOff className="w-4 h-4 text-[#9E4D36]" />
                ) : (
                  <Bell className="w-4 h-4 text-[#B85D43]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1F1B18] leading-tight">
                  Notifications
                </p>
                <p className="text-[11px] text-[#6E655E]">
                  {notifPermission === 'unsupported'
                    ? 'Not supported in this browser'
                    : notifPermission === 'denied'
                      ? 'Blocked in browser settings'
                      : notificationsEnabled
                        ? 'Enabled on this device'
                        : 'Get hugs, notes & letters'}
                </p>
              </div>
            </div>

            {notificationsEnabled ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF5F1] border border-[#C9E1D4] text-[10px] font-semibold uppercase tracking-wider text-[#2E9E6E] shrink-0">
                <Check className="w-3 h-3" strokeWidth={2.5} />
                Enabled
              </span>
            ) : notifPermission === 'denied' ? (
              <span className="px-2.5 py-1 rounded-full bg-[#F8EFEA] border border-[#E7CFC3] text-[10px] font-semibold uppercase tracking-wider text-[#9E4D36] shrink-0">
                Blocked
              </span>
            ) : null}
          </div>

          {notifPermission !== 'denied' && notifPermission !== 'unsupported' && (
            <button
              type="button"
              disabled={notifBusy}
              onClick={handleEnableNotifications}
              className="w-full py-2 rounded-full bg-white hover:bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] transition-colors cursor-pointer disabled:opacity-60"
            >
              {notifBusy
                ? 'Enabling...'
                : notificationsEnabled
                  ? 'Refresh Device Token'
                  : 'Enable Notifications'}
            </button>
          )}

          {notifMessage && (
            <p className="text-[11px] font-medium text-[#2E9E6E]">{notifMessage}</p>
          )}
          {notifError && (
            <p role="alert" className="text-[11px] font-medium text-[#9E4D36]">
              {notifError}
            </p>
          )}
        </div>

        {/* Change Password (Firebase Auth only) */}
        {isFirebaseConfigured && (
          <div className="mt-3 rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-4">
            <button
              type="button"
              onClick={() => {
                setShowChangePw((prev) => !prev)
                setPwError('')
              }}
              aria-expanded={showChangePw}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4 text-[#B85D43]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1F1B18] leading-tight">
                    Change Password
                  </p>
                  <p className="text-[11px] text-[#6E655E]">
                    Update your login password
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#6E655E] transition-transform duration-200 shrink-0 ${
                  showChangePw ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showChangePw && (
              <form
                onSubmit={handleChangePassword}
                className="mt-3.5 pt-3.5 border-t border-[#EDE6DC] space-y-2.5"
              >
                <div>
                  <label
                    htmlFor="profile-current-pw"
                    className="block text-[11px] font-medium text-[#6E655E] mb-1"
                  >
                    Current Password
                  </label>
                  <ModalPasswordField
                    id="profile-current-pw"
                    autoComplete="current-password"
                    value={currentPw}
                    onChange={(e) => {
                      setCurrentPw(e.target.value)
                      setPwError('')
                    }}
                    placeholder="Enter current password"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-new-pw"
                    className="block text-[11px] font-medium text-[#6E655E] mb-1"
                  >
                    New Password
                  </label>
                  <ModalPasswordField
                    id="profile-new-pw"
                    autoComplete="new-password"
                    value={newPw}
                    onChange={(e) => {
                      setNewPw(e.target.value)
                      setPwError('')
                    }}
                    placeholder="At least 6 characters"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-confirm-pw"
                    className="block text-[11px] font-medium text-[#6E655E] mb-1"
                  >
                    Confirm New Password
                  </label>
                  <ModalPasswordField
                    id="profile-confirm-pw"
                    autoComplete="new-password"
                    value={confirmPw}
                    onChange={(e) => {
                      setConfirmPw(e.target.value)
                      setPwError('')
                    }}
                    placeholder="Re-enter new password"
                  />
                </div>

                {pwError && (
                  <p role="alert" className="text-[11px] font-medium text-[#9E4D36]">
                    {pwError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pwBusy}
                  className="w-full py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
                >
                  {pwBusy ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Partner view-only row */}
        <div className="mt-4 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={partnerName}
              url={partnerAvatarUrl}
              sizeClass="w-10 h-10 text-sm"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1F1B18] truncate">
                {isPaired ? partnerName : 'Waiting for partner'}
              </p>
              <p className="text-[11px] text-[#6E655E]">
                {!isPaired
                  ? 'Share your invite code from Home'
                  : partnerAvatarUrl
                    ? 'Profile photo synced'
                    : 'Using initials'}
              </p>
            </div>
          </div>
          {isPaired && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#EDE6DC] text-[10px] font-medium text-[#6E655E] shrink-0">
              <Lock className="w-2.5 h-2.5" />
              View only
            </span>
          )}
        </div>

        {/* Sign out / Lock footer */}
        <div className="mt-5 pt-4 border-t border-[#EDE6DC] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose()
              onSignOut()
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#B85D43] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isFirebaseConfigured ? 'Sign out' : 'Lock'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-medium text-[#6E655E] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
