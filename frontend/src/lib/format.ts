const LOCALE = 'pt-BR'
const MINUS = '−'

function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .format(value)
    .replace('-', MINUS)
}

export function formatKcal(value: number): string {
  return `${formatNumber(value, 0)} kcal`
}

export function formatSigned(value: number, decimals = 0, unit = ''): string {
  const sign = value > 0 ? '+' : ''
  const text = `${sign}${formatNumber(value, decimals)}`
  return unit ? `${text} ${unit}` : text
}

export function formatPercent(value: number, decimals = 0): string {
  return `${formatNumber(value, decimals)}%`
}

export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(
    parseIsoDate(iso),
  )
}

export function formatDateShort(iso: string): string {
  const date = parseIsoDate(iso)
  const month = new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(date).replace('.', '')
  return `${date.getDate()} ${month} ${date.getFullYear()}`
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest}min`
  if (rest === 0) return `${hours}h`
  return `${hours}h ${rest}min`
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function shortMonthName(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(date).replace('.', '')
}

/** "2024-12" → "dez/24" */
export function formatMonthAbbrev(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number)
  return `${shortMonthName(new Date(year, month - 1, 1))}/${String(year).slice(-2)}`
}

/** Date → "Dezembro de 2026" */
export function formatMonthYearOf(date: Date): string {
  return capitalize(new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(date))
}

/** Semana iniciando em weekStart → "1 – 7 de dez" */
export function formatWeekRange(weekStart: Date): string {
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  return `${weekStart.getDate()} – ${weekEnd.getDate()} de ${shortMonthName(weekEnd)}`
}

/** "2026-12-05" → "Sábado" */
export function formatWeekday(iso: string): string {
  return capitalize(new Intl.DateTimeFormat(LOCALE, { weekday: 'long' }).format(parseIsoDate(iso)))
}

/** "2026-12-05" → "5 de dez" */
export function formatDayMonth(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' })
    .format(parseIsoDate(iso))
    .replace('.', '')
}

/** ISO datetime → "14:05" */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}
