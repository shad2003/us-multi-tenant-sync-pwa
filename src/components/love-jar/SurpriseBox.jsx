import { useEffect, useRef, useState } from 'react'
import { Gift, Lock, Unlock, Pencil, Check, X, Heart, CloudUpload } from 'lucide-react'
import { formatPrettyDate, parseLocalDate } from '../../lib/dates'
import {
  compressImageToDataUrl,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from '../../lib/cloudinary'

const CONFETTI_COLORS = ['#B85D43', '#D9A791', '#2E9E6E', '#C9B8A3', '#1F1B18']

function getTimeRemaining(dateStr) {
  const target = parseLocalDate(dateStr)
  if (!target) return { total: 0, days: 0, hours: 0, mins: 0, secs: 0 }
  const diff = Math.max(0, target.getTime() - Date.now())
  return {
    total: diff,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  }
}

export function SurpriseBox({
  coupleId,
  surpriseBox,
  myUid,
  myName = 'You',
  partnerName = 'Your Partner',
  onUpdateSurpriseBox,
}) {
  const [previewUnlocked, setPreviewUnlocked] = useState(false)
  const [remaining, setRemaining] = useState(() =>
    getTimeRemaining(surpriseBox.unlockDate)
  )
  const [celebrating, setCelebrating] = useState(false)
  const [editing, setEditing] = useState(false)

  const [draftTitle, setDraftTitle] = useState(surpriseBox.title)
  const [draftDate, setDraftDate] = useState(surpriseBox.unlockDate)
  const [draftMessage, setDraftMessage] = useState(surpriseBox.message)
  const [draftImage, setDraftImage] = useState(surpriseBox.imageUrl || '')
  const [draftFile, setDraftFile] = useState(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    setRemaining(getTimeRemaining(surpriseBox.unlockDate))
    const timer = window.setInterval(() => {
      setRemaining(getTimeRemaining(surpriseBox.unlockDate))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [surpriseBox.unlockDate])

  const naturallyUnlocked = remaining.total === 0
  const isUnlocked = naturallyUnlocked || previewUnlocked

  function handleTogglePreview() {
    const next = !previewUnlocked
    setPreviewUnlocked(next)
    if (next) {
      setCelebrating(true)
      window.setTimeout(() => setCelebrating(false), 2100)
    }
  }

  function handleOpenEdit() {
    setDraftTitle(surpriseBox.title)
    setDraftDate(surpriseBox.unlockDate)
    setDraftMessage(surpriseBox.message)
    setDraftImage(surpriseBox.imageUrl || '')
    setDraftFile(null)
    setUploadError('')
    setEditing((prev) => !prev)
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a valid image file.')
      return
    }
    setUploadError('')
    try {
      const preview = await compressImageToDataUrl(file)
      setDraftFile(file)
      setDraftImage(preview)
    } catch (err) {
      setUploadError(err.message || 'Could not read image.')
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!draftTitle.trim() || !draftDate || !draftMessage.trim()) return

    let finalImageUrl = draftImage.trim()
    if (draftFile && isCloudinaryConfigured) {
      setUploadingImg(true)
      setUploadError('')
      try {
        finalImageUrl = await uploadToCloudinary(draftFile, {
          folder: coupleId ? `couples/${coupleId}/memories` : 'couples/local/memories',
        })
      } catch (err) {
        setUploadError(err.message || 'Could not upload surprise image.')
        setUploadingImg(false)
        return
      }
      setUploadingImg(false)
    }

    onUpdateSurpriseBox({
      title: draftTitle.trim(),
      unlockDate: draftDate,
      message: draftMessage.trim(),
      fromUid: myUid,
      fromName: myName,
      imageUrl: finalImageUrl,
    })
    setDraftFile(null)
    setEditing(false)
  }

  const targetDateObj = parseLocalDate(surpriseBox.unlockDate)

  return (
    <section
      aria-labelledby="surprise-box-heading"
      className="animate-fade-up"
      style={{ animationDelay: '100ms' }}
    >
      <div className="card-soft relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Subtle editorial confetti burst on unlock */}
        {celebrating && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden z-20"
          >
            {Array.from({ length: 18 }, (_, idx) => (
              <span
                key={idx}
                className="animate-confetti absolute top-2 rounded-full"
                style={{
                  left: `${8 + (idx * 5) % 86}%`,
                  width: idx % 3 === 0 ? '8px' : '6px',
                  height: idx % 2 === 0 ? '8px' : '11px',
                  backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                  animationDelay: `${idx * 0.04}s`,
                  '--drift-x': `${((idx % 5) - 2) * 18}px`,
                  '--spin': `${(idx % 2 === 0 ? 1 : -1) * 200}deg`,
                  '--duration': `${1.4 + (idx % 4) * 0.2}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#EDE6DC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            <div>
              <h2
                id="surprise-box-heading"
                className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
              >
                Surprise Box
              </h2>
              <p className="text-xs text-[#6E655E]">
                A hidden note sealed until a special day
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {!naturallyUnlocked && (
              <button
                type="button"
                role="switch"
                aria-checked={previewUnlocked}
                onClick={handleTogglePreview}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  previewUnlocked
                    ? 'bg-[#2E9E6E] text-white border-transparent'
                    : 'bg-[#F6F1EA] text-[#1F1B18] border-[#EDE6DC] hover:border-[#D9C9B8]'
                }`}
              >
                {previewUnlocked ? (
                  <Unlock className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#B85D43]" />
                )}
                <span>Preview Unlock</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
            >
              {editing ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              <span>{editing ? 'Close' : 'Edit'}</span>
            </button>
          </div>
        </div>

        {/* Optional edit form */}
        {editing && (
          <form
            onSubmit={handleSaveEdit}
            className="mt-5 rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-5 space-y-4 animate-fade-up"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="surprise-title"
                  className="block text-xs font-medium text-[#6E655E] mb-1"
                >
                  Surprise Title
                </label>
                <input
                  id="surprise-title"
                  type="text"
                  maxLength={60}
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="surprise-date"
                  className="block text-xs font-medium text-[#6E655E] mb-1"
                >
                  Unlock Date
                </label>
                <input
                  id="surprise-date"
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="surprise-message"
                className="block text-xs font-medium text-[#6E655E] mb-1"
              >
                Hidden Message
              </label>
              <textarea
                id="surprise-message"
                rows={3}
                maxLength={500}
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25 resize-none"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="surprise-image"
                  className="block text-xs font-medium text-[#6E655E]"
                >
                  Optional Surprise Photo
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#B85D43] hover:underline cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{isCloudinaryConfigured ? 'Upload to Cloudinary' : 'Choose photo'}</span>
                </button>
              </div>
              <input
                id="surprise-image"
                type="url"
                value={draftImage.startsWith('data:') ? '' : draftImage}
                onChange={(e) => {
                  setDraftFile(null)
                  setDraftImage(e.target.value)
                }}
                placeholder="Paste image URL or upload a photo above"
                className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
              {draftImage && (
                <div className="relative inline-block">
                  <img
                    src={draftImage}
                    alt="Surprise preview"
                    className="h-24 w-36 object-cover rounded-xl border border-[#EDE6DC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setDraftFile(null)
                      setDraftImage('')
                    }}
                    aria-label="Remove surprise photo"
                    className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-[#1F1B18] text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              {uploadError && (
                <p role="alert" className="text-xs font-medium text-[#9E4D36]">
                  {uploadError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-full text-xs font-medium text-[#6E655E] hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingImg}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{uploadingImg ? 'Uploading...' : 'Save Surprise'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Locked vs Unlocked body */}
        <div className="mt-6">
          {isUnlocked ? (
            <div className="animate-note-pop rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-6 sm:p-8 text-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5F1] text-[#2E9E6E] border border-[#C9E1D4] text-[11px] font-semibold uppercase tracking-wider">
                <Unlock className="w-3 h-3" />
                {naturallyUnlocked ? 'Unlocked!' : 'Preview Unlocked'}
              </span>

              <h3 className="mt-4 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B18]">
                {surpriseBox.title}
              </h3>

              {surpriseBox.imageUrl && (
                <div className="mt-5 max-w-md mx-auto overflow-hidden rounded-2xl border border-[#EDE6DC] bg-white p-2">
                  <img
                    src={surpriseBox.imageUrl}
                    alt={surpriseBox.title}
                    className="w-full max-h-64 object-cover rounded-xl"
                  />
                </div>
              )}

              <p className="mt-5 font-handwritten text-[26px] sm:text-[28px] leading-snug text-[#1F1B18] max-w-xl mx-auto">
                {surpriseBox.message}
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#6E655E]">
                <Heart className="w-3.5 h-3.5 text-[#B85D43] fill-[#B85D43]" />
                <span>
                  Sealed with love by{' '}
                  <span className="font-semibold text-[#1F1B18]">
                    {(surpriseBox.fromUid
                      ? surpriseBox.fromUid === myUid
                      : (surpriseBox.fromName || surpriseBox.from) === myName)
                      ? 'you'
                      : surpriseBox.fromName || surpriseBox.from || partnerName}
                  </span>
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
                <Lock className="w-5 h-5 text-[#B85D43]" strokeWidth={1.8} />
              </div>

              <p className="mt-4 font-serif text-lg sm:text-xl font-medium text-[#1F1B18]">
                Opens on {targetDateObj ? formatPrettyDate(targetDateObj) : surpriseBox.unlockDate}
              </p>
              <p className="mt-1 text-xs text-[#6E655E]">
                {(surpriseBox.fromUid
                  ? surpriseBox.fromUid === myUid
                  : (surpriseBox.fromName || surpriseBox.from) === myName)
                  ? `Patience — you tucked something sweet inside for ${partnerName}.`
                  : `Patience — ${surpriseBox.fromName || surpriseBox.from || partnerName} tucked something sweet inside for you.`}
              </p>

              {/* Editorial sand stat countdown boxes */}
              <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
                {[
                  { label: 'Days', value: remaining.days },
                  { label: 'Hours', value: String(remaining.hours).padStart(2, '0') },
                  { label: 'Mins', value: String(remaining.mins).padStart(2, '0') },
                  { label: 'Secs', value: String(remaining.secs).padStart(2, '0') },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] py-3.5 px-2"
                  >
                    <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B18] tabular-nums">
                      {unit.value}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E655E]">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
