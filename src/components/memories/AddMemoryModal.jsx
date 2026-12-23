import { useEffect, useRef, useState } from 'react'
import { X, Upload, Link as LinkIcon, ImagePlus, Calendar, MapPin, CloudUpload } from 'lucide-react'
import { MEMORY_ALBUMS } from '../../lib/storage'
import { getTodayInputString } from '../../lib/dates'
import {
  compressImageToDataUrl,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from '../../lib/cloudinary'

const ALBUM_OPTIONS = MEMORY_ALBUMS.filter((a) => a !== 'All')

export function AddMemoryModal({
  coupleId,
  myUid,
  myName = 'You',
  initialMemory = null,
  defaultAlbum = 'Best Moments',
  onClose,
  onAddMemory,
  onUpdateMemory,
}) {
  const isEditing = Boolean(initialMemory)
  const existingImage = initialMemory?.image || initialMemory?.imageUrl || ''
  const existingIsRemoteUrl =
    typeof existingImage === 'string' &&
    (existingImage.startsWith('http://') || existingImage.startsWith('https://'))

  const [sourceType, setSourceType] = useState('upload')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewDataUrl, setPreviewDataUrl] = useState(existingImage)
  const [imageUrl, setImageUrl] = useState(existingIsRemoteUrl ? existingImage : '')
  const [caption, setCaption] = useState(initialMemory?.caption || '')
  const [note, setNote] = useState(initialMemory?.note || '')
  const [date, setDate] = useState(initialMemory?.date || getTodayInputString())
  const [location, setLocation] = useState(initialMemory?.location || '')
  const [album, setAlbum] = useState(
    initialMemory?.album && ALBUM_OPTIONS.includes(initialMemory.album)
      ? initialMemory.album
      : ALBUM_OPTIONS.includes(defaultAlbum)
        ? defaultAlbum
        : 'Best Moments'
  )
  const [error, setError] = useState('')
  const [loadingImg, setLoadingImg] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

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

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, WebP).')
      return
    }
    setError('')
    setLoadingImg(true)
    try {
      const preview = await compressImageToDataUrl(file)
      setSelectedFile(file)
      setPreviewDataUrl(preview)
    } catch (err) {
      setError(err.message || 'Could not process this image.')
    } finally {
      setLoadingImg(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!caption.trim()) {
      setError('Add a sweet caption to remember this moment.')
      return
    }

    let finalImage = existingImage
    if (sourceType === 'upload') {
      if (selectedFile) {
        if (isCloudinaryConfigured) {
          setUploading(true)
          setError('')
          try {
            finalImage = await uploadToCloudinary(selectedFile, {
              folder: coupleId ? `couples/${coupleId}/memories` : 'couples/local/memories',
            })
          } catch (err) {
            setError(err.message || 'Upload failed. Please try again.')
            setUploading(false)
            return
          }
          setUploading(false)
        } else {
          finalImage = previewDataUrl
        }
      } else if (!previewDataUrl) {
        setError('Please upload a photo for this memory.')
        return
      } else {
        finalImage = previewDataUrl
      }
    } else {
      finalImage = imageUrl.trim()
      if (!finalImage) {
        setError('Please paste a valid image URL.')
        return
      }
      try {
        const parsed = new URL(finalImage)
        if (!['http:', 'https:', 'data:'].includes(parsed.protocol)) {
          setError('Please use an http(s) image link.')
          return
        }
      } catch {
        setError('Please enter a valid image URL.')
        return
      }
    }

    let ok = true
    if (isEditing && onUpdateMemory) {
      const updates = {
        image: finalImage,
        caption: caption.trim(),
        date: date || getTodayInputString(),
        location: location.trim() || 'Together in spirit',
        album,
      }
      if (typeof initialMemory.imageUrl === 'string') {
        updates.imageUrl = finalImage
      }
      if (note.trim() || typeof initialMemory.note === 'string') {
        updates.note = note.trim()
      }
      ok = await onUpdateMemory(initialMemory.id, updates)
    } else {
      const newMemory = {
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        image: finalImage,
        caption: caption.trim(),
        date: date || getTodayInputString(),
        location: location.trim() || 'Together in spirit',
        album,
        authorUid: myUid,
        authorName: myName,
      }
      if (note.trim()) {
        newMemory.note = note.trim()
      }
      ok = await onAddMemory(newMemory)
    }

    if (ok === false) {
      setError(
        'Could not save this memory. Try a smaller photo or configure Cloudinary in .env.'
      )
      return
    }
    onClose()
  }

  const previewSrc = sourceType === 'upload' ? previewDataUrl : imageUrl.trim()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-memory-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1F1B18]/50 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[#EDE6DC] shadow-2xl p-6 sm:p-7 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EDE6DC]">
          <div>
            <h2
              id="add-memory-title"
              className="font-serif text-2xl font-semibold text-[#1F1B18]"
            >
              {isEditing ? 'Edit Memory' : 'Add a Memory'}
            </h2>
            <p className="text-xs text-[#6E655E] mt-0.5">
              {isEditing
                ? 'Update the details or swap the photo on this Polaroid'
                : 'Pin a new Polaroid to our scrapbook'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC]">
            <button
              type="button"
              onClick={() => {
                setSourceType('upload')
                setError('')
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                sourceType === 'upload'
                  ? 'bg-white text-[#1F1B18] shadow-[0_1px_3px_rgba(31,27,24,0.08)]'
                  : 'text-[#6E655E] hover:text-[#1F1B18]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceType('url')
                setError('')
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                sourceType === 'url'
                  ? 'bg-white text-[#1F1B18] shadow-[0_1px_3px_rgba(31,27,24,0.08)]'
                  : 'text-[#6E655E] hover:text-[#1F1B18]'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Image URL</span>
            </button>
          </div>

          {sourceType === 'upload' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                id="memory-file-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border border-dashed border-[#D6C9B9] bg-[#FBF8F3] hover:bg-[#F6F1EA] transition-colors p-4 flex flex-col items-center justify-center gap-2 cursor-pointer min-h-[132px]"
              >
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt="Memory preview"
                    className="max-h-44 w-full object-cover rounded-xl"
                  />
                ) : (
                  <>
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#EDE6DC] flex items-center justify-center">
                      <ImagePlus className="w-5 h-5 text-[#B85D43]" />
                    </div>
                    <p className="text-sm font-medium text-[#1F1B18]">
                      {loadingImg ? 'Preparing photo...' : 'Tap to choose a photo'}
                    </p>
                    <p className="text-[11px] text-[#6E655E]">
                      {isCloudinaryConfigured
                        ? 'Compressed & saved permanently to Cloudinary'
                        : 'JPG, PNG or WebP · local preview until Cloudinary keys are added'}
                    </p>
                  </>
                )}
              </button>
              {previewSrc && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-1.5 text-xs font-medium text-[#B85D43] hover:underline cursor-pointer"
                >
                  Change photo
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <label
                htmlFor="memory-url-input"
                className="block text-xs font-medium text-[#6E655E]"
              >
                Image URL
              </label>
              <input
                id="memory-url-input"
                type="url"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value)
                  setError('')
                }}
                placeholder="https://example.com/our-photo.jpg"
                className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
              {previewSrc && (
                <div className="overflow-hidden rounded-2xl border border-[#EDE6DC] bg-[#F6F1EA]">
                  <img
                    src={previewSrc}
                    alt="URL preview"
                    className="h-40 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="memory-caption"
              className="block text-xs font-medium text-[#6E655E] mb-1.5"
            >
              Caption
            </label>
            <textarea
              id="memory-caption"
              rows={2}
              maxLength={140}
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value)
                setError('')
              }}
              placeholder="Write what made this moment unforgettable..."
              className="w-full resize-none rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
          </div>

          {typeof initialMemory?.note === 'string' && (
            <div>
              <label
                htmlFor="memory-note"
                className="block text-xs font-medium text-[#6E655E] mb-1.5"
              >
                Note <span className="text-[#9E958C]">(optional)</span>
              </label>
              <textarea
                id="memory-note"
                rows={2}
                maxLength={320}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any extra little detail to remember..."
                className="w-full resize-none rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="memory-date"
                className="flex items-center gap-1.5 text-xs font-medium text-[#6E655E] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#B85D43]" />
                <span>Date</span>
              </label>
              <input
                id="memory-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
            </div>

            <div>
              <label
                htmlFor="memory-location"
                className="flex items-center gap-1.5 text-xs font-medium text-[#6E655E] mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B85D43]" />
                <span>Location</span>
              </label>
              <input
                id="memory-location"
                type="text"
                maxLength={50}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, café, video call..."
                className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#6E655E] mb-2">Album</p>
            <div className="flex flex-wrap gap-2">
              {ALBUM_OPTIONS.map((opt) => {
                const selected = album === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAlbum(opt)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#B85D43] text-white border-transparent'
                        : 'bg-[#F6F1EA] text-[#6E655E] border-[#EDE6DC] hover:text-[#1F1B18]'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#9E4D36] bg-[#F8EFEA] border border-[#E7CFC3] rounded-xl px-3.5 py-2"
            >
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-medium text-[#6E655E] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loadingImg || uploading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-60"
            >
              {uploading && <CloudUpload className="w-4 h-4 animate-pulse" />}
              <span>
                {uploading
                  ? 'Uploading...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Save Memory'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
