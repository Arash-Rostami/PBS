import fa from '../lang/fa.json';
import en from '../lang/en.json';

const catalogs = { fa, en };

export const t = (lang, key) => {
  const value = key.split('.').reduce((node, part) => node?.[part], catalogs[lang === 'fa' ? 'fa' : 'en']);
  return value ?? key;
};

export const withText = (lang, ns, items, key = 'id') =>
  items.map((item) => ({ ...item, ...t(lang, ns)[item[key]] }));

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export const pickLang = (lang, faText, enText) => (lang === 'fa' ? faText : enText);

export const shortTime = (lang, date) => date.toLocaleTimeString(pickLang(lang, 'fa-IR', 'en-GB'), { hour: '2-digit', minute: '2-digit' });

export const toLocalizedDigits = (value, lang) =>
  lang !== 'fa' ? value : String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
