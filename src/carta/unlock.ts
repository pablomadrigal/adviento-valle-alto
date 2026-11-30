/** 24 December, 19:00 local time, of the given year. */
export function unlockDate(now: Date, year: number = now.getFullYear()): Date {
  return new Date(year, 11, 24, 19, 0);
}

export function isUnlocked(now: Date, year: number = now.getFullYear()): boolean {
  return now.getTime() >= unlockDate(now, year).getTime();
}

export function timeLeft(now: Date, year?: number): { days: number; hours: number; minutes: number } {
  const ms = Math.max(0, unlockDate(now, year).getTime() - now.getTime());
  const minutes = Math.floor(ms / 60000);
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 };
}
