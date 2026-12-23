import { useState } from 'react'
import { MessageSquareHeart, Check, UserPlus } from 'lucide-react'
import { MOODS, EMPTY_MOOD } from '../../lib/storage'
import { formatRelativeTime } from '../../lib/dates'
import { Avatar } from '../Avatar'

const NOTE_REACTIONS = ['❤️', '🥺', '🤗', '😘', '😂']

function PartnerMoodCard({
  uid,
  name,
  otherName,
  avatarUrl,
  isActiveUser,
  isProfileLocked,
  entry,
  onSelectMood,
  onChangeNote,
  onReactToNote,
}) {
  const [savedNotice, setSavedNotice] = useState(false)
  const safeEntry = entry || EMPTY_MOOD
  const currentMood = MOODS.find((m) => m.id === safeEntry.mood) || MOODS[0]
  const relativeTime = formatRelativeTime(safeEntry.updatedAt)
  const readOnly = isProfileLocked && !isActiveUser
  const reaction = safeEntry.reaction || null

  function handleNoteBlur() {
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 1600)
  }

  return (
    <div
      className={`card-soft rounded-3xl p-5 sm:p-6 transition-all duration-200 ${
        isActiveUser ? 'ring-1 ring-[#B85D43]/40 border-[#D9B7AB]' : ''
      }`}
    >
      {/* Card header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            name={name}
            url={avatarUrl}
            sizeClass="w-10 h-10 text-base"
            isActive={isActiveUser}
            ringOffsetClass="ring-offset-white"
            showOnlineDot
            dotRingClass="ring-white"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-lg font-semibold text-[#1F1B18] truncate">
                {name}
              </h3>
              {isActiveUser && (
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F6F1EA] text-[#B85D43] border border-[#EDE6DC]">
                  You
                </span>
              )}
            </div>
            <p className="text-xs text-[#6E655E] truncate">
              {relativeTime ? `Updated ${relativeTime}` : 'Share how your heart feels'}
            </p>
          </div>
        </div>

        {/* Selected mood badge */}
        <span
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${currentMood.badgeClass}`}
        >
          <span>{currentMood.emoji}</span>
          <span className="hidden sm:inline">{currentMood.label}</span>
        </span>
      </div>

      {/* Mood options */}
      <div
        role="radiogroup"
        aria-label={`${name}'s mood`}
        className="mt-4 flex flex-wrap gap-2"
      >
        {MOODS.map((mood) => {
          const selected = safeEntry.mood === mood.id
          return (
            <button
              key={mood.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={readOnly}
              onClick={() => onSelectMood(uid, mood.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-medium border transition-all duration-150 ${
                readOnly ? 'cursor-default opacity-85' : 'cursor-pointer active:scale-95'
              } ${
                selected
                  ? mood.activeClass
                  : 'bg-[#F6F1EA] border-[#EDE6DC] text-[#6E655E] ' +
                    (readOnly ? '' : 'hover:border-[#D9C9B8] hover:text-[#1F1B18]')
              }`}
            >
              <span className="text-sm leading-none">{mood.emoji}</span>
              <span>{mood.label}</span>
            </button>
          )
        })}
      </div>

      {/* Supportive note input */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor={`note-${uid}`}
            className="text-xs font-medium text-[#6E655E] flex items-center gap-1.5"
          >
            <MessageSquareHeart className="w-3.5 h-3.5 text-[#B85D43]" />
            <span>
              {isActiveUser ? `Little note for ${otherName}` : 'Little note for you'}
            </span>
          </label>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E9E6E]">
              <Check className="w-3 h-3" />
              Saved
            </span>
          )}
        </div>
        {readOnly ? (
          <>
            <div className="rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-3 text-sm text-[#1F1B18] min-h-[68px] flex items-center">
              {safeEntry.note?.trim() ? (
                <p className="leading-relaxed">&ldquo;{safeEntry.note}&rdquo;</p>
              ) : (
                <p className="text-[#9E958C] italic">No note left yet today.</p>
              )}
            </div>

            {safeEntry.note?.trim() && (
              <div
                role="group"
                aria-label={`React to ${name}'s note`}
                className="mt-2.5 flex items-center gap-1.5 flex-wrap"
              >
                {NOTE_REACTIONS.map((emoji) => {
                  const isSelected = reaction?.emoji === emoji
                  return (
                    <button
                      key={emoji}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`React with ${emoji}`}
                      onClick={() => onReactToNote(uid, name, emoji)}
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm border transition-all duration-150 cursor-pointer active:scale-90 ${
                        isSelected
                          ? 'bg-[#F8EFEA] border-[#B85D43]/70 ring-1 ring-[#B85D43]/25 scale-105'
                          : 'bg-[#F6F1EA] border-[#EDE6DC] hover:bg-white hover:border-[#D9C9B8]'
                      }`}
                    >
                      <span className="leading-none">{emoji}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <textarea
              id={`note-${uid}`}
              rows={2}
              maxLength={180}
              value={safeEntry.note || ''}
              onChange={(e) => onChangeNote(uid, e.target.value)}
              onBlur={handleNoteBlur}
              placeholder={`Write something warm for ${otherName}...`}
              className="w-full resize-none rounded-2xl bg-[#FBF8F3] border border-[#EDE6DC] px-3.5 py-2.5 text-sm text-[#1F1B18] placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#B85D43]/25 focus:border-[#B85D43]/50 transition-all"
            />
            <div className="mt-1.5 flex items-center justify-between gap-2 min-h-[24px]">
              {safeEntry.note?.trim() && reaction?.emoji ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F8EFEA] border border-[#E7CFC3] text-[11px] font-medium text-[#6E3422]">
                  <span className="leading-none animate-heartbeat">
                    {reaction.emoji}
                  </span>
                  <span>Reacted by {reaction.byName || otherName}</span>
                </span>
              ) : (
                <span />
              )}
              <span className="text-[11px] text-[#9E958C] tabular-nums shrink-0">
                {(safeEntry.note || '').length}/180
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function MoodSection({
  myUid,
  myName = 'You',
  myAvatarUrl = '',
  partnerUid,
  partnerName = 'Your Partner',
  partnerAvatarUrl = '',
  isPaired = true,
  isProfileLocked = false,
  moods,
  onSelectMood,
  onChangeNote,
  onReactToNote,
}) {
  return (
    <section
      aria-labelledby="mood-heading"
      className="animate-fade-up space-y-4"
      style={{ animationDelay: '100ms' }}
    >
      <div className="flex items-center justify-between px-0.5">
        <h2
          id="mood-heading"
          className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
        >
          How Are You Feeling Today?
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PartnerMoodCard
          uid={myUid}
          name={myName}
          otherName={partnerName}
          avatarUrl={myAvatarUrl}
          isActiveUser
          isProfileLocked={isProfileLocked}
          entry={moods?.[myUid]}
          onSelectMood={onSelectMood}
          onChangeNote={onChangeNote}
          onReactToNote={onReactToNote}
        />

        {isPaired && partnerUid ? (
          <PartnerMoodCard
            uid={partnerUid}
            name={partnerName}
            otherName={myName}
            avatarUrl={partnerAvatarUrl}
            isActiveUser={false}
            isProfileLocked={isProfileLocked}
            entry={moods?.[partnerUid]}
            onSelectMood={onSelectMood}
            onChangeNote={onChangeNote}
            onReactToNote={onReactToNote}
          />
        ) : (
          <div className="card-soft rounded-3xl p-5 sm:p-6 border border-dashed border-[#D9CBBF] bg-[#FBF8F3]/60 flex flex-col items-center justify-center text-center min-h-[210px] gap-2.5">
            <div className="w-11 h-11 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-[#B85D43]" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1F1B18]">
              Waiting for your partner
            </h3>
            <p className="text-xs text-[#6E655E] max-w-xs leading-relaxed">
              Share your invite code above so their mood, notes, and reactions appear right here in real time.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
