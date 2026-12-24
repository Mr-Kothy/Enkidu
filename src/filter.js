const pad = n => String(n).padStart(2, '0');
const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
const norm = s => s.toLocaleLowerCase('cs').trim().replace(/\s+/g, ' ');
export class FilterError extends Error {}
const fail = m => { throw new FilterError(m); };

const MONTHS = {
  1: ['jan', 'january', 'leden', 'ledna', 'led'], 2: ['feb', 'february', 'únor', 'února', 'úno'],
  3: ['mar', 'march', 'březen', 'března', 'bře'], 4: ['apr', 'april', 'duben', 'dubna', 'dub'],
  5: ['may', 'květen', 'května', 'kvě'], 6: ['jun', 'june', 'červen', 'června', 'čvn'],
  7: ['jul', 'july', 'červenec', 'července', 'čvc'], 8: ['aug', 'august', 'srpen', 'srpna', 'srp'],
  9: ['sep', 'sept', 'september', 'září', 'zář'], 10: ['oct', 'october', 'říjen', 'října', 'říj'],
  11: ['nov', 'november', 'listopad', 'listopadu', 'lis'], 12: ['dec', 'december', 'prosinec', 'prosince', 'pro']
};
const month = w => Number(Object.keys(MONTHS).find(m => MONTHS[m].includes(w))) || 0;
const WEEKDAYS = {
  1: ['monday', 'mon', 'pondělí'], 2: ['tuesday', 'tue', 'tues', 'úterý'], 3: ['wednesday', 'wed', 'středa'],
  4: ['thursday', 'thu', 'thur', 'thurs', 'čtvrtek'], 5: ['friday', 'fri', 'pátek'],
  6: ['saturday', 'sat', 'sobota'], 0: ['sunday', 'sun', 'neděle']
};
const weekday = w => { const k = Object.keys(WEEKDAYS).find(d => WEEKDAYS[d].includes(w)); return k === undefined ? -1 : Number(k); };

function validDate(y, m, d) {
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? toKey(date) : null;
}

export function parseDate(text, today) {
  const t = norm(text).replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (/\d\s*(am|pm)\b|\d:\d\d|\bat\b|\bv \d/.test(t)) fail(`Čas zatím není podporovaný: „${text}“.`);
  if (['today', 'dnes', 'dnes'].includes(t)) return today;
  if (['tomorrow', 'zítra'].includes(t)) return shift(today, 1);
  if (['yesterday', 'včera'].includes(t)) return shift(today, -1);
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return validDate(+m[1], +m[2], +m[3]) || fail(`Neplatné datum: „${text}“.`);
  m = t.match(/^(?:in |\+)(\d+) days?$/);
  if (m) return shift(today, +m[1]);
  const wd = weekday(t);
  if (wd >= 0) { const diff = (wd - fromKey(today).getDay() + 7) % 7; return shift(today, diff); }
  const tokens = t.replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/(\d)\./g, '$1').split(' ');
  let day, mon, year;
  if (/^\d+$/.test(tokens[0]) && month(tokens[1])) { day = +tokens[0]; mon = month(tokens[1]); year = tokens[2]; }
  else if (month(tokens[0]) && /^\d+$/.test(tokens[1] || '')) { mon = month(tokens[0]); day = +tokens[1]; year = tokens[2]; }
  if (day && mon && tokens.length <= 3) {
    if (year !== undefined) return /^\d{4}$/.test(year) ? (validDate(+year, mon, day) || fail(`Neplatné datum: „${text}“.`)) : fail(`Neplatný rok v datu „${text}“.`);
    const y = fromKey(today).getFullYear();
    const first = validDate(y, mon, day) || fail(`Neplatné datum: „${text}“.`);
    return first >= today ? first : (validDate(y + 1, mon, day) || first);
  }
  return fail(`Datum „${text}“ nerozumím. Použij například 2027-03-05, 5 Mar, 5. března, tomorrow nebo Monday.`);
}

function tokenize(query) {
  const tokens = []; let buf = '';
  const flush = () => { if (buf.trim()) tokens.push({ type: 'term', value: buf.trim() }); buf = ''; };
  for (let i = 0; i < query.length; i++) {
    const c = query[i];
    if (c === '\\' && i + 1 < query.length) { buf += query[++i]; continue; }
    if ('&|!(),'.includes(c)) { flush(); tokens.push({ type: 'op', value: c }); continue; }
    buf += c;
  }
  flush();
  return tokens;
}

