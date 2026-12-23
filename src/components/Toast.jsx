import { Heart, X } from 'lucide-react'

export function Toast({ message, onClose }) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 bottom-24 md:bottom-8 z-50 w-[calc(100%-2rem)] max-w-sm animate-toast-in"
    >
      <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#1F1B18] text-[#FBF8F3] shadow-[0_14px_32px_-10px_rgba(31,27,24,0.38)] border border-[#3A322D]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B85D43]/25">
          <Heart className="w-4 h-4 text-[#DF947B] fill-[#DF947B]" />
        </span>
        <p className="text-sm font-medium leading-snug flex-1">{message}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="p-1 rounded-full text-[#B8AFA6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
