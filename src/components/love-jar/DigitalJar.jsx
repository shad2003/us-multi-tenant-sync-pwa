import { useState } from 'react'
import { Plus, Shuffle, Heart, Trash2, X, ChevronDown, Check } from 'lucide-react'
import { getTodayInputString } from '../../lib/dates'

const NOTE_TAGS = ['Love', 'Memory', 'Promise', 'Smile']

const SLIP_COLORS = [
  { x: 64, y: 186, r: -14, fill: '#F6F1EA', stroke: '#D9CBBF' },
  { x: 108, y: 190, r: 9, fill: '#EEDFD7', stroke: '#CFAF9F' },
  { x: 82, y: 162, r: 6, fill: '#EEF5F1', stroke: '#C3D8CD' },
  { x: 120, y: 158, r: -12, fill: '#F6F1EA', stroke: '#D9CBBF' },
  { x: 62, y: 146, r: 16, fill: '#B85D43', stroke: '#9E4D36' },
  { x: 96, y: 132, r: -6, fill: '#F6F1EA', stroke: '#D9CBBF' },
  { x: 126, y: 128, r: 14, fill: '#EEDFD7', stroke: '#CFAF9F' },
  { x: 76, y: 114, r: -10, fill: '#EEF5F1', stroke: '#C3D8CD' },
]

