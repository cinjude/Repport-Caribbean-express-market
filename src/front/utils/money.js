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

export function formatCents(cents) {
  return USD.format(cents / 100);
}

export function formatMoney(value) {
  return formatCents(toCents(value));
}

export function formatSigned(cents) {
  return cents > 0 ? `+${formatCents(cents)}` : formatCents(cents);
}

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
