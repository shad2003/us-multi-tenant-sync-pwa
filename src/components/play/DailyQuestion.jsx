import { useState } from 'react'
import { MessageCircle, Lock, Check, Pencil } from 'lucide-react'
import { DAILY_QUESTIONS } from '../../lib/storage'
import { formatPrettyDate, getTodayInputString, parseLocalDate } from '../../lib/dates'

function getQuestionIndexForDate(dateStr) {
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0
  }
  return hash % DAILY_QUESTIONS.length
}

export function DailyQuestion({
  myUid,
  myName = 'You',
  partnerUid,
  partnerName = 'Your Partner',
  isPaired = true,
  isProfileLocked = false,
  dailyAnswers,
  onSubmitAnswer,
}) {
  const todayKey = getTodayInputString()
  const todayObj = parseLocalDate(todayKey)
  const question = DAILY_QUESTIONS[getQuestionIndexForDate(todayKey)]
  const entry = dailyAnswers?.[todayKey] || {}

  const players = [
    { uid: myUid, name: myName, isCurrent: true },
    ...(isPaired && partnerUid
      ? [{ uid: partnerUid, name: partnerName, isCurrent: false }]
      : []),
  ]

  const bothAnswered = Boolean(
    isPaired && partnerUid && entry[myUid]?.trim() && entry[partnerUid]?.trim()
  )
  const [editingUid, setEditingUid] = useState(null)
  const [drafts, setDrafts] = useState(() => ({
    [myUid]: entry[myUid] || '',
    ...(partnerUid ? { [partnerUid]: entry[partnerUid] || '' } : {}),
  }))

  function handleSave(uid, name, e) {
    e.preventDefault()
    const val = (drafts[uid] || '').trim()
    if (!val) return
    onSubmitAnswer(todayKey, uid, name, val)
    setEditingUid(null)
  }

  return (
    <section
      aria-labelledby="daily-question-heading"
      className="animate-fade-up card-hero rounded-3xl p-6 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85D43]">
          <MessageCircle className="w-3 h-3" />
          Daily Couple Question
        </span>
        <span className="text-xs text-[#6E655E]">
          {todayObj ? formatPrettyDate(todayObj) : todayKey}
        </span>
      </div>

      <h2
        id="daily-question-heading"
        className="mt-4 font-serif text-2xl sm:text-3xl font-semibold leading-snug text-[#1F1B18]"
      >
        {question}
      </h2>

      <p className="mt-2 text-xs text-[#6E655E]">
        {bothAnswered ? (
          <span className="inline-flex items-center gap-1.5 text-[#2E9E6E] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#2E9E6E]" />
            Both answers unlocked — read them together
          </span>
        ) : (
          'Write your answer privately. Both answers reveal together once both of you submit.'
        )}
      </p>

      {/* Answer Cards */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {players.map(({ uid, name, isCurrent }) => {
          const savedAnswer = entry[uid]?.trim() || ''
          const hasSubmitted = Boolean(savedAnswer)
          const readOnly = isProfileLocked && !isCurrent
          const isEditing = !readOnly && (editingUid === uid || !hasSubmitted)
          const otherName = isCurrent ? partnerName : myName

          return (
            <div
              key={uid}
              className={`rounded-2xl p-5 border transition-colors ${
                isCurrent
                  ? 'bg-white border-[#D9B7AB] ring-1 ring-[#B85D43]/25'
                  : 'bg-[#FBF8F3] border-[#EDE6DC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center font-serif text-xs font-semibold text-[#1F1B18]">
                    {(name || 'U')[0].toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold text-[#1F1B18]">
                    {name}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#F6F1EA] text-[#B85D43] border border-[#EDE6DC]">
                      You
                    </span>
                  )}
                </div>

                {hasSubmitted && !isEditing && !readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrafts((prev) => ({ ...prev, [uid]: savedAnswer }))
                      setEditingUid(uid)
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-[#6E655E] hover:text-[#1F1B18] cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={(e) => handleSave(uid, name, e)} className="space-y-2.5">
                  <textarea
                    rows={3}
                    maxLength={280}
                    value={drafts[uid] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [uid]: e.target.value }))
                    }
                    placeholder={`Write ${isCurrent ? 'your' : `${name}'s`} answer...`}
                    className="w-full resize-none rounded-xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                    required
                  />
                  <div className="flex items-center justify-end gap-2">
                    {hasSubmitted && (
                      <button
                        type="button"
                        onClick={() => setEditingUid(null)}
                        className="px-3 py-1.5 rounded-full text-xs text-[#6E655E] hover:bg-[#F6F1EA] cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Submit Answer</span>
                    </button>
                  </div>
                </form>
              ) : bothAnswered ? (
                <div className="animate-note-pop rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] p-4">
                  <p className="font-handwritten text-[22px] leading-snug text-[#1F1B18]">
                    &ldquo;{savedAnswer}&rdquo;
                  </p>
                </div>
              ) : readOnly && !hasSubmitted ? (
                <div className="rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
                    <Lock className="w-3.5 h-3.5 text-[#8C8178]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1F1B18]">
                      Waiting for {name}
                    </p>
                    <p className="text-[11px] text-[#6E655E] mt-0.5">
                      {name} hasn&apos;t answered today&apos;s question yet.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
                    <Lock className="w-3.5 h-3.5 text-[#B85D43]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1F1B18] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E9E6E]" />
                      Answer sealed
                    </p>
                    <p className="text-[11px] text-[#6E655E] mt-0.5">
                      Waiting for {otherName} to submit to reveal together.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {!isPaired && (
          <div className="rounded-2xl p-5 border border-dashed border-[#D9CBBF] bg-[#FBF8F3]/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Lock className="w-3.5 h-3.5 text-[#8C8178]" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1F1B18]">
                Waiting for your partner
              </p>
              <p className="text-[11px] text-[#6E655E] mt-0.5">
                Once they join your space, answers reveal together here.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
