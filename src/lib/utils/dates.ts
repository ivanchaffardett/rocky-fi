export interface BillingCycleRange {
  start: Date;
  end: Date;
}

/**
 * Returns the start and end dates of the current billing cycle
 * given a user-defined cutoff day (1–28).
 *
 * Example with cutoffDay=15:
 *  - Today = Mar 20  →  cycle: Mar 15 – Apr 14
 *  - Today = Mar 10  →  cycle: Feb 15 – Mar 14
 */
export function getBillingCycleRange(
  cutoffDay: number,
  referenceDate = new Date()
): BillingCycleRange {
  const today = new Date(referenceDate);
  const currentDay = today.getDate();

  let startYear = today.getFullYear();
  let startMonth = today.getMonth();

  if (currentDay < cutoffDay) {
    // Before this month's cutoff — cycle started last month
    startMonth -= 1;
    if (startMonth < 0) {
      startMonth = 11;
      startYear -= 1;
    }
  }

  const start = new Date(startYear, startMonth, cutoffDay);

  // End is the day before the next cutoff
  const end = new Date(startYear, startMonth + 1, cutoffDay);
  end.setDate(end.getDate() - 1);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export function formatDateISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function isWithinBillingCycle(
  dateISO: string,
  cutoffDay: number
): boolean {
  const { start, end } = getBillingCycleRange(cutoffDay);
  const date = new Date(dateISO);
  return date >= start && date <= end;
}
