import { useMemo, useState } from 'react'
import { Check, Plus, Trash2, Compass } from 'lucide-react'
import { BUCKET_CATEGORIES } from '../../lib/storage'

const ITEM_CATEGORIES = BUCKET_CATEGORIES.filter((c) => c !== 'All')

export function BucketList({ items, onAddItem, onToggleItem, onDeleteItem }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('Travel')

  const completedCount = items.filter((i) => i.done).length
  const progressPct = items.length ? Math.round((completedCount / items.length) * 100) : 0

  const filteredItems = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? items
        : items.filter((i) => i.category === selectedCategory)
    return [...base].sort((a, b) => Number(a.done) - Number(b.done))
  }, [items, selectedCategory])

  function handleSubmit(e) {
    e.preventDefault()
    if (!newTitle.trim()) return
    onAddItem({
      id: `bl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: newTitle.trim(),
      category: newCategory,
      done: false,
    })
    setNewTitle('')
  }

  return (
    <section
      aria-labelledby="bucket-list-heading"
      className="animate-fade-up card-soft rounded-3xl p-6 sm:p-8 space-y-5"
      style={{ animationDelay: '130ms' }}
    >
      {/* Header & progress */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-[#B85D43]" strokeWidth={1.8} />
          </div>
          <div>
            <h2
              id="bucket-list-heading"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
            >
              Our Bucket List
            </h2>
            <p className="text-xs text-[#6E655E]">
              Every dream, meal, movie &amp; trip waiting for us
            </p>
          </div>
        </div>

        <span className="self-start sm:self-center px-3 py-1 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs font-medium text-[#1F1B18] tabular-nums">
          {completedCount} of {items.length} done
        </span>
      </div>

      {/* Minimal terracotta progress bar */}
      <div className="h-1.5 w-full rounded-full bg-[#F6F1EA] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#B85D43] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter bucket list"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap"
      >
        {BUCKET_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat
          const count =
            cat === 'All'
              ? items.length
              : items.filter((i) => i.category === cat).length
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedCategory(cat)
                if (cat !== 'All') setNewCategory(cat)
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#B85D43] text-white border-transparent'
                  : 'bg-white text-[#6E655E] border-[#EDE6DC] hover:bg-[#F6F1EA] hover:text-[#1F1B18]'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F6F1EA] text-[#6E655E]'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-3 flex flex-col sm:flex-row gap-2.5"
      >
        <label htmlFor="bucket-item-input" className="sr-only">
          Add bucket list item
        </label>
        <input
          id="bucket-item-input"
          type="text"
          maxLength={90}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a dream date, dish, movie, or trip..."
          className="flex-1 min-w-0 rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
        />
        <div className="flex items-center gap-2">
          <label htmlFor="bucket-category-select" className="sr-only">
            Category
          </label>
          <select
            id="bucket-category-select"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-xl bg-white border border-[#EDE6DC] px-3 py-2 text-xs font-medium text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25 cursor-pointer"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Checklist */}
      {filteredItems.length > 0 ? (
        <ul className="divide-y divide-[#EDE6DC]">
          {filteredItems.map((item) => (
            <li
              key={item.id}
              className="py-3 flex items-center justify-between gap-3 group"
            >
              <button
                type="button"
                onClick={() => onToggleItem(item.id)}
                className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    item.done
                      ? 'bg-[#2E9E6E] border-[#2E9E6E] text-white'
                      : 'bg-white border-[#D2C7B9] group-hover:border-[#B85D43]'
                  }`}
                >
                  {item.done && <Check className="w-3 h-3" strokeWidth={2.75} />}
                </span>
                <span
                  className={`text-sm transition-colors truncate ${
                    item.done
                      ? 'line-through text-[#9E958C]'
                      : 'text-[#1F1B18] font-medium'
                  }`}
                >
                  {item.title}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-[11px] font-medium text-[#6E655E]">
                  {item.category}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="p-1.5 rounded-full text-[#B0A69D] hover:text-[#B85D43] hover:bg-[#F6F1EA] transition-colors cursor-pointer sm:opacity-60 sm:group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#6E655E] text-center py-6">
          Nothing in {selectedCategory} yet — add the first idea above.
        </p>
      )}
    </section>
  )
}
