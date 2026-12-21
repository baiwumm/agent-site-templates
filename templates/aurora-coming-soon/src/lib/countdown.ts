export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  done: boolean
}

/** Parses the launch date string from content.ts with the platform Date parser. */
export function parseLaunchDate(value: string): Date {
  return new Date(value)
}

/** Whole days, hours, minutes and seconds remaining until target, or a done flag once reached. */
export function timeLeft(target: Date, now: Date = new Date()): TimeLeft {
  const remaining = target.getTime() - now.getTime()

  if (!Number.isFinite(remaining) || remaining <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
  }

  const totalSeconds = Math.floor(remaining / 1000)

  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    done: false,
  }
}
