import { useState } from 'react'
import {
  Moon,
  Heart,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Plus,
  Pencil,
  Check,
  X,
  Trash2,
} from 'lucide-react'
import { formatRelativeTime } from '../../lib/dates'

export function GoodnightReasons({
  myUid,
  myName = 'You',
  partnerName = 'Your Partner',
  goodnight,
  onSaveGoodnight,
  reasons,
  onAddReason,
  onDeleteReason,
}) {
  const [editingGoodnight, setEditingGoodnight] = useState(false)
  const [draftGoodnight, setDraftGoodnight] = useState(goodnight.message)
  const [goodnightSaved, setGoodnightSaved] = useState(false)

  const [reasonIndex, setReasonIndex] = useState(0)
  const [showAddReason, setShowAddReason] = useState(false)
  const [draftReason, setDraftReason] = useState('')

  const safeIndex = reasons.length > 0 ? reasonIndex % reasons.length : 0
  const currentReason = reasons[safeIndex] || null
  const updatedLabel = formatRelativeTime(goodnight.updatedAt)
  const goodnightFromMe =
    goodnight.fromUid ? goodnight.fromUid === myUid : goodnight.from === myName
  const goodnightFromLabel = goodnightFromMe
    ? 'you'
    : goodnight.fromName || goodnight.from || partnerName

  function handleSaveGoodnight(e) {
    e.preventDefault()
    if (!draftGoodnight.trim()) return
    onSaveGoodnight({
      message: draftGoodnight.trim(),
      fromUid: myUid,
      fromName: myName,
      updatedAt: new Date().toISOString(),
    })
    setEditingGoodnight(false)
    setGoodnightSaved(true)
    window.setTimeout(() => setGoodnightSaved(false), 1800)
  }

  function handlePrevReason() {
    if (reasons.length <= 1) return
    setReasonIndex((prev) => (prev - 1 + reasons.length) % reasons.length)
  }

  function handleNextReason() {
    if (reasons.length <= 1) return
    setReasonIndex((prev) => (prev + 1) % reasons.length)
  }

  function handleShuffleReason() {
    if (reasons.length <= 1) return
    let next = safeIndex
    while (next === safeIndex) {
      next = Math.floor(Math.random() * reasons.length)
    }
    setReasonIndex(next)
  }

  function handleAddReasonSubmit(e) {
    e.preventDefault()
    if (!draftReason.trim()) return
    onAddReason({
      id: `reason-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: draftReason.trim(),
      authorUid: myUid,
      authorName: myName,
    })
    setDraftReason('')
    setShowAddReason(false)
    setReasonIndex(0)
  }

  function handleDeleteCurrentReason() {
    if (!currentReason) return
    onDeleteReason(currentReason.id)
    setReasonIndex(0)
  }

  return (
    <section
      aria-label="Goodnight Corner and Reasons I Love You"
      className="animate-fade-up grid grid-cols-1 lg:grid-cols-2 gap-4"
      style={{ animationDelay: '205ms' }}
    >
      {/* Goodnight Corner */}
      <div className="card-soft rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Moon className="w-4.5 h-4.5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1F1B18]">
                Goodnight Corner
              </h2>
              <p className="text-[11px] text-[#6E655E]">
                {goodnightSaved ? (
                  <span className="text-[#2E9E6E] font-medium">Saved for tonight</span>
                ) : updatedLabel ? (
                  `Left by ${goodnightFromLabel} · ${updatedLabel}`
                ) : (
                  `From ${goodnightFromLabel}`
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftGoodnight(goodnight.message)
              setEditingGoodnight((prev) => !prev)
            }}
            aria-label={editingGoodnight ? 'Close goodnight editor' : 'Edit goodnight message'}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-medium text-[#6E655E] hover:text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer shrink-0"
          >
            {editingGoodnight ? (
              <>
                <X className="w-3 h-3" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Pencil className="w-3 h-3" />
                <span>Write</span>
              </>
            )}
          </button>
        </div>

        {editingGoodnight ? (
          <form onSubmit={handleSaveGoodnight} className="space-y-2.5">
            <label htmlFor="goodnight-input" className="sr-only">
              Goodnight message
            </label>
            <textarea
              id="goodnight-input"
              rows={3}
              maxLength={220}
              value={draftGoodnight}
              onChange={(e) => setDraftGoodnight(e.target.value)}
              placeholder={`Leave a warm goodnight note for ${partnerName}...`}
              className="w-full resize-none rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#9E958C] tabular-nums">
                {draftGoodnight.length}/220
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Leave Note</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] p-4 sm:p-5 flex-1 flex items-center">
            <p className="font-handwritten text-[23px] sm:text-[24px] leading-snug text-[#1F1B18]">
              &ldquo;{goodnight.message}&rdquo;
            </p>
          </div>
        )}
      </div>

      {/* Reasons I Love You */}
      <div className="card-soft rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Heart className="w-4.5 h-4.5 text-[#B85D43] fill-[#B85D43]" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1F1B18]">
                Reasons I Love You
              </h2>
              <p className="text-[11px] text-[#6E655E] tabular-nums">
                {reasons.length > 0
                  ? `${safeIndex + 1} of ${reasons.length} saved`
                  : 'Add your first reason'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddReason((prev) => !prev)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-medium text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer shrink-0"
          >
            {showAddReason ? (
              <>
                <X className="w-3 h-3" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 text-[#B85D43]" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>

        {showAddReason ? (
          <form onSubmit={handleAddReasonSubmit} className="space-y-2.5">
            <label htmlFor="new-reason-input" className="sr-only">
              Add a reason I love you
            </label>
            <textarea
              id="new-reason-input"
              rows={3}
              maxLength={160}
              value={draftReason}
              onChange={(e) => setDraftReason(e.target.value)}
              placeholder="Write another reason you love them..."
              className="w-full resize-none rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Reason</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-4 sm:p-5 flex-1 flex flex-col justify-center min-h-[104px]">
              {currentReason ? (
                <>
                  <p className="font-serif italic text-[17px] sm:text-lg leading-relaxed text-[#1F1B18]">
                    &ldquo;{currentReason.text}&rdquo;
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6E655E]">
                    <span>
                      Written by{' '}
                      {(currentReason.authorUid
                        ? currentReason.authorUid === myUid
                        : currentReason.addedBy === myName)
                        ? 'you'
                        : currentReason.authorName || currentReason.addedBy || partnerName}
                    </span>
                    {reasons.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentReason}
                        aria-label="Delete this reason"
                        className="p-1 rounded-full text-[#B0A69D] hover:text-[#B85D43] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#6E655E] text-center">
                  Tap &ldquo;Add&rdquo; to save your first reason.
                </p>
              )}
            </div>

            {reasons.length > 1 && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevReason}
                    aria-label="Previous reason"
                    className="p-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[#6E655E] hover:text-[#1F1B18] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextReason}
                    aria-label="Next reason"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    <span>Next Reason</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShuffleReason}
                  aria-label="Shuffle reason"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>Shuffle</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
