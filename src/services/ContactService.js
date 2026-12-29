import { NextResponse } from 'next/server';
import { PRODUCTS } from '../data/products';
import { t } from '../lib/lang';
import { BOOKINGS_PER_PHONE, SERVICES } from '../lib/option';
import { sanitize, validateLead, validateMeeting } from '../lib/validation';
import { DatabaseService } from './DatabaseService';
import { MailService } from './MailService';

const FORMS = ['proposal', 'message', 'booking'];

const fail = (lang, key, status) => NextResponse.json({ error: t(lang, `validation.${key}`) }, { status });

export const ContactService = {
  takenSlots() {
    return NextResponse.json({ taken: DatabaseService.takenSlots() }, { headers: { 'Cache-Control': 'no-store' } });
  },

  submit(body) {
    const lang = body.lang === 'en' ? 'en' : 'fa';
    const { fields, errors } = validateLead(body);
    const [first] = Object.keys(errors);
    if (first) return NextResponse.json({ error: t(lang, `validation.${first}`), fields: errors }, { status: 400 });

    const form = FORMS.includes(body.form) ? body.form : 'proposal';
    const booking = form === 'booking';
    if (booking && !validateMeeting(body)) return fail(lang, 'meeting', 400);

    try {
      if (booking) {
        const mine = DatabaseService.upcomingBookings(fields.phone);
        const same = mine.find((item) => item.meeting_date === body.meetingDate && item.meeting_time === body.meetingTime);
        if (same) return NextResponse.json({ success: true, requestId: `PR-${same.id}` });
        if (DatabaseService.takenSlots().includes(`${body.meetingDate} ${body.meetingTime}`)) return fail(lang, 'slot_taken', 409);
        if (mine.length >= BOOKINGS_PER_PHONE) return fail(lang, 'booking_limit', 409);
      }
      const lead = {
        ...fields,
        form,
        product: Object.hasOwn(PRODUCTS, body.service) ? body.service : null,
        service: Object.hasOwn(SERVICES, body.service) ? body.service : null,
        subject: form === 'message' ? sanitize(body.subject).slice(0, 150) || null : null,
        meeting_date: booking ? body.meetingDate : null,
        meeting_time: booking ? body.meetingTime : null,
        meeting_format: booking ? body.meetingFormat : null,
      };
      const id = DatabaseService.saveLead(lead);
      MailService.alert(form, lead, id);
      return NextResponse.json({ success: true, requestId: `PR-${id}` });
    } catch (err) {
      console.error('Lead save failed:', err.message);
      return fail(lang, 'unavailable', 503);
    }
  },
};
