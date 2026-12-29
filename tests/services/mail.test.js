import nodemailer from 'nodemailer';
import { DatabaseService } from '../../src/services/DatabaseService';
import { MailService } from '../../src/services/MailService';

const lead = { form: 'booking', name: 'Sara', email: 'sara@example.com', phone: '09120000000' };

describe('MailService', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('sends nothing when mail is not configured', async () => {
    vi.stubEnv('MAIL_HOST', '');
    const create = vi.spyOn(nodemailer, 'createTransport');
    await MailService.alert('booking', lead, 1);
    expect(create).not.toHaveBeenCalled();
  });

  it('sends nothing while no recipient is listed', async () => {
    vi.stubEnv('MAIL_HOST', 'mail.example.com');
    vi.spyOn(DatabaseService, 'recipients').mockReturnValue([]);
    const create = vi.spyOn(nodemailer, 'createTransport');
    await MailService.alert('booking', lead, 1);
    expect(create).not.toHaveBeenCalled();
  });

  it('alerts only subscribed recipients over an encrypted connection and survives a failure', async () => {
    vi.stubEnv('MAIL_HOST', 'mail.example.com');
    vi.stubEnv('MAIL_PORT', '587');
    vi.stubEnv('MAIL_FROM_ADDRESS', 'site@example.com');
    const sendMail = vi.fn().mockRejectedValue(new Error('offline'));
    const create = vi.spyOn(nodemailer, 'createTransport').mockReturnValue({ sendMail });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(DatabaseService, 'recipients').mockReturnValue([{ email: 'a@example.com', events: ['booking'] }, { email: 'b@example.com', events: ['message'] }, { email: 'c@example.com', events: ['booking'], active: 0 }]);
    await expect(MailService.alert('booking', lead, 7)).resolves.toBeUndefined();
    expect(create.mock.calls[0][0]).toMatchObject({ secure: false, requireTLS: true });
    expect(sendMail.mock.calls[0][0]).toMatchObject({ to: ['a@example.com'], replyTo: 'sara@example.com' });
  });
});
