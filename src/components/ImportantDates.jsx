import { useMemo, useState } from 'react'
import {
  Cake,
  CalendarHeart,
  Sparkles,
  Plus,
  ChevronDown,
  Trash2,
  X,
  Check,
  Repeat,
} from 'lucide-react'
import { DATE_CATEGORIES } from '../lib/storage'
import { formatShortDate, getCountdownInfo, getTodayInputString } from '../lib/dates'

const CATEGORY_META = {
  Birthday: {
    icon: Cake,
    iconWrap: 'bg-[#F6F1EA] text-[#B85D43] border-[#EDE6DC]',
  },
  Anniversary: {
    icon: CalendarHeart,
    iconWrap: 'bg-[#F8EFEA] text-[#B85D43] border-[#E7CFC3]',
  },
  Milestone: {
    icon: Sparkles,
    iconWrap: 'bg-[#F6F1EA] text-[#6E655E] border-[#EDE6DC]',
  },
}

export function ImportantDates({ dates, onAddDate, onDeleteDate }) {
  const [expanded, setExpanded] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(getTodayInputString())
  const [category, setCategory] = useState('Milestone')
  const [recurring, setRecurring] = useState(true)

  const sortedDates = useMemo(() => {
    return dates
      .map((item) => ({
        ...item,
        countdown: getCountdownInfo(item.date, item.recurring),
      }))
      .sort((a, b) => {
        const aFuture = a.countdown.daysDiff >= 0
        const bFuture = b.countdown.daysDiff >= 0
        if (aFuture && !bFuture) return -1
        if (!aFuture && bFuture) return 1
        if (aFuture && bFuture) return a.countdown.daysDiff - b.countdown.daysDiff
        return b.countdown.daysDiff - a.countdown.daysDiff
      })
  }, [dates])

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !date) return

    onAddDate({
      id: `date-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      date,
      category,
      recurring,
    })

    setTitle('')
    setDate(getTodayInputString())
    setCategory('Milestone')
    setRecurring(true)
    setShowForm(false)
    setExpanded(true)
  }

  return (
    <section
      aria-labelledby="important-dates-heading"
      className="animate-fade-up"
      style={{ animationDelay: '190ms' }}
    >
      <div className="card-soft rounded-3xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 sm:py-5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-4.5 h-4.5 text-[#B85D43]" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <h2
                id="important-dates-heading"
                className="font-serif text-xl font-semibold text-[#1F1B18] flex items-center gap-2"
              >
                <span>Important Dates</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6E655E] transition-transform duration-200 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                />
              </h2>
              <p className="text-xs text-[#6E655E] truncate">
                Birthdays, anniversaries &amp; our favourite milestones
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setExpanded(true)
              setShowForm((prev) => !prev)
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] hover:border-[#D9C9B8] transition-colors cursor-pointer"
          >
            {showForm ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-[#B85D43]" />
                <span>Add Date</span>
              </>
            )}
          </button>
        </div>

        {expanded && (
          <div className="px-5 sm:px-6 pb-5 sm:pb-6 space-y-4">
            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-4 space-y-3.5 animate-fade-up"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="imp-date-title"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E655E] mb-1"
                    >
                      Title
                    </label>
                    <input
                      id="imp-date-title"
                      type="text"
                      maxLength={48}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., First Trip Together"
                      className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="imp-date-value"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E655E] mb-1"
                    >
                      Date
                    </label>
                    <input
                      id="imp-date-value"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {DATE_CATEGORIES.map((cat) => {
                      const active = category === cat
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat)
                            if (cat === 'Birthday' || cat === 'Anniversary') {
                              setRecurring(true)
                            }
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#B85D43] text-white border-transparent'
                              : 'bg-white text-[#6E655E] border-[#EDE6DC] hover:text-[#1F1B18]'
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    })}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#6E655E] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={recurring}
                      onChange={(e) => setRecurring(e.target.checked)}
                      className="rounded border-[#D9C9B8] accent-[#B85D43]"
                    />
                    <Repeat className="w-3.5 h-3.5 text-[#8C8178]" />
                    <span>Repeats yearly</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#6E655E] hover:bg-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Date</span>
                  </button>
                </div>
              </form>
            )}

            {sortedDates.length > 0 ? (
              <ul className="divide-y divide-[#EDE6DC]">
                {sortedDates.map((item) => {
                  const meta = CATEGORY_META[item.category] || CATEGORY_META.Milestone
                  const Icon = meta.icon
                  const { countdown } = item

                  return (
                    <li
                      key={item.id}
                      className="py-3.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.iconWrap}`}
                        >
                          <Icon className="w-4.5 h-4.5" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1F1B18] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#6E655E] flex items-center gap-1.5 flex-wrap">
                            <span>
                              {formatShortDate(countdown.targetDate, !item.recurring)}
                            </span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{item.category}</span>
                            {item.recurring && (
                              <span
                                title="Repeats every year"
                                className="inline-flex items-center text-[#9E958C]"
                              >
                                <Repeat className="w-3 h-3" />
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap tabular-nums border ${
                            countdown.isToday
                              ? 'bg-[#2E9E6E] text-white border-transparent'
                              : countdown.isPast
                                ? 'bg-[#F6F1EA] text-[#6E655E] border-[#EDE6DC]'
                                : 'bg-[#F6F1EA] text-[#B85D43] border-[#EDE6DC]'
                          }`}
                        >
                          {countdown.isToday ? 'Today!' : countdown.label}
                        </span>

                        <button
                          type="button"
                          onClick={() => onDeleteDate(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 rounded-full text-[#B0A69D] hover:text-[#B85D43] hover:bg-[#F6F1EA] transition-colors cursor-pointer sm:opacity-60 sm:group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-[#6E655E] text-center py-4">
                No important dates saved yet. Tap &ldquo;Add Date&rdquo; to add one.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
