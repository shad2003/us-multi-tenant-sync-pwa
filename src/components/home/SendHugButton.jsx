import { useState } from 'react'
import { Heart } from 'lucide-react'
import { formatRelativeTime } from '../../lib/dates'

export function SendHugButton({
  myUid,
  partnerName = 'Your Partner',
  isPaired = true,
  hugStats,
  onSendHug,
}) {
  const [pressed, setPressed] = useState(false)
  const count = hugStats?.hugCount ?? hugStats?.count ?? 0
  const lastHugBy = hugStats?.lastHugBy ?? null
  const lastHugByName = hugStats?.lastHugByName ?? partnerName
  const lastHugAt = hugStats?.lastHugAt ?? hugStats?.lastSentAt ?? null
  const lastHugTime = formatRelativeTime(lastHugAt)

  function handleClick() {
    if (!isPaired) return
    setPressed(true)
    onSendHug()
    window.setTimeout(() => setPressed(false), 260)
  }

  return (
    <section
      aria-labelledby="send-hug-heading"
      className="animate-fade-up"
      style={{ animationDelay: '150ms' }}
    >
      <div className="card-soft rounded-3xl p-7 sm:p-8 text-center">
        <div className="flex flex-col items-center">
          <h2
            id="send-hug-heading"
            className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1B18]"
          >
            {isPaired ? `Missing ${partnerName}?` : 'Waiting for your partner'}
          </h2>
          <p className="mt-1.5 text-sm text-[#6E655E] max-w-sm">
            {isPaired
              ? 'Tap below to wrap them in a little warmth across the miles.'
              : 'Once your partner joins with your invite code, you can send hugs anytime.'}
          </p>

          <button
            type="button"
            onClick={handleClick}
            disabled={!isPaired}
            className={`mt-6 group inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 rounded-full bg-[#B85D43] text-white font-medium text-base sm:text-[17px] tracking-wide select-none transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#B85D43]/30 ${
              !isPaired
                ? 'opacity-50 cursor-not-allowed'
                : `hover:bg-[#9E4D36] cursor-pointer animate-hug-glow ${
                    pressed ? 'scale-95' : 'hover:scale-[1.02] active:scale-95'
                  }`
            }`}
          >
            <Heart
              className={`w-5 h-5 fill-white text-white transition-transform duration-300 ${
                !isPaired
                  ? ''
                  : pressed
                    ? 'scale-125'
                    : 'group-hover:scale-110 animate-heartbeat'
              }`}
            />
            <span>Send a Hug</span>
            <span aria-hidden="true" className="text-lg leading-none">
              🫂
            </span>
          </button>

          <p className="mt-5 text-xs text-[#6E655E]">
            {!isPaired ? (
              'Invite your partner to unlock hugs.'
            ) : count === 0 ? (
              `Send ${partnerName} your very first warm hug today.`
            ) : (
              <>
                <span className="font-semibold text-[#B85D43] tabular-nums">
                  {count}
                </span>{' '}
                {count === 1 ? 'hug' : 'hugs'} sent
                {lastHugBy && lastHugTime && (
                  <>
                    {' '}
                    &middot;{' '}
                    {lastHugBy === myUid ? (
                      <>
                        Last hug sent by{' '}
                        <span className="font-medium text-[#1F1B18]">you</span>{' '}
                        {lastHugTime}
                      </>
                    ) : (
                      <>
                        Last hug from{' '}
                        <span className="font-medium text-[#1F1B18]">
                          {lastHugByName}
                        </span>{' '}
                        {lastHugTime}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
