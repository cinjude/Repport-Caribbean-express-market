// money.js — money in the browser is counted in CENTS (whole numbers).
//
// Why? JavaScript numbers are floats: 0.1 + 0.2 = 0.30000000000000004.
// 10 + 20 cents = 30 cents, always. Same idea as Decimal in Python.
//
// The API sends money as text: "1856.00"  →  toCents("1856.00") = 185600
import { BILLS } from "./constants";

export function toCents(value) {
  if (value === null || value === undefined || value === "") return 0;
  const number = Number(String(value).replace(/[$,\s]/g, ""));
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
}

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// 185600 → "$1,856.00"    -65 → "-$0.65"
export function formatCents(cents) {
  return USD.format(cents / 100);
}

// "1856.00" (from the API) → "$1,856.00"
export function formatMoney(value) {
  return formatCents(toCents(value));
}

// "+$1.00" / "-$0.65" / "$0.00"
export function formatSigned(cents) {
  return cents > 0 ? `+${formatCents(cents)}` : formatCents(cents);
}

// While typing an amount: keep digits and ONE dot, max 2 decimals.
export function cleanMoneyTyping(text) {
  let clean = String(text).replace(/[^0-9.]/g, "");
  const dot = clean.indexOf(".");
  if (dot !== -1)
    clean =
      clean.slice(0, dot + 1) +
      clean
        .slice(dot + 1)
        .replace(/\./g, "")
        .slice(0, 2);
  return clean;
}

export const toInt = (value) => parseInt(value, 10) || 0;

// ---- bill counts: { 100: "7", 50: "1", ... } (what the inputs hold) ----

export function billsFromServer(bills = []) {
  const quantities = {};
  BILLS.forEach((d) => {
    const line = bills.find((b) => b.denomination === d);
    quantities[d] = line ? String(line.quantity) : "0";
  });
  return quantities;
}

export function billsToServer(quantities) {
  return BILLS.map((d) => ({
    denomination: d,
    quantity: toInt(quantities[d]),
  }));
}

export function billsTotalCents(quantities) {
  return BILLS.reduce((sum, d) => sum + d * 100 * toInt(quantities[d]), 0);
}

export function billsCount(quantities) {
  return BILLS.reduce((sum, d) => sum + toInt(quantities[d]), 0);
}
