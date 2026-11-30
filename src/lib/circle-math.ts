"use strict";

// Pure math + formatting for the Circle of First Believers.
// All money stays off-platform; these only compute founder-declared figures.

export interface CircleSettings {
  seatsTotal: number;
  poolPercent: number;
  minSeats: number;
}

export interface CircleTerms {
  seatAmountInr: number;
}

/** Total raise = seats × seat amount. */
export function totalRaise(seatsTotal: number, seatAmountInr: number): number {
  return seatsTotal * seatAmountInr;
}

/** Minimum raise = min seats × seat amount. */
export function minRaise(minSeats: number, seatAmountInr: number): number {
  return minSeats * seatAmountInr;
}

/** Percentage of the pool that one seat represents. */
export function percentPerSeat(poolPercent: number, seatsTotal: number): number {
  if (seatsTotal <= 0) return 0;
  return poolPercent / seatsTotal;
}

/** Valuation cap = total raise ÷ (pool / 100). */
export function valuationCap(totalRaiseAmount: number, poolPercent: number): number {
  if (poolPercent <= 0) return 0;
  return totalRaiseAmount / (poolPercent / 100);
}

/** Warning flags for circle settings. */
export function circleWarnings(poolPercent: number): string[] {
  const warnings: string[] = [];
  if (poolPercent > 7) {
    warnings.push(
      "Pool above 7% — confirm with your company secretary before opening the circle.",
    );
  }
  return warnings;
}

/** Format an amount in Indian grouping with the rupee sign (₹5,00,000). */
export function formatInr(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  const digits = String(Math.abs(Math.round(amount)));
  const groups: string[] = [];
  let i = digits.length;
  groups.push(digits.slice(Math.max(0, i - 3)));
  i -= 3;
  while (i > 0) {
    groups.push(digits.slice(Math.max(0, i - 2), i));
    i -= 2;
  }
  return `${sign}₹${groups.reverse().join(",")}`;
}