function JarIllustration({ count, wiggling }) {
  const visibleSlips = Math.min(SLIP_COLORS.length, Math.max(0, count))
  return (
    <svg
      viewBox="0 0 220 248"
      className={`w-44 sm:w-48 h-auto select-none ${wiggling ? 'animate-jar-wiggle' : ''}`}
      aria-hidden="true"
    >
      {/* Cork lid */}
      <rect x="78" y="14" width="64" height="22" rx="6" fill="#C9A88A" />
      <rect x="78" y="14" width="64" height="8" rx="4" fill="#D8BC9F" />
      <line x1="88" y1="22" x2="106" y2="22" stroke="#AD8B6C" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <line x1="120" y1="26" x2="132" y2="26" stroke="#AD8B6C" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

      {/* Jar rim / neck */}
      <rect x="70" y="34" width="80" height="14" rx="7" fill="#FFFFFF" stroke="#D8CEC2" strokeWidth="2" />
      <rect x="76" y="48" width="68" height="14" fill="#FBF8F3" stroke="#D8CEC2" strokeWidth="2" />

      {/* Glass jar body */}
      <path
        d="M52 84 C52 68 64 62 76 62 L144 62 C156 62 168 68 168 84 L168 206 C168 224 154 234 136 234 L84 234 C66 234 52 224 52 206 Z"
        fill="#FFFFFF"
        fillOpacity="0.9"
        stroke="#D2C7B9"
        strokeWidth="2.2"
      />

      {/* Folded paper slips inside */}
      {SLIP_COLORS.slice(0, visibleSlips).map((slip, idx) => (
        <g
          key={idx}
          transform={`translate(${slip.x}, ${slip.y}) rotate(${slip.r})`}
        >
          <rect
            x="-18"
            y="-10"
            width="36"
            height="20"
            rx="4"
            fill={slip.fill}
            stroke={slip.stroke}
            strokeWidth="1.4"
          />
          <line
            x1="-10"
            y1="0"
            x2="10"
            y2="0"
            stroke={slip.fill === '#B85D43' ? '#FFFFFF' : '#B0A396'}
            strokeOpacity={slip.fill === '#B85D43' ? '0.65' : '0.45'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Subtle glass shine */}
      <path
        d="M66 94 L66 196"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M156 102 L156 130"
        stroke="#EDE6DC"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Twine ribbon around neck */}
      <path
        d="M72 56 Q110 66 148 56"
        fill="none"
        stroke="#B85D43"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M108 60 L102 74 M112 60 L118 74"
        stroke="#B85D43"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="110" cy="60" r="3.5" fill="#B85D43" />

      {/* Minimal linen label on front of jar */}
      <rect
        x="75"
        y="96"
        width="70"
        height="34"
        rx="6"
        fill="#FBF8F3"
        fillOpacity="0.92"
        stroke="#E4DBD0"
        strokeWidth="1.2"
      />
      <text
        x="110"
        y="112"
        textAnchor="middle"
        fontFamily="Playfair Display, Georgia, serif"
        fontStyle="italic"
        fontSize="11"
        fill="#1F1B18"
      >
        Love Jar
      </text>
      <text
        x="110"
        y="123"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="7.5"
        letterSpacing="0.12em"
        fill="#6E655E"
      >
        {count} {count === 1 ? 'NOTE' : 'NOTES'}
      </text>
    </svg>
  )
}

export function DigitalJar({
  myUid,
  myName = 'You',
  partnerUid,
  partnerName = 'Your Partner',
  isPaired = true,
  isProfileLocked = false,
  notes,
  onAddNote,
  onDeleteNote,
}) {
  const [pulledNote, setPulledNote] = useState(null)
  const [popKey, setPopKey] = useState(0)
  const [wiggling, setWiggling] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [showAllNotes, setShowAllNotes] = useState(false)

  const [draftText, setDraftText] = useState('')
  const [draftAuthorUid, setDraftAuthorUid] = useState(myUid)
  const [draftTag, setDraftTag] = useState('Love')

  function handlePullNote() {
    if (notes.length === 0) return
    setWiggling(true)
    window.setTimeout(() => setWiggling(false), 560)

    let pool = notes
    if (notes.length > 1 && pulledNote) {
      pool = notes.filter((n) => n.id !== pulledNote.id)
    }
    const picked = pool[Math.floor(Math.random() * pool.length)]
    setPulledNote(picked)
    setPopKey((k) => k + 1)
  }

  function handleOpenForm() {
    setDraftAuthorUid(myUid)
    setShowAddForm((prev) => !prev)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!draftText.trim()) return

    const chosenUid = isProfileLocked ? myUid : draftAuthorUid
    const chosenName = chosenUid === myUid ? myName : partnerName

    onAddNote({
      id: `jar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: draftText.trim(),
      authorUid: chosenUid,
      authorName: chosenName,
      tag: draftTag,
      createdAt: getTodayInputString(),
    })

    setDraftText('')
    setDraftTag('Love')
    setShowAddForm(false)
  }

  function handleDelete(id) {
    onDeleteNote(id)
    if (pulledNote?.id === id) setPulledNote(null)
  }

  return (
    <section
      aria-labelledby="digital-jar-heading"
      className="animate-fade-up card-hero rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-8">
        {/* Jar visual & primary button */}
        <div className="flex flex-col items-center text-center lg:w-64 shrink-0">
          <JarIllustration count={notes.length} wiggling={wiggling} />

          <div className="mt-4 flex flex-col sm:flex-row lg:flex-col items-center gap-2.5 w-full max-w-xs">
            <button
              type="button"
              onClick={handlePullNote}
              disabled={notes.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-sm font-medium transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4" />
              <span>{pulledNote ? 'Pull Another Note' : 'Pull a Note'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenForm}
              className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
            >
              {showAddForm ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 text-[#B85D43]" />
                  <span>Add Note to Jar</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column: Pulled note or gentle prompt */}
        <div className="flex-1 min-w-0 space-y-5">
          {showAddForm ? (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-5 space-y-4 animate-fade-up"
            >
              <div>
                <h2
                  id="digital-jar-heading"
                  className="font-serif text-xl font-semibold text-[#1F1B18]"
                >
                  Drop a Note into the Jar
                </h2>
                <p className="text-xs text-[#6E655E] mt-0.5">
                  Fold a tiny reminder, compliment, or memory inside.
                </p>
              </div>

              {!isProfileLocked && (
                <div>
                  <p className="text-xs font-medium text-[#6E655E] mb-1.5">From</p>
                  <div className="inline-grid grid-cols-2 p-1 rounded-full bg-white border border-[#EDE6DC] min-w-[200px]">
                    {[
                      { uid: myUid, name: myName },
                      { uid: partnerUid || 'partner', name: partnerName },
                    ].map((person) => (
                      <button
                        key={person.uid}
                        type="button"
                        onClick={() => setDraftAuthorUid(person.uid)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          draftAuthorUid === person.uid
                            ? 'bg-[#B85D43] text-white'
                            : 'text-[#6E655E] hover:text-[#1F1B18]'
                        }`}
                      >
                        {person.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="jar-note-text"
                  className="block text-xs font-medium text-[#6E655E] mb-1.5"
                >
                  Your Note
                </label>
                <textarea
                  id="jar-note-text"
                  rows={3}
                  maxLength={220}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write something that will make them smile when they pull it..."
                  className="w-full resize-none rounded-2xl bg-white border border-[#EDE6DC] px-4 py-3 font-handwritten text-[22px] leading-snug text-[#1F1B18] placeholder:font-sans placeholder:text-sm placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                  required
                />
                <div className="mt-1 flex justify-end">
                  <span className="text-[11px] text-[#9E958C] tabular-nums">
                    {draftText.length}/220
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {NOTE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setDraftTag(tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        draftTag === tag
                          ? 'bg-[#B85D43] text-white border-transparent'
                          : 'bg-white text-[#6E655E] border-[#EDE6DC] hover:text-[#1F1B18]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Drop into Jar</span>
                </button>
              </div>
            </form>
          ) : pulledNote ? (
            <div
              key={popKey}
              className="animate-note-pop relative rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-6 sm:p-8 shadow-[0_8px_24px_-12px_rgba(31,27,24,0.12)]"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDE6DC] text-[11px] font-semibold uppercase tracking-wider text-[#B85D43]">
                  <Heart className="w-3 h-3 fill-[#B85D43]" />
                  {pulledNote.tag || 'Love'}
                </span>
                <button
                  type="button"
                  onClick={() => setPulledNote(null)}
                  aria-label="Fold note back into jar"
                  className="p-1.5 rounded-full text-[#6E655E] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p
                id="digital-jar-heading"
                className="font-handwritten text-[28px] sm:text-[32px] leading-[1.35] text-[#1F1B18]"
              >
                &ldquo;{pulledNote.text}&rdquo;
              </p>

              <div className="mt-5 pt-4 border-t border-[#EDE6DC] flex items-center justify-between text-xs text-[#6E655E]">
                <span>
                  Tucked inside by{' '}
                  <span className="font-semibold text-[#1F1B18]">
                    {(pulledNote.authorUid
                      ? pulledNote.authorUid === myUid
                      : (pulledNote.authorName || pulledNote.author) === myName)
                      ? 'you'
                      : pulledNote.authorName || pulledNote.author || partnerName}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(pulledNote.id)}
                  className="inline-flex items-center gap-1 text-[#8C8178] hover:text-[#B85D43] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC] p-7 sm:p-8 text-center lg:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B85D43]">
                {notes.length} {notes.length === 1 ? 'Note' : 'Notes'} Tucked Inside
              </p>
              <h2
                id="digital-jar-heading"
                className="mt-2 font-serif text-2xl font-semibold text-[#1F1B18]"
              >
                Need a quiet reminder?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6E655E] max-w-md mx-auto lg:mx-0">
                {isPaired
                  ? `Reach into the jar anytime you miss each other. Each folded slip holds a reason you're loved, written by ${myName} or ${partnerName}.`
                  : "Reach into the jar anytime you need a smile. Each folded slip holds a reason you're loved."}
              </p>
            </div>
          )}

          {/* Subtle collapsible drawer to browse/manage all notes */}
          {notes.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAllNotes((prev) => !prev)}
                aria-expanded={showAllNotes}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] transition-colors cursor-pointer"
              >
                <span>
                  {showAllNotes ? 'Hide' : 'Peek at'} all notes ({notes.length})
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showAllNotes ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showAllNotes && (
                <ul className="mt-3 divide-y divide-[#EDE6DC] rounded-2xl border border-[#EDE6DC] bg-white max-h-60 overflow-y-auto px-4">
                  {notes.map((note) => (
                    <li
                      key={note.id}
                      className="py-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-[#1F1B18] leading-snug">
                          {note.text}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6E655E]">
                          {(note.authorUid
                            ? note.authorUid === myUid
                            : (note.authorName || note.author) === myName)
                            ? 'You'
                            : note.authorName || note.author || partnerName}{' '}
                          &middot; {note.tag || 'Love'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        aria-label="Delete note"
                        className="p-1.5 rounded-full text-[#B0A69D] hover:text-[#B85D43] hover:bg-[#F6F1EA] shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
