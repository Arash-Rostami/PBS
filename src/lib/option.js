export const MAX_MESSAGE_CHARS = 4000;
export const HISTORY_TURNS = 6;

export const findOptionById = (list, id) => list.find((item) => item.id === id) || list[0];

export const SERVICES = {
  'ai-solutions': 'service_ai',
  'bi-solutions': 'service_bi',
  'web-apps': 'service_web',
  'bpm-solutions': 'service_bpm',
};

export const CONSULTATION_TOPICS = [
  { id: 'ai', service: 'ai-solutions' },
  { id: 'bi', service: 'bi-solutions' },
  { id: 'web', service: 'web-apps' },
  { id: 'bpm', service: 'bpm-solutions' },
];

export const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '16:30'];

const SOLAR_HOLIDAYS = ['1/1', '1/2', '1/3', '1/4', '1/12', '1/13', '3/14', '3/15', '11/22', '12/29'];
const PERSIAN_DAY = new Intl.DateTimeFormat('en-US-u-ca-persian', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
export const isDayOff = (date) => [4, 5].includes(date.getUTCDay()) || SOLAR_HOLIDAYS.includes(PERSIAN_DAY.format(date));

export const CONTACT = { email: 'info@persolbs.com', phone: '+982179885', localPhone: '02179885', extension: '106' };
export const LINKEDIN_URL = 'https://www.linkedin.com/company/persol-business-solutions/';

export const BOOKING_WINDOW_DAYS = 14;
export const BOOKINGS_PER_PHONE = 2;

export const MEETING_FORMATS = { online: 'online', office: 'in_office' };
