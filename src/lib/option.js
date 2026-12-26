export const MAX_MESSAGE_CHARS = 4000;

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

export const BOOKING_WINDOW_DAYS = 14;
export const BOOKINGS_PER_PHONE = 2;

export const MEETING_FORMATS = { online: 'online', office: 'in_office' };
