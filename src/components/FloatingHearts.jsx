export function FloatingHearts({ bursts }) {
  if (!bursts.length) return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-50"
    >
      {bursts.map((heart) => (
        <span
          key={heart.id}
          className="absolute bottom-24 select-none animate-float-heart"
          style={{
            left: `${heart.left}%`,
            fontSize: `${heart.size}px`,
            animationDelay: `${heart.delay}s`,
            '--duration': `${heart.duration}s`,
            '--drift-x': `${heart.driftX}px`,
            '--end-scale': heart.scale,
            '--spin': `${heart.spin}deg`,
          }}
        >
          {heart.symbol}
        </span>
      ))}
    </div>
  )
}
