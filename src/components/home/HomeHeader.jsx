import { Heart } from 'lucide-react'
import { DEMO_PARTNERS } from '../../lib/storage'
import { Avatar } from '../Avatar'

export function HomeHeader({
  myUid,
  myName = 'You',
  myAvatarUrl = '',
  partnerName = 'Your Partner',
  partnerAvatarUrl = '',
  isPaired = true,
  isProfileLocked = false,
  onSwitchUser,
  onOpenProfile,
}) {
  const activeIndex = DEMO_PARTNERS.findIndex((p) => p.uid === myUid)

  return (
    <header className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1B18] flex items-center gap-2.5 flex-wrap">
          <span>Us.</span>
          <Heart
            aria-label="love"
            className="w-5 h-5 sm:w-6 sm:h-6 text-[#B85D43] fill-[#B85D43] animate-heartbeat shrink-0"
          />
          <span className="italic font-normal text-[#6E655E] text-xl sm:text-2xl">
            Just you and me.
          </span>
        </h1>
        {!isProfileLocked && (
          <p className="mt-1.5 text-sm text-[#6E655E] flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                isPaired ? 'bg-[#2E9E6E]' : 'bg-[#C99B63]'
              }`}
            />
            <span>
              Signed in as <span className="font-medium text-[#1F1B18]">{myName}</span>
              {' '}&middot;{' '}
              {isPaired
                ? `Checking in with ${partnerName}`
                : 'Waiting for your partner to join'}
            </span>
          </p>
        )}
      </div>

      {/* Right side: static auth badge + two circular avatars (or dev switcher + avatars) */}
      <div className="flex items-center gap-3 self-start sm:self-center flex-wrap sm:flex-nowrap">
        {isProfileLocked ? (
          <div
            aria-label="Authenticated profile"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F6F1EA] border border-[#EDE6DC] text-xs text-[#6E655E] shrink-0"
          >
            <span
              aria-hidden="true"
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                isPaired ? 'bg-[#2E9E6E]' : 'bg-[#C99B63]'
              }`}
            />
            <span className="whitespace-nowrap">
              Signed in as <span className="font-semibold text-[#1F1B18]">{myName}</span>
              <span className="hidden sm:inline">
                {' '}&middot;{' '}
                {isPaired ? (
                  <>
                    Checking in with{' '}
                    <span className="font-medium text-[#1F1B18]">{partnerName}</span>
                  </>
                ) : (
                  'Waiting for partner'
                )}
              </span>
            </span>
          </div>
        ) : (
          <div
            role="group"
            aria-label="Switch active profile"
            className="relative inline-grid grid-cols-2 p-1 rounded-full bg-white border border-[#EDE6DC] shadow-[0_1px_4px_rgba(31,27,24,0.04)] shrink-0 min-w-[204px]"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#B85D43] transition-transform duration-300 ease-out"
              style={{
                transform: `translateX(${activeIndex === 1 ? '100%' : '0%'})`,
              }}
            />
            {DEMO_PARTNERS.map((person) => {
              const isSelected = myUid === person.uid
              return (
                <button
                  key={person.uid}
                  type="button"
                  onClick={() => onSwitchUser?.(person.uid)}
                  aria-pressed={isSelected}
                  className={`relative z-10 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap text-center transition-colors duration-200 cursor-pointer ${
                    isSelected ? 'text-white' : 'text-[#6E655E] hover:text-[#1F1B18]'
                  }`}
                >
                  {person.name}
                </button>
              )
            })}
          </div>
        )}

        {/* Small circular avatars (36px) */}
        <div className="flex items-center gap-2 shrink-0" aria-label="Couple avatars">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={`Open ${myName}'s profile`}
            title={`${myName} (tap to edit profile)`}
            className="rounded-full cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D43]/40"
          >
            <Avatar
              name={myName}
              url={myAvatarUrl}
              sizeClass="w-9 h-9 text-xs"
              isActive
              ringOffsetClass="ring-offset-[#FBF8F3]"
            />
          </button>

          {isPaired ? (
            <span title={partnerName} className="inline-flex rounded-full">
              <Avatar
                name={partnerName}
                url={partnerAvatarUrl}
                sizeClass="w-9 h-9 text-xs"
                isActive={false}
              />
            </span>
          ) : (
            <span
              title="Waiting for partner to join"
              className="w-9 h-9 rounded-full border border-dashed border-[#D9CBBF] bg-[#F6F1EA] flex items-center justify-center text-xs font-medium text-[#9E958C]"
            >
              ?
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
