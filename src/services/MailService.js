import nodemailer from 'nodemailer';
import { t } from '../lib/lang';
import { DatabaseService } from './DatabaseService';

const FIELDS = ['name', 'company', 'phone', 'email', 'meeting_date', 'meeting_time', 'subject', 'details'];

export const MailService = {
  async alert(event, row, id) {
    const { MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS } = process.env;
    if (!MAIL_HOST) return;
    const port = Number(MAIL_PORT) || 587;
    const from = MAIL_FROM_ADDRESS || MAIL_USERNAME;
    try {
      const to = DatabaseService.recipients().filter((item) => item.active !== 0 && item.events.includes(event)).map((item) => item.email);
      if (!to.length) return;
      await nodemailer.createTransport({ host: MAIL_HOST, port, secure: port === 465, requireTLS: port !== 465, auth: { user: MAIL_USERNAME, pass: MAIL_PASSWORD }, connectionTimeout: 10000 }).sendMail({
        from,
        to,
        replyTo: row.email || undefined,
        subject: `${t('fa', event === 'catalog' ? 'admin.tables.catalog_requests' : `admin.forms.${event}`)} #${id}: ${row.name || row.email || row.phone}`,
        text: FIELDS.filter((key) => row[key]).map((key) => `${t('fa', `admin.columns.${key}`)}: ${row[key]}`).join('\n'),
      });
    } catch (err) {
      console.error('Mail alert failed:', err.message);
    }
  },
};