const wildcard = p => new RegExp('^' + norm(p).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'u');
const tagOf = t => norm(String(t)).replace(/^[@#]/, '');
const UNSUPPORTED = [
  [/^(assigned|shared|added by|workspace|created|uncompletable)\b/, 'Enkidu tohle zatím nemá'],
  [/^(recurring|opakující se)$/, 'Enkidu zatím nemá opakující se úkoly'],
  [/^deadline\b/, 'Enkidu zatím nemá deadliny'],
  [/^(no time|bez času)$/, null]
];

function compileTerm(raw, today) {
  const t = raw.trim(), l = norm(t);
  if (!l) fail('Prázdný výraz ve filtru.');
  if (['all', 'view all', 'vše', 'vsechno'].includes(l)) return () => true;
  if (l === 'no deadline') return () => true;
  if (l === 'no time' || l === 'bez času') return task => !!task.day;
  for (const [pattern, message] of UNSUPPORTED) if (message && pattern.test(l)) fail(`${message}: „${t}“.`);
  if (/^(next week|first day|last day|\+?\d+ (hours?|minutes?))$/.test(l) || /\b(next week|first day|last day|hours?|minutes?)\b/.test(l))
    fail(`Tenhle datový výraz zatím není podporovaný: „${t}“.`);
  if (t[0] === '@') { if (t.length < 2) fail('Za @ chybí štítek.'); const re = wildcard(t.slice(1).replace(/^@/, '')); return task => (task.tags || []).some(x => re.test(tagOf(x))); }
  if (t[0] === '#') { const name = t.replace(/^##?/, ''); if (!name) fail('Za # chybí projekt.'); const re = wildcard(name); return task => re.test(norm(task.project || 'Inbox')); }
  if (t[0] === '/') { const name = t.slice(1); if (!name) fail('Za / chybí sekce.'); const re = wildcard(name); return task => !!task.section && re.test(norm(task.section)); }
  let m = l.match(/^p([1-4])$/);
  if (m) return task => (task.priority ?? 4) === +m[1];
  if (l === 'no priority' || l === 'bez priority') return task => (task.priority ?? 4) === 4;
  m = t.match(/^search\s*:\s*(.+)$/i);
  if (m) { const words = norm(m[1]).split(' '); return task => { const text = norm(`${task.title || ''} ${task.bodyMarkdown || ''}`); return words.every(w => text.includes(w)); }; }
  if (l === 'subtask' || l === 'podúkol') return task => !!task.parentId;
  if (l === 'no labels' || l === 'no label' || l === 'bez štítků') return task => !(task.tags || []).length;
  if (l === 'no date' || l === 'bez data') return task => !task.day;
  if (['overdue', 'over due', 'od', 'po termínu'].includes(l)) return task => !!task.day && task.day < today;
  m = l.match(/^(date|due)\s*(before|after)?\s*:\s*(.+)$/);
  if (m) { const d = parseDate(m[3], today); return m[2] === 'before' ? task => !!task.day && task.day < d : m[2] === 'after' ? task => !!task.day && task.day > d : task => task.day === d; }
  m = l.match(/^(?:next )?(-)?(\d+) days?$/);
  if (m) { const n = +m[2]; const [from, to] = m[1] ? [shift(today, -n), today] : [today, shift(today, n)]; return task => !!task.day && task.day >= from && task.day <= to; }
  const d = parseDate(t, today);
  return task => task.day === d;
}

export function compileFilter(query, { today = toKey(new Date()) } = {}) {
  const tokens = tokenize(query ?? ''); let i = 0;
  if (!tokens.length) fail('Zadej dotaz filtru.');
  const peek = () => tokens[i];
  const isOp = v => peek()?.type === 'op' && peek().value === v;
  function atom() {
    const token = peek();
    if (!token) fail('Dotaz končí příliš brzy.');
    if (token.type === 'op' && token.value === '!') { i++; const p = atom(); return task => !p(task); }
    if (token.type === 'op' && token.value === '(') { i++; const p = or(); if (!isOp(')')) fail('Chybí uzavírací závorka.'); i++; return p; }
    if (token.type === 'op') fail(`Neočekávaný znak „${token.value}“.`);
    i++; return compileTerm(token.value, today);
  }
  function and() { const parts = [atom()]; while (isOp('&')) { i++; parts.push(atom()); } return task => parts.every(p => p(task)); }
  function or() { const parts = [and()]; while (isOp('|')) { i++; parts.push(and()); } return task => parts.some(p => p(task)); }
  const lists = [];
  for (;;) {
    lists.push(or());
    if (isOp(',')) { i++; continue; }
    if (i < tokens.length) fail(`Neočekávaný znak „${tokens[i].value}“.`);
    break;
  }
  return lists;
}

export function runFilter(query, tasks, options) {
  const lists = compileFilter(query, options);
  const open = tasks.filter(t => !t.done);
  return lists.map(match => open.filter(match));
}
