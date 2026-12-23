import {
  Home,
  Images,
  MailOpen,
  Sparkles,
  Gamepad2,
  Heart,
  LogOut,
} from 'lucide-react'
import { Avatar } from './Avatar'

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'memories', label: 'Memories', icon: Images },
  { id: 'letters', label: 'Letters', icon: MailOpen },
  { id: 'love-jar', label: 'Love Jar', icon: Sparkles },
  { id: 'play', label: 'Play', icon: Gamepad2 },
]

export function DesktopSidebar({
  activeTab,
  onSelectTab,
  myName,
  partnerName,
  myAvatarUrl,
  isPaired,
  onOpenProfile,
  onSignOut,
}) {
  const subtitle = isPaired
    ? `${myName} & ${partnerName}`
    : `${myName} · Waiting for partner`

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 h-dvh sticky top-0 px-5 py-8 border-r border-[#EDE6DC] bg-white"
    >
      {/* Brand */}
      <div className="px-3 mb-9">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#B85D43] flex items-center justify-center shrink-0">
            <Heart className="w-4.5 h-4.5 text-white fill-white" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-2xl font-semibold leading-none tracking-tight text-[#1F1B18]">
              Us.
            </p>
            <p className="text-[11px] font-medium tracking-wide text-[#6E655E] mt-1 truncate">
              {subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#B85D43] text-white'
                  : 'text-[#6E655E] hover:bg-[#F6F1EA] hover:text-[#1F1B18]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] ${
                  isActive ? 'text-white' : 'text-[#8C8178]'
                }`}
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>

      {/* Active profile footer */}
      <div className="mt-6 pt-5 border-t border-[#EDE6DC] px-1">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F6F1EA] border border-[#EDE6DC]">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile settings"
            title="Edit profile"
            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
          >
            <Avatar
              name={myName}
              url={myAvatarUrl}
              sizeClass="w-9 h-9 text-sm"
              isActive={false}
              showOnlineDot
              dotRingClass="ring-[#F6F1EA]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[#6E655E] leading-tight">Viewing as</p>
              <p className="text-sm font-semibold text-[#1F1B18] group-hover:text-[#B85D43] transition-colors truncate">
                {myName}
              </p>
            </div>
          </button>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Lock / Sign out"
              aria-label="Lock or sign out"
              className="p-2 rounded-xl text-[#8C8178] hover:text-[#B85D43] hover:bg-white transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="mt-4 text-[11px] text-[#8C8178] text-center italic font-serif">
          Just two of us, always.
        </p>
      </div>
    </aside>
  )
}

export function MobileBottomNav({ activeTab, onSelectTab }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EDE6DC] pb-safe"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto px-2 pt-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D43]/40"
            >
              <div
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors duration-200 ${
                  isActive ? 'bg-[#B85D43] text-white' : 'text-[#6E655E]'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={isActive ? 2.1 : 1.75}
                />
              </div>
              <span
                className={`text-[11px] leading-none tracking-tight transition-colors ${
                  isActive
                    ? 'font-semibold text-[#1F1B18]'
                    : 'font-medium text-[#6E655E]'
                }`}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
