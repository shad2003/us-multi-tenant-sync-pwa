import { Heart } from 'lucide-react'

export function DailyReminder({
  myName = 'You',
  partnerName = 'Your Partner',
  isPaired = true,
}) {
  return (
    <section
      aria-label="Daily reminder"
      className="animate-fade-up"
      style={{ animationDelay: '220ms' }}
    >
      <div className="card-quote rounded-3xl p-8 sm:p-10 text-center">
        <span
          aria-hidden="true"
          className="font-serif text-5xl leading-none text-[#C9A896] select-none block -mb-2"
        >
          &ldquo;
        </span>

        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B85D43] mb-3">
          Daily Reminder
        </p>

        <blockquote className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#1F1B18] max-w-xl mx-auto">
          No matter how far apart we are, you&apos;re always my favourite person.
        </blockquote>

        <div className="mt-6 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-[#D9CBBF]" />
          <Heart className="w-3.5 h-3.5 text-[#B85D43] fill-[#B85D43]" />
          <span className="h-px w-10 bg-[#D9CBBF]" />
        </div>

        <p className="mt-3 text-xs font-medium text-[#6E655E]">
          {isPaired ? `${myName} & ${partnerName} · ` : ''}Always &amp; forever
        </p>
      </div>
    </section>
  )
}
