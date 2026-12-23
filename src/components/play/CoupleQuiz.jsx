import { useState } from 'react'
import {
  HelpCircle,
  Plus,
  Check,
  X,
  RotateCcw,
  Trash2,
} from 'lucide-react'

export function CoupleQuiz({
  myUid,
  myName = 'You',
  partnerUid,
  partnerName = 'Your Partner',
  isPaired = true,
  isProfileLocked = false,
  quiz,
  onAnswerQuestion,
  onAddQuestion,
  onDeleteQuestion,
  onResetScores,
}) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [about, setAbout] = useState(partnerName)
  const [prompt, setPrompt] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctIndex, setCorrectIndex] = useState(0)

  const scoreboard = [
    { uid: myUid, name: myName, isCurrent: true },
    { uid: partnerUid || 'partner', name: partnerName, isCurrent: false },
  ]

  function handleOptionChange(idx, value) {
    setOptions((prev) => prev.map((o, i) => (i === idx ? value : o)))
  }

  function handleAddSubmit(e) {
    e.preventDefault()
    const trimmedOpts = options.map((o) => o.trim())
    if (!prompt.trim() || trimmedOpts.some((o) => !o)) return

    onAddQuestion({
      id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      about: about || partnerName,
      prompt: prompt.trim(),
      options: trimmedOpts,
      correctIndex,
    })

    setPrompt('')
    setOptions(['', '', '', ''])
    setCorrectIndex(0)
    setShowAddForm(false)
  }

  return (
    <section
      aria-labelledby="quiz-heading"
      className="animate-fade-up card-soft rounded-3xl p-6 sm:p-8 space-y-6"
      style={{ animationDelay: '70ms' }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5 text-[#B85D43]" strokeWidth={1.8} />
          </div>
          <div>
            <h2
              id="quiz-heading"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
            >
              Who Knows Whom Better?
            </h2>
            <p className="text-xs text-[#6E655E]">
              Playing as <span className="font-medium text-[#1F1B18]">{myName}</span>
              {!isProfileLocked && ' · Switch profiles in Home to play both sides'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onResetScores}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-[#EDE6DC] text-xs font-medium text-[#6E655E] hover:text-[#1F1B18] hover:bg-[#F6F1EA] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAbout(partnerName)
              setShowAddForm((prev) => !prev)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            {showAddForm ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Scoreboard */}
      <div className="grid grid-cols-2 gap-3">
        {scoreboard.map((player) => {
          const score =
            quiz.scores?.[player.uid] ??
            quiz.scores?.[player.name] ??
            0
          return (
            <div
              key={player.uid}
              className={`rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-2 ${
                player.isCurrent
                  ? 'bg-[#F6F1EA] border-[#D9C9B8]'
                  : 'bg-[#FBF8F3] border-[#EDE6DC]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E655E] truncate">
                  {player.isCurrent ? myName : isPaired ? partnerName : 'Partner'}
                </p>
                <p className="text-[11px] text-[#8C8178]">
                  {player.isCurrent
                    ? 'Currently playing'
                    : isPaired
                      ? 'Partner score'
                      : 'Waiting to join'}
                </p>
              </div>
              <span className="font-serif text-3xl font-semibold text-[#1F1B18] tabular-nums">
                {score}
              </span>
            </div>
          )
        })}
      </div>

      {/* Add Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] p-5 space-y-4 animate-fade-up"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-serif text-lg font-semibold text-[#1F1B18]">
              Add a New Quiz Question
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#6E655E]">
              <span>About:</span>
              <div className="inline-grid grid-cols-2 p-0.5 rounded-full bg-white border border-[#EDE6DC]">
                {[myName, partnerName].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAbout(label)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      about === label
                        ? 'bg-[#B85D43] text-white'
                        : 'text-[#6E655E] hover:text-[#1F1B18]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="quiz-prompt"
              className="block text-xs font-medium text-[#6E655E] mb-1"
            >
              Question
            </label>
            <input
              id="quiz-prompt"
              type="text"
              maxLength={120}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`e.g., What's ${about}'s favourite dessert?`}
              className="w-full rounded-xl bg-white border border-[#EDE6DC] px-3.5 py-2 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25"
              required
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#6E655E]">
              Options (select the circle beside the correct answer)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((opt, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl bg-white border border-[#EDE6DC] px-2.5 py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      correctIndex === idx
                        ? 'bg-[#2E9E6E] border-[#2E9E6E] text-white'
                        : 'border-[#D2C7B9] hover:border-[#B85D43]'
                    }`}
                  >
                    {correctIndex === idx && <Check className="w-3 h-3" strokeWidth={2.5} />}
                  </button>
                  <input
                    type="text"
                    maxLength={48}
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 min-w-0 text-sm text-[#1F1B18] placeholder:text-[#9E958C] bg-transparent focus:outline-none"
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-full text-xs font-medium text-[#6E655E] hover:bg-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#B85D43] hover:bg-[#9E4D36] text-white text-xs font-medium cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Question</span>
            </button>
          </div>
        </form>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {quiz.questions.map((q) => {
          const playerPick = quiz.answeredBy?.[q.id]?.[myUid]
          const hasAnswered = typeof playerPick === 'number'
          const isCorrect = hasAnswered && playerPick === q.correctIndex

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-[#EDE6DC] bg-[#FBF8F3] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-white border border-[#EDE6DC] text-[#6E655E]">
                    About {q.about}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-[#1F1B18]">
                    {q.prompt}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteQuestion(q.id)}
                  aria-label="Delete quiz question"
                  className="p-1.5 rounded-full text-[#B0A69D] hover:text-[#B85D43] hover:bg-white shrink-0 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((option, idx) => {
                  let style =
                    'bg-white border-[#EDE6DC] text-[#1F1B18] hover:border-[#B85D43]/50 hover:bg-[#F6F1EA]'
                  if (hasAnswered) {
                    if (idx === q.correctIndex) {
                      style = 'bg-[#EEF5F1] border-[#9EC5B2] text-[#224A38]'
                    } else if (idx === playerPick) {
                      style = 'bg-[#F8EFEA] border-[#D49A86] text-[#7A3826]'
                    } else {
                      style = 'bg-white/70 border-[#EDE6DC] text-[#9E958C]'
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => onAnswerQuestion(q.id, myUid, idx)}
                      className={`text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-2 ${style} ${
                        hasAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {hasAnswered && idx === q.correctIndex && (
                        <Check className="w-4 h-4 text-[#2E9E6E] shrink-0" strokeWidth={2.5} />
                      )}
                      {hasAnswered && idx === playerPick && idx !== q.correctIndex && (
                        <X className="w-4 h-4 text-[#B85D43] shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>

              {hasAnswered && (
                <p
                  className={`mt-3 text-xs font-medium ${
                    isCorrect ? 'text-[#2E9E6E]' : 'text-[#9E4D36]'
                  }`}
                >
                  {isCorrect
                    ? `Spot on, ${myName}! +1 point.`
                    : `Not quite — the right answer is "${q.options[q.correctIndex]}".`}
                </p>
              )}
            </div>
          )
        })}

        {quiz.questions.length === 0 && (
          <p className="text-sm text-[#6E655E] text-center py-6">
            No quiz questions yet. Tap &ldquo;Add Question&rdquo; to create your first one!
          </p>
        )}
      </div>
    </section>
  )
}
