const pad = n => String(n).padStart(2, '0');
const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
const addMonths = (k, n, day) => {
  const d = fromKey(k), total = d.getFullYear() * 12 + d.getMonth() + n, y = Math.floor(total / 12), m = total % 12;
  return toKey(new Date(y, m, Math.min(day ?? d.getDate(), daysIn(y, m))));
};
export class RecurrenceError extends Error {}
const fail = m => { throw new RecurrenceError(m); };

const WEEKDAYS = {
  1: ['monday', 'mon', 'pond\u011bl\u00ed', 'pond\u011bl\u00ed'], 2: ['tuesday', 'tue', 'tues', '\u00fater\u00fd'], 3: ['wednesday', 'wed', 'st\u0159eda', 'st\u0159edu'],
  4: ['thursday', 'thu', 'thur', 'thurs', '\u010dtvrtek'], 5: ['friday', 'fri', 'p\u00e1tek'], 6: ['saturday', 'sat', 'sobota', 'sobotu'], 0: ['sunday', 'sun', 'ned\u011ble', 'ned\u011bli']
};
const MONTHS = {
  1: ['jan', 'january', 'ledna', 'leden'], 2: ['feb', 'february', '\u00fanora', '\u00fanor'], 3: ['mar', 'march', 'b\u0159ezna', 'b\u0159ezen'], 4: ['apr', 'april', 'dubna', 'duben'],
  5: ['may', 'kv\u011btna', 'kv\u011bten'], 6: ['jun', 'june', '\u010dervna', '\u010derven'], 7: ['jul', 'july', '\u010dervence', '\u010dervenec'], 8: ['aug', 'august', 'srpna', 'srpen'],
  9: ['sep', 'sept', 'september', 'z\u00e1\u0159\u00ed'], 10: ['oct', 'october', '\u0159\u00edjna', '\u0159\u00edjen'], 11: ['nov', 'november', 'listopadu', 'listopad'], 12: ['dec', 'december', 'prosince', 'prosinec']
};
const find = (table, w) => { const k = Object.keys(table).find(key => table[key].includes(w)); return k === undefined ? -1 : Number(k); };
const UNITS = [
  ['day', /^(?:(\d+) )?(?:days?|dny|dn\u00ed|dn\u016f|den)$/], ['week', /^(?:(\d+) )?(?:weeks?|t\u00fddny|t\u00fddn\u016f|t\u00fdden)$/],
  ['month', /^(?:(\d+) )?(?:months?|m\u011bs\u00edce|m\u011bs\u00edc\u016f|m\u011bs\u00edc)$/], ['year', /^(?:(\d+) )?(?:years?|roky|let|rok)$/]
];

export function parseRecurrence(text) {
  let t = String(text ?? '').toLocaleLowerCase('cs').trim().replace(/\s+/g, ' ');
  if (!t) fail('Pr\u00e1zdn\u00e9 opakov\u00e1n\u00ed.');
  t = t.replace(/ (?:at|v) \d{1,2}(?::\d{2})?(?: ?(?:am|pm))?$/, '');
  const alias = { daily: 'every day', weekly: 'every week', monthly: 'every month', yearly: 'every year', annually: 'every year' };
  t = alias[t] ?? t;
  if (/\b(starting|until|ending|from|after|for \d+|st\u00e1rtuje|do)\b/.test(t)) fail(`Opakov\u00e1n\u00ed s po\u010d\u00e1tkem nebo koncem zat\u00edm nen\u00ed podporovan\u00e9: \u201e${text}\u201c.`);
  const m = t.match(/^(every|ka\u017ed[\u00fd\u00e9\u00e1ou])(!?) (.+)$/u);
  if (!m) fail(`Opakov\u00e1n\u00ed \u201e${text}\u201c zat\u00edm nen\u00ed podporovan\u00e9.`);
  const fromCompletion = m[2] === '!';
  let r = m[3].replace(/^(other|druh[\u00fd\u00e9]) /, '2 ');
  let rule = null;
  for (const [unit, re] of UNITS) {
    const u = r.match(re);
    if (u) { const n = u[1] === undefined ? (/^2 /.test(r) ? 2 : 1) : Number(u[1]); if (n < 1 || n > 1000) fail('Neplatn\u00fd interval opakov\u00e1n\u00ed.'); rule = { type: 'interval', unit, n }; break; }
  }
  if (!rule && /^(other|druh\u00fd|druh\u00e9) (day|week|month|year)$/.test(m[3])) fail(`Opakov\u00e1n\u00ed \u201e${text}\u201c zat\u00edm nen\u00ed podporovan\u00e9.`);
  if (!rule && ['weekday', 'workday', 'prac. den', 'pracovn\u00ed den'].includes(r)) rule = { type: 'weekdays' };
  if (!rule && ['weekend', 'v\u00edkend'].includes(r)) rule = { type: 'weekdayList', set: [0, 6] };
  if (!rule && ['last day', 'posledn\u00ed den'].includes(r)) rule = { type: 'lastDay' };
  if (!rule) {
    const words = r.split(/,| and | a /).map(s => s.trim()).filter(Boolean);
    const days = words.map(w => find(WEEKDAYS, w));
    if (words.length && days.every(d => d >= 0)) rule = { type: 'weekdayList', set: [...new Set(days)] };
  }
  if (!rule) {
    const d = r.match(/^(\d{1,2})(?:st|nd|rd|th)?\.?$/);
    if (d) { const day = Number(d[1]); if (day < 1 || day > 31) fail('Neplatn\u00fd den v m\u011bs\u00edci.'); rule = { type: 'monthDay', day }; }
  }
  if (!rule) {
    const a = r.match(/^(\d{1,2})(?:st|nd|rd|th)?\.? ([^\d\s]+)$/), b = r.match(/^([^\d\s]+) (\d{1,2})(?:st|nd|rd|th)?\.?$/);
    const day = a ? Number(a[1]) : b ? Number(b[2]) : 0, month = a ? find(MONTHS, a[2]) : b ? find(MONTHS, b[1]) : -1;
    if (day && month > 0) { if (day < 1 || day > daysIn(2024, month - 1)) fail('Neplatn\u00e9 datum opakov\u00e1n\u00ed.'); rule = { type: 'yearly', month, day }; }
  }
  if (!rule) fail(`Opakov\u00e1n\u00ed \u201e${text}\u201c zat\u00edm nen\u00ed podporovan\u00e9.`);
  if (fromCompletion && rule.type !== 'interval') fail(`Tvar \u201eevery!\u201c jde jen s intervalem (nap\u0159. every! 3 weeks): \u201e${text}\u201c.`);
  return { ...rule, fromCompletion };
}

