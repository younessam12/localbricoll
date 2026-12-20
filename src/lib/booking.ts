import { daysBetween, quoteRental } from "./utils";
import { COMMISSION_RATE, INSURANCE_RATE } from "./constants";

export type BlockedRange = { start: string; end: string };

export function findOverlap(start: string, end: string, ranges: BlockedRange[]): BlockedRange | null {
  for (const r of ranges) {
    if (start <= r.end && end >= r.start) return r;
  }
  return null;
}

export function computeQuote(
  startDate: string,
  endDate: string,
  priceDay: number,
  priceWeek: number,
  priceMonth: number,
  withInsurance: boolean
) {
  const days = daysBetween(startDate, endDate);
  const subtotal = quoteRental(days, priceDay, priceWeek, priceMonth);
  const insuranceAmount = withInsurance ? Math.round((subtotal * INSURANCE_RATE) / 10) * 10 : 0;
  const commission = Math.round(subtotal * COMMISSION_RATE);
  const total = subtotal + insuranceAmount;
  const payout = subtotal - commission;
  return { days, subtotal, insuranceAmount, commission, total, payout };
}

export function datesBetween(start: string, end: string): string[] {
  const out: string[] = [];
  const cur = new Date(start + "T00:00:00");
  const last = new Date(end + "T00:00:00");
  while (cur <= last) {
    out.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}
