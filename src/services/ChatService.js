import { t } from '../lib/lang';
import { DatabaseService } from './DatabaseService';

const PERSOL_SYSTEM_INSTRUCTION = `
You are the official Persol AI Assistant (دستیار هوشمند پرسال بیزینس) for Persol Business Solutions (https://persolbs.com/).
Persol Business specializes in Digital Transformation, AI Solutions, Business Intelligence (BI) Dashboards, Enterprise Web Applications, and Business Process Management (BPM).

Company Details:
- Name: Persol Business Solutions (پرسال بیزینس)
- Address: Tehran, Elahiyeh, Bidar St, No. 5 (تهران، الهیه، خیابان بیدار، پلاک ۵)
- Phone: 02179885 (Ext 106)
- Email: info@persolbs.com
- Key Services:
  1. AI Solutions (راهکارهای هوش مصنوعی): AI Agents, NLP, Predictive Analysis, 24/7 Smart Chatbots, 4-step implementation (Plan, Develop/Train, Test, Deploy).
  2. Business Intelligence (هوش تجاری): Interactive Power BI / custom dashboards, data storytelling, slice & dice filters, KPI metrics.
  3. Enterprise Web Apps (وب‌اپلیکیشن‌های سازمانی): Process-driven web applications, rapid reporting, smart AI auto-fill.
  4. Business Process Management (مدیریت فرآیندهای کسب و کار - BPM): Process identification, optimization, agile architecture.
- Key Clients: Saziba, Sazeh Sazan, Persore, Admont, Sinap, Zarin, Goosh, Nakhdeh.

Always respond politely, professionally, and accurately in Persian (or English if prompted in English).
When asked about services, process, or contact info, reference the official details above.
Keep responses clear, structured, and helpful.
`;

async function askModel(message) {
  const { GEMINI_BASE_URL, GEMINI_API_KEY, GEMINI_MODEL } = process.env;
  const res = await fetch(`${GEMINI_BASE_URL.replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${GEMINI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: GEMINI_MODEL,
      messages: [
        { role: 'system', content: PERSOL_SYSTEM_INSTRUCTION },
        { role: 'user', content: message }
      ]
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error(`AI endpoint returned ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content;
}

function getFallbackReply(message) {
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes('هوش مصنوعی') || /\bai\b/.test(lowerMsg) || lowerMsg.includes('ایژنت') || lowerMsg.includes('چتبات')) {
    return t('fa', 'fallback.ai');
  }
  if (lowerMsg.includes('هوش تجاری') || /\bbi\b/.test(lowerMsg) || lowerMsg.includes('داشبورد') || lowerMsg.includes('گزارش')) {
    return t('fa', 'fallback.bi');
  }
  if (lowerMsg.includes('تماس') || lowerMsg.includes('آدرس') || lowerMsg.includes('تلفن') || lowerMsg.includes('ایمیل')) {
    return t('fa', 'fallback.contact');
  }
  if (lowerMsg.includes('وب‌اپلیکیشن') || lowerMsg.includes('سامانه') || lowerMsg.includes('نرم افزار')) {
    return t('fa', 'fallback.webapps');
  }
  if (lowerMsg.includes('bpm') || lowerMsg.includes('فرآیند') || lowerMsg.includes('بهینه‌سازی')) {
    return t('fa', 'fallback.bpm');
  }
  return t('fa', 'fallback.welcome');
}

async function answer(message) {
  const { GEMINI_BASE_URL, GEMINI_API_KEY, GEMINI_MODEL } = process.env;

  if (GEMINI_BASE_URL && GEMINI_API_KEY && GEMINI_MODEL) {
    try {
      return { reply: (await askModel(message)) || t('fa', 'assistant.no_reply'), source: 'ai' };
    } catch (err) {
      console.error('AI API error, falling back to local assistant engine:', err.message);
    }
  }

  return { reply: getFallbackReply(message), source: 'knowledge_base' };
}

export const ChatService = {
  async generateReply(message) {
    const result = await answer(message);
    try {
      DatabaseService.saveChat({ message, ...result });
    } catch (err) {
      console.error('Chat save failed:', err.message);
    }
    return result;
  }
};
