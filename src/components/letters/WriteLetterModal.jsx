import { useEffect, useState } from 'react'
import { X, Heart } from 'lucide-react'
import { getTodayInputString } from '../../lib/dates'

export function WriteLetterModal({
  myUid,
  myName = 'You',
  partnerUid,
  partnerName = 'Your Partner',
  isProfileLocked = false,
  onClose,
  onSaveLetter,
}) {
  const [title, setTitle] = useState('')
  const [fromUid, setFromUid] = useState(myUid)
  const [fromName, setFromName] = useState(myName)
  const [toUid, setToUid] = useState(partnerUid || '')
  const [toName, setToName] = useState(partnerName)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')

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

  function handleChangeFrom(nextUid) {
    if (nextUid === myUid) {
      setFromUid(myUid)
      setFromName(myName)
      setToUid(partnerUid || '')
      setToName(partnerName)
    } else {
      setFromUid(partnerUid || '')
      setFromName(partnerName)
      setToUid(myUid)
      setToName(myName)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Give your envelope a title (e.g., "Open when you need a smile").')
      return
    }
    if (!body.trim()) {
      setError('Write a little message before sealing the envelope.')
      return
    }

    onSaveLetter({
      id: `let-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      authorUid: isProfileLocked ? myUid : fromUid,
      authorName: isProfileLocked ? myName : fromName,
      fromUid: isProfileLocked ? myUid : fromUid,
      fromName: isProfileLocked ? myName : fromName,
      toUid: isProfileLocked ? (partnerUid || '') : toUid,
      toName: isProfileLocked ? partnerName : toName,
      date: getTodayInputString(),
      opened: false,
      body: body.trim(),
    })
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-letter-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1F1B18]/50 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[#EDE6DC] shadow-2xl p-6 sm:p-7 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EDE6DC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full wax-seal flex items-center justify-center shrink-0">
              <Heart className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            <div>
              <h2
                id="write-letter-title"
                className="font-serif text-2xl font-semibold text-[#1F1B18]"
              >
                Write a Letter
              </h2>
              <p className="text-xs text-[#6E655E]">
                Seal a note for whenever they need it
              </p>
            </div>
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
          <div>
            <label
              htmlFor="letter-title"
              className="block text-xs font-medium text-[#6E655E] mb-1.5"
            >
              Envelope Title
            </label>
            <input
              id="letter-title"
              type="text"
              maxLength={64}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setError('')
              }}
              placeholder="Open when you need a smile"
              className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-medium text-[#6E655E] mb-1.5">From</p>
              {isProfileLocked ? (
                <div className="px-3.5 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-sm font-medium text-[#1F1B18]">
                  {myName}
                </div>
              ) : (
                <div className="grid grid-cols-2 p-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC]">
                  {[
                    { uid: myUid, name: myName },
                    { uid: partnerUid || 'partner', name: partnerName },
                  ].map((person) => (
                    <button
                      key={person.uid}
                      type="button"
                      onClick={() => handleChangeFrom(person.uid)}
                      className={`py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        fromUid === person.uid
                          ? 'bg-white text-[#1F1B18] shadow-[0_1px_2px_rgba(31,27,24,0.08)]'
                          : 'text-[#6E655E] hover:text-[#1F1B18]'
                      }`}
                    >
                      {person.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-medium text-[#6E655E] mb-1.5">To</p>
              <div className="px-3.5 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-sm font-medium text-[#1F1B18]">
                {isProfileLocked ? partnerName : toName}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="letter-body"
              className="block text-xs font-medium text-[#6E655E] mb-1.5"
            >
              Your Letter
            </label>
            <textarea
              id="letter-body"
              rows={6}
              maxLength={2000}
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
                setError('')
              }}
              placeholder={`Write something straight from your heart to ${isProfileLocked ? partnerName : toName}...`}
              className="w-full rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-4 py-3 font-handwritten text-[22px] leading-snug text-[#1F1B18] placeholder:text-[#9E958C] placeholder:font-sans placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25 resize-y"
              required
            />
            <div className="mt-1 flex justify-end">
              <span className="text-[11px] text-[#9E958C] tabular-nums">
                {body.length}/2000
              </span>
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
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium active:scale-95 transition-all cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />
              <span>Seal Envelope</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
