
export const STORE_TZ = "America/Port-au-Prince";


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


function parseDay(isoDay) {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(y, m - 1, d);
}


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


export function formatSlashDay(isoDay) {
  if (!isoDay) return "";
  return parseDay(isoDay).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}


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
