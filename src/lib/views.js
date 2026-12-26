import { SIDEBAR_NAV_ITEMS } from '../data/navigation';
import { t } from './lang';

export const SITE_URL = 'https://persolbs.com';

const DESCRIPTIONS = {
  home: 'home.making_change_meaningful_through',
  'ai-solutions': 'ai.our_ai_solutions_go',
  'bi-solutions': 'bi.persol_bi_system_seamlessly',
  'web-apps': 'webapps.body',
  'bpm-solutions': 'bpm.our_bpm_bpms_solutions',
  projects: 'projects.explore_our_track_record',
  blog: 'blog.curated_articles_career_matrices',
  contact: 'contact.get_in_touch_with',
};

export const VIEW_IDS = SIDEBAR_NAV_ITEMS.map((item) => item.id);
export const toView = (value) => (value !== 'home' && VIEW_IDS.includes(value) ? value : '');
export const viewUrl = (id) => (toView(id) ? `/?view=${id}` : '/');
export const viewMeta = (id, lang = 'fa') => ({
  title: toView(id) ? `${t(lang, `content.nav.${id}.label`)} | ${t(lang, 'app.brand')}` : t(lang, 'app.title'),
  description: t(lang, DESCRIPTIONS[toView(id) || 'home']),
});
