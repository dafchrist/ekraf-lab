export type AttendanceDayStatus = {
  dayNumber: number;
  status: "hadir" | "izin" | "alpa";
};

export function getMaxConsecutiveAlpa(days: AttendanceDayStatus[]) {
  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);
  let maxStreak = 0;
  let currentStreak = 0;
  let previousDay: number | null = null;

  for (const day of sorted) {
    if (day.status !== "alpa") {
      currentStreak = 0;
      previousDay = day.dayNumber;
      continue;
    }

    if (previousDay !== null && day.dayNumber === previousDay + 1) {
      currentStreak += 1;
    } else {
      currentStreak = 1;
    }

    if (currentStreak > maxStreak) {
      maxStreak = currentStreak;
    }

    previousDay = day.dayNumber;
  }

  return maxStreak;
}
