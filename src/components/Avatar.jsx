import { useEffect, useState } from 'react'

export function Avatar({
  name,
  url,
  sizeClass = 'w-9 h-9 text-sm',
  isActive = false,
  ringOffsetClass = 'ring-offset-[#FBF8F3]',
  showOnlineDot = false,
  dotRingClass = 'ring-white',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [url])

  const hasValidPhoto = Boolean(url && !imgFailed)
  const initial = name?.[0]?.toUpperCase() || '?'

  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      <span
        className={`${sizeClass} rounded-full overflow-hidden flex items-center justify-center font-serif font-semibold select-none border transition-all ${
          hasValidPhoto
            ? 'bg-[#F6F1EA] border-[#EDE6DC]'
            : isActive
              ? 'bg-[#F6F1EA] border-[#B85D43]/40 text-[#1F1B18]'
              : 'bg-[#F6F1EA] border-[#EDE6DC] text-[#6E655E]'
        } ${
          isActive
            ? `ring-2 ring-[#B85D43] ring-offset-2 ${ringOffsetClass}`
            : ''
        }`}
      >
        {hasValidPhoto ? (
          <img
            src={url}
            alt={name}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initial}</span>
        )}
      </span>

      {showOnlineDot && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#2E9E6E] ring-2 ${dotRingClass}`}
        />
      )}
    </span>
  )
}
