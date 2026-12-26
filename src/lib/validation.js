import { BOOKING_WINDOW_DAYS, MEETING_FORMATS, TIME_SLOTS } from './option';

export const toEnglishDigits = (value) =>
  value.replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 0xf);

export const isEmail = (value) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isIranMobile = (value) => /^(?:0098|\+?98|0)?9\d{9}$/.test(value.replace(/[\s\-.()]/g, ''));

const HIDDEN = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export const sanitize = (value, multiline = false) => {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\r\n?/g, '\n').replace(HIDDEN, '');
  return (multiline ? text.replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n') : text.replace(/\s+/g, ' ')).trim();
};

export const LIMITS = { name: 100, email: 254, phone: 30, company: 150, details: 2000 };

const RULES = {
  name: (v) => v.length >= 2,
  email: isEmail,
  phone: isIranMobile,
  company: (v) => v.length >= 1,
  details: (v) => !v || v.length >= 5,
};

const normalizePhone = (value) => {
  const digits = toEnglishDigits(value).replace(/[\s\-.()]/g, '');
  return isIranMobile(digits) ? `0${digits.slice(-10)}` : digits;
};

export const validateContact = (input) => {
  const email = sanitize(input.email).toLowerCase();
  const phone = normalizePhone(sanitize(input.phone));
  const errors = {};
  if (!email && !phone) errors.contact = 'contact_required';
  if (email && !isEmail(email)) errors.email = 'email';
  if (phone && !isIranMobile(phone)) errors.phone = 'phone';
  return { fields: { email: email || null, phone: phone || null }, errors };
};

export const validateLead = (input) => {
  const fields = {};
  const errors = {};
  for (const [key, valid] of Object.entries(RULES)) {
    const value = sanitize(input[key], key === 'details');
    fields[key] = key === 'phone' ? normalizePhone(value) : key === 'email' ? value.toLowerCase() : value;
    if (value.length > LIMITS[key] || !valid(fields[key])) errors[key] = key;
  }
  fields.details ||= null;
  return { fields, errors };
};

const isMeetingDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const latest = new Date(Date.now() + BOOKING_WINDOW_DAYS * 86400000);
  return value >= new Date().toISOString().slice(0, 10) && value <= latest.toISOString().slice(0, 10) && ![4, 5].includes(date.getUTCDay());
};

export const validateMeeting = ({ meetingDate, meetingTime, meetingFormat }) =>
  typeof meetingDate === 'string' && isMeetingDate(meetingDate) && TIME_SLOTS.includes(meetingTime) && Object.hasOwn(MEETING_FORMATS, meetingFormat);
