import type { Sale } from "@/generated/prisma/client";

export type PaymentPriority = "low" | "medium" | "high";

/**
 * Days since the last payment date (or last sale if none) and its collection priority.
 * Dates are date-only values stored in UTC midnight.
 *
 * @param lastPaymentDate - the sale's last payment date, or null.
 * @param lastSaleDate - fallback reference when there are no payments.
 * @param today - today's date at UTC midnight.
 * @returns days elapsed, whether it has payments, and its priority.
 */
export function getPaymentAge(
  lastPaymentDate: Date | null,
  lastSaleDate: Date,
  today: Date,
) {
  const reference = new Date(lastPaymentDate ?? lastSaleDate);
  const days = Math.max(
    0,
    Math.round((today.getTime() - reference.getTime()) / 86_400_000),
  );
  const priority: PaymentPriority =
    days <= 13 ? "low" : days <= 21 ? "medium" : "high";

  return {
    days,
    hasPayments: lastPaymentDate != null,
    priority,
  };
}

/**
 * Formats the days since the last payment as relative text.
 *
 * @param days - days elapsed, from `getPaymentAge`.
 * @returns e.g. `"Hoy"`, `"Hace 3 días"`, `"Hace 2 semanas"`.
 */
export function getLastPaymentDay(days: number) {
  if (days === 0) return "Hoy";
  else if (days === 1) return "Ayer";
  else if (days < 7) return `Hace ${days} días`;
  else if (days < 14) return "Hace 1 semana";
  else if (days < 21) return "Hace 2 semanas";
  else if (days < 28) return "Hace 3 semanas";
  else if (days < 31) return "Hace 4 semanas";
  else if (days < 60) return "Hace 1 mes";
  else return "Hace +2 meses";
}

/**
 * Sorts sales by collection urgency: PENDING first, oldest reference date first.
 * Non-pending sales keep their original order after them.
 *
 * @param sales - sales with status and payment/sale dates.
 * @returns a new sorted array.
 */
export function sortByPaymentUrgency<
  T extends Pick<Sale, "status" | "lastPaymentDate" | "lastSaleDate">,
>(sales: T[]): T[] {
  const reference = (s: T) =>
    new Date(s.lastPaymentDate ?? s.lastSaleDate).getTime();
  return [...sales].sort((a, b) => {
    const aPending = a.status === "PENDING";
    const bPending = b.status === "PENDING";
    if (aPending !== bPending) return aPending ? -1 : 1;
    return aPending ? reference(a) - reference(b) : 0;
  });
}
