/**
 * What the date of an opportunity says today.
 * exact: { opens, closes }, days like '2027-01-15' from the official page. `opens` is left out when it is open already.
 * usual: the months in which it opens and closes every year, like [[12, 1]]. They take over when `exact` is past.
 * Without `usual` it is open all year.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const two = (number) => String(number).padStart(2, '0');
const isDay = (date) => date.length === 10;
const month = (date) => MONTHS[Number(date.slice(5, 7)) - 1];
const short = (date) => (isDay(date) ? `${Number(date.slice(8))} ${month(date)}` : month(date));
const firstDay = (date) => (isDay(date) ? date : `${date}-01`);
const lastDay = (date) => (isDay(date) ? date : `${date}-31`);
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The day on the student's own calendar. */
export const today = (now = new Date()) => `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

const isOpen = ({ opens }, day) => !opens || firstDay(opens) <= day;

/** The time to apply that is open or comes next: { opens, closes }, days when they are known and months when not. */
function nextWindow({ exact, usual }, day) {
  if (exact && exact.closes >= day) return exact;
  // The months of this year still say "open" after its last day has gone.
  const over = exact && daysBetween(exact.closes, day) < 100;
  const year = Number(day.slice(0, 4));
  return [year - 1, year, year + 1]
    .flatMap((start) => usual.map(([from, to]) => ({ opens: `${start}-${two(from)}`, closes: `${to < from ? start + 1 : start}-${two(to)}` })))
    .find((window) => lastDay(window.closes) >= day && !(over && isOpen(window, day)));
}

function daysLeft(days) {
  if (days === 0) return 'Today';
  return days === 1 ? '1 day left' : `${days} days left`;
}

/** The three lines of the date tile: what the date is, the date, and what goes with it. */
export function dateOf(item, day = today()) {
  if (!item.usual) return { label: 'Apply', date: 'Any time', note: 'Open all year' };
  const next = nextWindow(item, day);
  const { opens, closes } = next;
  const open = isOpen(next, day);
  if (isDay(closes)) {
    if (open) return { label: 'Last date', date: short(closes), note: daysLeft(daysBetween(day, closes)) };
    return { label: 'Opens', date: short(opens), note: `Till ${short(closes)}` };
  }
  if (open) return { label: 'Open around now', date: `Till ${short(closes)}`, note: 'See the website' };
  return { label: 'Opens around', date: short(opens), note: opens === closes ? 'For a short time' : `Till ${short(closes)}` };
}

/** The one that needs you first comes first. What is open all year comes last. */
export function byDate(items, day = today()) {
  const key = (item) => {
    if (!item.usual) return '9999';
    const next = nextWindow(item, day);
    return isOpen(next, day) ? lastDay(next.closes) : firstDay(next.opens);
  };
  return [...items].sort((a, b) => key(a).localeCompare(key(b)));
}
