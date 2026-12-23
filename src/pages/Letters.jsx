import { useState } from 'react'
import { Plus, Heart, MailOpen, Lock } from 'lucide-react'
import { LetterModal } from '../components/letters/LetterModal'
import { WriteLetterModal } from '../components/letters/WriteLetterModal'

export function Letters({
  myUid,
  myName = 'You',
  partnerUid,
  partnerName = 'Your Partner',
  isProfileLocked = false,
  letters,
  onOpenLetter,
  onAddLetter,
  onDeleteLetter,
}) {
  const [selectedLetterId, setSelectedLetterId] = useState(null)
  const [showWriteModal, setShowWriteModal] = useState(false)

  const selectedLetter = letters.find((l) => l.id === selectedLetterId) || null

  function handleEnvelopeClick(letter) {
    setSelectedLetterId(letter.id)
    if (!letter.opened) {
      onOpenLetter(letter.id)
    }
  }

  function handleDelete(id) {
    onDeleteLetter(id)
    setSelectedLetterId(null)
  }

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1B18] flex items-center gap-2.5">
            <span>Open When Letters</span>
            <Heart className="w-5 h-5 text-[#B85D43] fill-[#B85D43]" />
          </h1>
          <p className="mt-1 text-sm text-[#6E655E]">
            Sealed little envelopes waiting for the exact moment your heart needs them.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowWriteModal(true)}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-center px-5 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} />
          <span>Write a Letter</span>
        </button>
      </header>

      {letters.length > 0 ? (
        <div
          className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-1"
          style={{ animationDelay: '60ms' }}
        >
          {letters.map((letter) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => handleEnvelopeClick(letter)}
              className="envelope-card group relative overflow-hidden rounded-3xl text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D43]/40 flex flex-col min-h-[218px]"
            >
              {/* Envelope Triangular Flap */}
              <div className="relative h-24 w-full shrink-0">
                <div
                  aria-hidden="true"
                  className="envelope-flap absolute inset-0 border-b border-[#EDE6DC]"
                />
                {/* Status badge top-right */}
                <span
                  className={`absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                    letter.opened
                      ? 'bg-white text-[#6E655E] border-[#EDE6DC]'
                      : 'bg-[#F8EFEA] text-[#B85D43] border-[#E7CFC3]'
                  }`}
                >
                  {letter.opened ? (
                    <>
                      <MailOpen className="w-3 h-3" />
                      Opened
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" />
                      Sealed
                    </>
                  )}
                </span>

                {/* Terracotta Wax Seal */}
                <div
                  aria-hidden="true"
                  className={`wax-seal absolute left-1/2 -translate-x-1/2 top-[48px] z-10 w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                    letter.opened ? 'opacity-80' : 'opacity-100'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 text-white fill-white" />
                </div>
              </div>

              {/* Envelope Body */}
              <div className="flex-1 flex flex-col justify-between px-5 pb-5 pt-4 text-center">
                <h2 className="font-serif text-xl font-semibold leading-snug text-balance text-[#1F1B18] group-hover:text-[#9E4D36] transition-colors">
                  {letter.title}
                </h2>

                <div className="mt-4 pt-3 border-t border-[#EDE6DC] flex items-center justify-between text-[11px] text-[#6E655E]">
                  <span>
                    From{' '}
                    <span className="font-medium text-[#1F1B18]">
                      {(letter.fromUid || letter.authorUid
                        ? (letter.fromUid || letter.authorUid) === myUid
                        : (letter.fromName || letter.from) === myName)
                        ? 'you'
                        : letter.fromName || letter.authorName || letter.from || partnerName}
                    </span>
                  </span>
                  <span className="font-medium text-[#B85D43] group-hover:translate-x-0.5 transition-transform">
                    {letter.opened ? 'Read again →' : 'Break seal →'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="animate-fade-up card-soft rounded-3xl p-10 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
            <MailOpen className="w-7 h-7 text-[#B85D43]" strokeWidth={1.6} />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-[#1F1B18]">
            No letters sealed yet
          </h2>
          <p className="mt-1.5 text-sm text-[#6E655E] max-w-xs mx-auto">
            Write a sweet note for the days you want them to feel close.
          </p>
          <button
            type="button"
            onClick={() => setShowWriteModal(true)}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Write a Letter</span>
          </button>
        </div>
      )}

      {selectedLetter && (
        <LetterModal
          myUid={myUid}
          myName={myName}
          partnerName={partnerName}
          letter={selectedLetter}
          onClose={() => setSelectedLetterId(null)}
          onDelete={handleDelete}
        />
      )}

      {showWriteModal && (
        <WriteLetterModal
          myUid={myUid}
          myName={myName}
          partnerUid={partnerUid}
          partnerName={partnerName}
          isProfileLocked={isProfileLocked}
          onClose={() => setShowWriteModal(false)}
          onSaveLetter={onAddLetter}
        />
      )}
    </div>
  )
}
