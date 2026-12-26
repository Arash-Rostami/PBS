import { MEETING_FORMATS, SERVICES } from './option';
import { t, toLocalizedDigits } from './lang';
import { toEnglishDigits } from './validation';

export const FIELDS = ['product', 'service', 'meeting_date', 'meeting_time', 'meeting_format', 'email', 'phone', 'subject', 'details', 'message', 'reply'];
export const RANGES = ['all', 'today', 'week', 'month'];
export const STATES = ['all', 'open', 'handled'];

const formatDate = (date, lang, options) => date.toLocaleString(t(lang, 'clock.locale'), options);
const today = () => new Date().toLocaleDateString('en-CA');
const createdAt = (row) => new Date(`${row.created_at.replace(' ', 'T')}Z`);

const FORMATTERS = {
  created_at: (value, lang) => formatDate(createdAt({ created_at: value }), lang, { dateStyle: 'medium', timeStyle: 'short' }),
  meeting_date: (value, lang) => formatDate(new Date(`${value}T12:00:00`), lang, { dateStyle: 'full' }),
  meeting_time: (value, lang) => toLocalizedDigits(value, lang),
  meeting_format: (value, lang) => t(lang, `contact.${MEETING_FORMATS[value]}`),
  product: (value, lang) => t(lang, `products.${value}.name`),
  service: (value, lang) => SERVICES[value] ? t(lang, `proposal.${SERVICES[value]}`) : value,
  form: (value, lang) => t(lang, `admin.forms.${value}`),
  source: (value, lang) => t(lang, `admin.sources.${value}`),
};

export const present = (row, lang) => ({
  raw: row,
  view: Object.fromEntries(Object.entries(row)
    .filter(([column, value]) => column !== 'handled' && value !== null && value !== '')
    .map(([column, value]) => [column, FORMATTERS[column]?.(value, lang) ?? String(value)])),
});

const searchable = (text) => toEnglishDigits(text).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ');

const since = (range) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - { today: 0, week: 6, month: 29 }[range]);
  return date;
};

const meetingKey = ({ raw }) => `${raw.meeting_date} ${raw.meeting_time}`;

export const filterRecords = (records, { query, kind, range, state }) => {
  const words = searchable(query).split(/\s+/).filter(Boolean);
  const upcoming = kind === 'upcoming';
  const from = range === 'all' ? null : since(range);
  const result = records.filter(({ raw, view }) => {
    if (upcoming ? !(raw.meeting_date >= today()) : kind && (raw.form || raw.source) !== kind) return false;
    if (from && createdAt(raw) < from) return false;
    if (state !== 'all' && Boolean(raw.handled) !== (state === 'handled')) return false;
    const text = searchable(Object.values(view).join(' '));
    return words.every((word) => text.includes(word));
  });
  return upcoming ? result.sort((a, b) => meetingKey(a).localeCompare(meetingKey(b))) : result;
};

const csvCell = (value = '') => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : /^0\d+$/.test(value) ? `\t${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const toCsv = (records, lang) => {
  const columns = ['id', 'created_at', 'form', 'source', 'name', 'company', ...FIELDS].filter((column) => records.some(({ view }) => view[column]));
  const head = columns.map((column) => csvCell(t(lang, `admin.columns.${column}`)));
  return `\uFEFF${[head, ...records.map(({ view }) => columns.map((column) => csvCell(view[column])))].map((row) => row.join(',')).join('\r\n')}`;
};
