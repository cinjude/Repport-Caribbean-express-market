// dates.js — every date is shown in the STORE's time zone (Haiti),
// whatever the time zone of the computer or phone.
export const STORE_TZ = "America/Port-au-Prince";

// Today's date at the store: "2026-10-24" (same as store_today() in Flask)
export function storeToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: STORE_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function storeHour() {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: STORE_TZ,
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
}

// "2026-10-24" is a calendar day (no time): build it in local time so it never shifts.
function parseDay(isoDay) {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// "Saturday · Oct 24, 2026"
export function formatDay(isoDay) {
  if (!isoDay) return "";
  const day = parseDay(isoDay);
  const weekday = day.toLocaleDateString("en-US", { weekday: "long" });
  return `${weekday} · ${formatShortDay(isoDay)}`;
}

// "Oct 24, 2026"
export function formatShortDay(isoDay) {
  if (!isoDay) return "";
  return parseDay(isoDay).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// "10/24/2026"
export function formatSlashDay(isoDay) {
  if (!isoDay) return "";
  return parseDay(isoDay).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

// A moment saved by the server (UTC) → "Oct 24, 3:12 PM" in Haiti
export function formatDateTime(iso) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: STORE_TZ,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

// "3:12 PM"
export function formatTime(iso) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: STORE_TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}
