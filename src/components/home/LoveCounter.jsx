import { useState } from 'react'
import { CalendarHeart, Heart, Pencil, Plane, Check, X } from 'lucide-react'
import {
  formatPrettyDate,
  getDaysTogether,
  getDaysUntilMeetInfo,
  getDurationBreakdown,
  getNextAnniversaryInfo,
  getTodayInputString,
  parseLocalDate,
} from '../../lib/dates'

function formatBreakdown({ years, months, days }) {
  const parts = []
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`)
  if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`)
  if (days > 0 || parts.length === 0) {
    parts.push(`${days} ${days === 1 ? 'day' : 'days'}`)
  }
  return parts.join(', ')
}

export function LoveCounter({
  anniversaryDate,
  nextMeetDate,
  onChangeAnniversary,
  onChangeNextMeet,
}) {
  const [editingField, setEditingField] = useState(null) // 'anniversary' | 'meet' | null
  const [draftDate, setDraftDate] = useState('')

  const daysTogether = getDaysTogether(anniversaryDate)
  const breakdown = getDurationBreakdown(anniversaryDate)
  const anniversaryObj = parseLocalDate(anniversaryDate)
  const nextAnniv = getNextAnniversaryInfo(anniversaryDate)
  const meetInfo = getDaysUntilMeetInfo(nextMeetDate)

  function openEditor(field, currentValue) {
    setEditingField(field)
    setDraftDate(currentValue)
  }

  function closeEditor() {
    setEditingField(null)
    setDraftDate('')
  }

  function saveEditor(e) {
    e.preventDefault()
    if (!draftDate) return
    if (editingField === 'anniversary') {
      onChangeAnniversary(draftDate)
    } else if (editingField === 'meet') {
      onChangeNextMeet(draftDate)
    }
    closeEditor()
  }

  return (
    <section
      aria-labelledby="love-counter-heading"
      className="animate-fade-up space-y-4"
      style={{ animationDelay: '50ms' }}
    >
      <div className="flex items-center justify-between px-0.5">
        <h2
          id="love-counter-heading"
          className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18] flex items-center gap-2"
        >
          <span>Our Love Counter</span>
          <Heart className="w-4 h-4 text-[#B85D43] fill-[#B85D43]" />
        </h2>
        <span className="text-xs font-medium text-[#6E655E]">
          Every day counts
        </span>
      </div>

      {/* Main Hero Card: Days Together */}
      <div className="card-hero relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B85D43]">
              Days Together
            </p>
            <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="font-serif text-5xl sm:text-6xl font-semibold tracking-tight text-[#1F1B18] tabular-nums">
                {daysTogether.toLocaleString()}
              </span>
              <span className="font-serif italic text-xl sm:text-2xl text-[#6E655E]">
                {daysTogether === 1 ? 'day' : 'days'}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#6E655E]">
              {formatBreakdown(breakdown)} of choosing each other
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            {editingField === 'anniversary' ? (
              <form
                onSubmit={saveEditor}
                className="flex items-center gap-1.5 bg-[#F6F1EA] p-1.5 rounded-full border border-[#EDE6DC]"
              >
                <label htmlFor="anniversary-input" className="sr-only">
                  Anniversary date
                </label>
                <input
                  id="anniversary-input"
                  type="date"
                  max={getTodayInputString()}
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="text-xs font-medium text-[#1F1B18] px-2.5 py-1.5 rounded-full bg-white border border-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/30"
                  required
                />
                <button
                  type="submit"
                  aria-label="Save anniversary date"
                  className="p-1.5 rounded-full bg-[#B85D43] text-white hover:bg-[#9E4D36] transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="Cancel editing anniversary date"
                  className="p-1.5 rounded-full text-[#6E655E] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => openEditor('anniversary', anniversaryDate)}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
              >
                <CalendarHeart className="w-3.5 h-3.5 text-[#B85D43]" />
                <span>Since {formatPrettyDate(anniversaryObj)}</span>
                <Pencil className="w-3 h-3 opacity-65" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Two Countdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Next Anniversary Countdown */}
        <div className="card-soft rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-4.5 h-4.5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-[#F6F1EA] text-[#6E655E] border border-[#EDE6DC]">
              {nextAnniv.isToday ? 'Today!' : `Year ${nextAnniv.yearNumber}`}
            </span>
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E655E]">
              Next Anniversary
            </p>
            {nextAnniv.isToday ? (
              <p className="mt-1.5 font-serif text-2xl font-semibold text-[#B85D43]">
                Happy Anniversary!
              </p>
            ) : (
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1B18] tabular-nums">
                  {nextAnniv.daysLeft}
                </span>
                <span className="text-sm text-[#6E655E]">
                  {nextAnniv.daysLeft === 1 ? 'day to go' : 'days to go'}
                </span>
              </div>
            )}
            <p className="mt-1.5 text-xs text-[#6E655E]">
              {formatPrettyDate(nextAnniv.targetDate)}
            </p>
          </div>
        </div>

        {/* Days Until We Meet Again Countdown */}
        <div className="card-soft rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <Plane className="w-4.5 h-4.5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            {editingField !== 'meet' && (
              <button
                type="button"
                onClick={() => openEditor('meet', nextMeetDate)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[#6E655E] hover:text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E655E]">
              Days until we meet again
            </p>

            {meetInfo.isToday ? (
              <p className="mt-1.5 font-serif text-2xl font-semibold text-[#B85D43]">
                It&apos;s reunion day! 🫂
              </p>
            ) : meetInfo.isPast ? (
              <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                <span className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1B18] tabular-nums">
                  {meetInfo.daysLeft}
                </span>
                <span className="text-sm text-[#6E655E]">
                  {meetInfo.daysLeft === 1 ? 'day' : 'days'} since last meetup
                </span>
              </div>
            ) : (
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1B18] tabular-nums">
                  {meetInfo.daysLeft}
                </span>
                <span className="text-sm text-[#6E655E]">
                  {meetInfo.daysLeft === 1 ? 'day left' : 'days left'}
                </span>
              </div>
            )}

            {editingField === 'meet' ? (
              <form
                onSubmit={saveEditor}
                className="mt-2.5 flex items-center gap-1.5 bg-[#F6F1EA] p-1.5 rounded-full border border-[#EDE6DC]"
              >
                <label htmlFor="meet-date-input" className="sr-only">
                  Next meetup date
                </label>
                <input
                  id="meet-date-input"
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="flex-1 min-w-0 text-xs font-medium text-[#1F1B18] px-2.5 py-1 rounded-full bg-white border border-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/30"
                  required
                />
                <button
                  type="submit"
                  aria-label="Save next meetup date"
                  className="p-1.5 rounded-full bg-[#B85D43] text-white hover:bg-[#9E4D36] transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="Cancel editing next meetup date"
                  className="p-1.5 rounded-full text-[#6E655E] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <p className="mt-1.5 text-xs text-[#6E655E]">
                {meetInfo.isPast
                  ? `Was ${formatPrettyDate(meetInfo.targetDate)} — plan the next one?`
                  : formatPrettyDate(meetInfo.targetDate)}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
