const MS_PER_DAY = 1000 * 60 * 60 * 24

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function parseLocalDate(yyyyMmDd) {
  if (!yyyyMmDd || typeof yyyyMmDd !== 'string') return null
  const [y, m, d] = yyyyMmDd.split('-').map(Number)
  if (!y || !m || !d) return null
  const date = new Date(y, m - 1, d)
  return Number.isNaN(date.getTime()) ? null : date
}

export function getTodayInputString() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysBetween(startDate, endDate) {
  const utcStart = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  const utcEnd = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
  return Math.round((utcEnd - utcStart) / MS_PER_DAY)
}

export function getDaysTogether(anniversaryStr) {
  const start = parseLocalDate(anniversaryStr)
  if (!start) return 0
  const today = startOfDay(new Date())
  return Math.max(0, daysBetween(start, today))
}

export function getDurationBreakdown(anniversaryStr) {
  const start = parseLocalDate(anniversaryStr)
  if (!start) return { years: 0, months: 0, days: 0 }
  const today = startOfDay(new Date())
  if (start > today) return { years: 0, months: 0, days: 0 }

  let years = today.getFullYear() - start.getFullYear()
  let months = today.getMonth() - start.getMonth()
  let days = today.getDate() - start.getDate()

  if (days < 0) {
    months -= 1
    const prevMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0)
    days += prevMonthEnd.getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  return { years, months, days }
}

function getSafeAnniversaryForYear(year, monthIndex, day) {
  // Handles Feb 29 anniversaries gracefully on non-leap years
  const candidate = new Date(year, monthIndex, day)
  if (candidate.getMonth() !== monthIndex) {
    return new Date(year, monthIndex + 1, 0)
  }
  return candidate
}

export function getNextAnniversaryInfo(anniversaryStr) {
  const start = parseLocalDate(anniversaryStr)
  const today = startOfDay(new Date())
  if (!start) {
    return { daysLeft: 0, targetDate: today, isToday: false, yearNumber: 1 }
  }

  let targetYear = today.getFullYear()
  let nextDate = getSafeAnniversaryForYear(targetYear, start.getMonth(), start.getDate())

  if (nextDate < today) {
    targetYear += 1
    nextDate = getSafeAnniversaryForYear(targetYear, start.getMonth(), start.getDate())
  }

  const daysLeft = daysBetween(today, nextDate)
  const yearNumber = Math.max(1, targetYear - start.getFullYear())

  return {
    daysLeft,
    targetDate: nextDate,
    isToday: daysLeft === 0,
    yearNumber,
  }
}

export function getDaysUntilMeetInfo(meetStr) {
  const target = parseLocalDate(meetStr)
  const today = startOfDay(new Date())
  if (!target) {
    return { daysLeft: 0, targetDate: today, isToday: false, isPast: false }
  }
  const diff = daysBetween(today, target)
  return {
    daysLeft: Math.abs(diff),
    targetDate: target,
    isToday: diff === 0,
    isPast: diff < 0,
  }
}

export function formatPrettyDate(date) {
  if (!date || Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatRelativeTime(isoString) {
  if (!isoString) return ''
  const then = new Date(isoString)
  if (Number.isNaN(then.getTime())) return ''
  const diffSec = Math.floor((Date.now() - then.getTime()) / 1000)

  if (diffSec < 45) return 'just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDays = Math.floor(diffHr / 24)
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return formatPrettyDate(then)
}

export function getCountdownInfo(dateStr, recurring = false) {
  const baseDate = parseLocalDate(dateStr)
  const today = startOfDay(new Date())
  if (!baseDate) {
    return {
      daysDiff: 0,
      targetDate: today,
      isToday: false,
      isPast: false,
      label: '',
      yearsTurning: null,
    }
  }

  let targetDate = baseDate
  let yearsTurning = null

  if (recurring) {
    let targetYear = today.getFullYear()
    targetDate = getSafeAnniversaryForYear(
      targetYear,
      baseDate.getMonth(),
      baseDate.getDate()
    )
    if (targetDate < today) {
      targetYear += 1
      targetDate = getSafeAnniversaryForYear(
        targetYear,
        baseDate.getMonth(),
        baseDate.getDate()
      )
    }
    const diffYears = targetYear - baseDate.getFullYear()
    if (diffYears > 0) yearsTurning = diffYears
  }

  const diff = daysBetween(today, targetDate)
  let label = ''
  if (diff === 0) {
    label = 'Today!'
  } else if (diff > 0) {
    label = `${diff} ${diff === 1 ? 'day' : 'days'} left`
  } else {
    const abs = Math.abs(diff)
    label = `${abs} ${abs === 1 ? 'day' : 'days'} ago`
  }

  return {
    daysDiff: diff,
    targetDate,
    isToday: diff === 0,
    isPast: diff < 0,
    label,
    yearsTurning,
  }
}

export function formatShortDate(date, includeYear = true) {
  if (!date || Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  })
}
