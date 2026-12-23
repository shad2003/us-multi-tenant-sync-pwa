import { useEffect, useState } from 'react'
import {
  X,
  Trash2,
  Pencil,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { formatPrettyDate, parseLocalDate } from '../../lib/dates'

export function MemoryLightbox({
  myUid,
  myName = 'You',
  partnerName = 'Your Partner',
  memories,
  activeIndex,
  onChangeIndex,
  onClose,
  onEdit,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const memory = memories[activeIndex]

  useEffect(() => {
    setConfirmDelete(false)
  }, [activeIndex])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && memories.length > 1) {
        onChangeIndex((activeIndex - 1 + memories.length) % memories.length)
      }
      if (e.key === 'ArrowRight' && memories.length > 1) {
        onChangeIndex((activeIndex + 1) % memories.length)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [activeIndex, memories.length, onChangeIndex, onClose])

  if (!memory) return null

  const dateObj = parseLocalDate(memory.date)
  const hasMultiple = memories.length > 1

  function handlePrev(e) {
    e.stopPropagation()
    onChangeIndex((activeIndex - 1 + memories.length) % memories.length)
  }

  function handleNext(e) {
    e.stopPropagation()
    onChangeIndex((activeIndex + 1) % memories.length)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Memory photo viewer"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B18]/88 backdrop-blur-sm animate-backdrop-in"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/12 text-white hover:bg-white/22 transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous memory"
            className="hidden sm:flex absolute left-4 md:left-6 z-10 p-3 rounded-full bg-white/12 text-white hover:bg-white/22 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next memory"
            className="hidden sm:flex absolute right-4 md:right-6 z-10 p-3 rounded-full bg-white/12 text-white hover:bg-white/22 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl p-3 sm:p-4 pb-5 shadow-2xl border border-[#EDE6DC] animate-modal-in max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-hidden rounded-xl bg-[#F6F1EA] flex items-center justify-center">
          <img
            src={memory.image}
            alt={memory.caption}
            className="w-full max-h-[60dvh] object-contain"
          />
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-[#1F1B18] border border-[#EDE6DC]">
            {memory.album}
          </span>
        </div>

        <div className="mt-4 px-1.5 sm:px-2">
          <p className="font-handwritten text-2xl sm:text-[26px] leading-snug text-[#1F1B18]">
            {memory.caption}
          </p>
          {memory.note?.trim() && (
            <p className="mt-2 text-sm text-[#6E655E] leading-relaxed">
              {memory.note}
            </p>
          )}

          <div className="mt-3 pt-3 border-t border-[#EDE6DC] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E655E]">
              {dateObj && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B85D43]" />
                  {formatPrettyDate(dateObj)}
                </span>
              )}
              {memory.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B85D43]" />
                  {memory.location}
                </span>
              )}
              {(memory.authorName || memory.addedBy) && (
                <span className="inline-flex items-center gap-1.5 text-[#8C8178]">
                  &middot; Added by{' '}
                  {(memory.authorUid
                    ? memory.authorUid === myUid
                    : (memory.authorName || memory.addedBy) === myName)
                    ? 'you'
                    : memory.authorName || memory.addedBy || partnerName}
                </span>
              )}
            </div>

            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#6E655E]">
                  Delete this memory?
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(memory.id)}
                  className="px-3 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(memory)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] hover:text-[#B85D43] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {hasMultiple && (
          <div className="sm:hidden mt-3 flex items-center justify-between pt-2 border-t border-[#EDE6DC]">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] bg-[#F6F1EA]"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-[11px] text-[#6E655E] tabular-nums">
              {activeIndex + 1} / {memories.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] bg-[#F6F1EA]"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
