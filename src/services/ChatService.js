import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { t } from '../lib/lang';
import { DatabaseService } from './DatabaseService';
import { PERSOL_METRICS } from '../data/persolContent';
import faArticles from '../lang/articles.fa.json';

const plain = (value) => {
  if (typeof value !== 'object') return String(value);
  const parts = Object.values(value);
  return parts.map(plain).join(parts.some((part) => typeof part === 'object') ? '\n' : ' | ');
};

const COMPUTED = {
  'content.metrics': () => PERSOL_METRICS.map(({ id, value }) => `${t('fa', `content.metrics.${id}.label`)}: ${value}+`).join('\n'),
  articles: () => Object.entries(faArticles).map(([id, text]) => `#### ${t('fa', `content.posts.${id}.title`)}\n${text}`).join('\n\n'),
};

const siteText = (key) => COMPUTED[key]?.() ?? plain(t('fa', key));

const systemInstruction = () =>
  readFileSync(join(process.cwd(), 'src/data/business.md'), 'utf8')
    .split(/^## Internal/m)[0]
    .replace(/\[([^\]]+)\]\(site:([\w.-]+)\)/g, (_, label, key) => `### ${label}\n${siteText(key)}`);

const DAILY_PER_VISITOR = 20;
const DAILY_PER_SITE = 500;
const MAX_REPLY_TOKENS = 1500;
const spent = new Map();
let day = '';
let total = 0;

const withinBudget = (visitor) => {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    total = 0;
    spent.clear();
  }
  const used = spent.get(visitor) || 0;
  if (used >= DAILY_PER_VISITOR || total >= DAILY_PER_SITE) return false;
  spent.set(visitor, used + 1);
  total += 1;
  return true;
};

async function askModel(message, history) {
  const { GEMINI_BASE_URL, GEMINI_API_KEY, GEMINI_MODEL } = process.env;
  const res = await fetch(`${GEMINI_BASE_URL.replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${GEMINI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: GEMINI_MODEL,
      max_tokens: MAX_REPLY_TOKENS,
      messages: [
        { role: 'system', content: systemInstruction() },
        ...history,
        { role: 'user', content: message }
      ]
    }),
    signal: AbortSignal.timeout(35000)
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

async function answer(message, history, visitor) {
  const { GEMINI_BASE_URL, GEMINI_API_KEY, GEMINI_MODEL } = process.env;

  if (GEMINI_BASE_URL && GEMINI_API_KEY && GEMINI_MODEL && withinBudget(visitor)) {
    try {
      return { reply: (await askModel(message, history)) || t('fa', 'assistant.no_reply'), source: 'ai' };
    } catch (err) {
      console.error('AI API error, falling back to local assistant engine:', err.message);
    }
  }

  return { reply: getFallbackReply(message), source: 'knowledge_base' };
}

export const ChatService = {
  async generateReply(message, history = [], visitor = 'local') {
    const result = await answer(message, history, visitor);
    try {
      DatabaseService.saveChat({ message, ...result });
    } catch (err) {
      console.error('Chat save failed:', err.message);
    }
    return result;
  }
};