export function validateRecurrence(text) {
  if (!String(text ?? '').trim()) return '';
  try { parseRecurrence(text); return ''; } catch (e) { if (e instanceof RecurrenceError) return e.message; throw e; }
}

export function nextOccurrence(text, due, today) {
  const rule = parseRecurrence(text);
  const base = rule.fromCompletion ? today : (due && due > today ? due : today);
  const start = due || today;
  switch (rule.type) {
    case 'interval': {
      const step = k => rule.unit === 'day' ? addDays(start, k * rule.n) : rule.unit === 'week' ? addDays(start, 7 * k * rule.n)
        : addMonths(start, (rule.unit === 'month' ? 1 : 12) * k * rule.n, fromKey(start).getDate());
      if (rule.fromCompletion) return rule.unit === 'day' ? addDays(today, rule.n) : rule.unit === 'week' ? addDays(today, 7 * rule.n) : addMonths(today, (rule.unit === 'month' ? 1 : 12) * rule.n);
      for (let k = 1; k < 100000; k++) { const c = step(k); if (c > base) return c; }
      return fail('Dal\u0161\u00ed term\u00edn se nepoda\u0159ilo spo\u010d\u00edtat.');
    }
    case 'weekdays': { let d = addDays(base, 1); while ([0, 6].includes(fromKey(d).getDay())) d = addDays(d, 1); return d; }
    case 'weekdayList': { let d = addDays(base, 1); for (let i = 0; i < 8; i++, d = addDays(d, 1)) if (rule.set.includes(fromKey(d).getDay())) return d; return fail('Dal\u0161\u00ed term\u00edn se nepoda\u0159ilo spo\u010d\u00edtat.'); }
    case 'monthDay': case 'lastDay': {
      const b = fromKey(base);
      for (let k = 0; k < 14; k++) {
        const total = b.getFullYear() * 12 + b.getMonth() + k, y = Math.floor(total / 12), m = total % 12;
        const c = toKey(new Date(y, m, rule.type === 'lastDay' ? daysIn(y, m) : Math.min(rule.day, daysIn(y, m))));
        if (c > base) return c;
      }
      return fail('Dal\u0161\u00ed term\u00edn se nepoda\u0159ilo spo\u010d\u00edtat.');
    }
    case 'yearly': {
      const y0 = fromKey(base).getFullYear();
      for (let y = y0; y < y0 + 6; y++) { const c = toKey(new Date(y, rule.month - 1, Math.min(rule.day, daysIn(y, rule.month - 1)))); if (c > base) return c; }
      return fail('Dal\u0161\u00ed term\u00edn se nepoda\u0159ilo spo\u010d\u00edtat.');
    }
  }
  return fail('Nezn\u00e1m\u00e9 opakov\u00e1n\u00ed.');
}
