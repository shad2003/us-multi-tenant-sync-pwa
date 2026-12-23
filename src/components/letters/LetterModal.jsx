import { useEffect, useState } from 'react'
import { X, Heart, Trash2 } from 'lucide-react'
import { formatPrettyDate, parseLocalDate } from '../../lib/dates'

export function LetterModal({ myUid, myName = 'You', partnerName = 'Your Partner', letter, onClose, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false)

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

  if (!letter) return null

  const dateObj = parseLocalDate(letter.date)
  const paragraphs = letter.body.split(/\n{2,}/).filter(Boolean)
  const fromLabel = letter.fromName || letter.authorName || letter.from || partnerName
  const toLabel = letter.toName || letter.to || myName
  const isForMe = letter.toUid
    ? letter.toUid === myUid
    : letter.to === myName || (letter.authorUid && letter.authorUid !== myUid)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B18]/55 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="letter-paper relative w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-3xl p-6 sm:p-10 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close letter"
          className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] border border-[#EDE6DC] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pb-5 border-b border-[#EDE6DC]">
          <div className="mx-auto w-10 h-10 rounded-full wax-seal flex items-center justify-center mb-3">
            <Heart className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B85D43]">
            For {isForMe ? 'you' : toLabel}
          </p>
          <h2
            id="letter-modal-title"
            className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B18]"
          >
            {letter.title}
          </h2>
          {dateObj && (
            <p className="mt-1.5 text-xs text-[#6E655E] font-serif italic">
              {formatPrettyDate(dateObj)}
            </p>
          )}
        </div>

        <div className="mt-6 space-y-5 font-handwritten text-[24px] sm:text-[26px] leading-[1.45] text-[#2E2723]">
          <p className="font-semibold text-[#1F1B18]">
            My dearest {toLabel},
          </p>

          {paragraphs.map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}

          <div className="pt-4">
            <p className="text-[#6E655E]">Forever yours,</p>
            <p className="text-3xl sm:text-[34px] font-semibold text-[#B85D43] mt-0.5">
              {fromLabel} ♡
            </p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-[#EDE6DC] flex flex-wrap items-center justify-between gap-3">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#6E655E]">
                Remove this letter?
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
                onClick={() => onDelete(letter.id)}
                className="px-3 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E655E] hover:text-[#B85D43] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer transition-colors"
          >
            Fold Back Up
          </button>
        </div>
      </div>
    </div>
  )
}
