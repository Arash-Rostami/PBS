import { BLOG_POSTS } from '../data/persolContent';
import { PRODUCTS } from '../data/products';
import { t } from '../lib/lang';
import { CONTACT, LINKEDIN_URL } from '../lib/option';
import { SITE_URL, VIEW_IDS, viewMeta, viewUrl } from '../lib/views';

const LOGO = '/products/shared/logos/pbs.png';
const TOUCH_ICON = '/products/shared/logos/pbs-touch.png';
const MASKABLE_ICON = '/products/shared/logos/pbs-maskable.png';
const SERVICE_VIEWS = ['web-apps', 'ai-solutions', 'bi-solutions', 'bpm-solutions'];

const absolute = (url) => new URL(url, SITE_URL).href;

const clip = (text, max = 160) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`);

const organization = () => ({
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: t('en', 'app.title'),
  alternateName: t('fa', 'app.brand'),
  url: SITE_URL,
  logo: absolute(LOGO),
  email: CONTACT.email,
  telephone: CONTACT.phone,
  sameAs: [LINKEDIN_URL],
  address: { '@type': 'PostalAddress', streetAddress: t('fa', 'contact.tehran_elahiyeh_bidar_st'), addressLocality: 'Tehran', addressCountry: 'IR' },
});

export const SeoService = {
  metadata(view) {
    const { title, description } = viewMeta(view);
    const summary = clip(description);
    const url = viewUrl(view);
    return {
      title,
      description: summary,
      alternates: { canonical: url },
      openGraph: { title, description: summary, url, type: 'website', locale: 'fa_IR', siteName: t('fa', 'app.brand'), images: [LOGO] },
      twitter: { card: 'summary', title, description: summary, images: [LOGO] },
    };
  },

  siteMetadata() {
    const bing = process.env.BING_SITE_VERIFICATION;
    return {
      metadataBase: new URL(SITE_URL),
      applicationName: t('fa', 'app.brand'),
      icons: { icon: LOGO, apple: TOUCH_ICON },
      appleWebApp: { title: t('fa', 'app.brand') },
      robots: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
      verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined, other: bing ? { 'msvalidate.01': bing } : undefined },
    };
  },

  structuredData(view) {
    const { title, description } = viewMeta(view);
    const url = absolute(viewUrl(view));
    const publisher = { '@id': `${SITE_URL}/#organization` };
    const graph = [
      organization(),
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: t('fa', 'app.brand'), inLanguage: 'fa-IR', publisher },
      { '@type': 'WebPage', url, name: title, description, inLanguage: 'fa-IR', isPartOf: { '@id': `${SITE_URL}/#website` } },
    ];
    if (SERVICE_VIEWS.includes(view)) graph.push({ '@type': 'Service', name: t('fa', `content.nav.${view}.label`), description, url, provider: publisher });
    if (view) {
      graph.push({ '@type': 'BreadcrumbList', itemListElement: [['home', SITE_URL], [view, url]].map(([id, item], index) => ({ '@type': 'ListItem', position: index + 1, name: t('fa', `content.nav.${id}.label`), item })) });
    }
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  },

  sitemap: () => VIEW_IDS.map((id) => ({ url: absolute(viewUrl(id)), changeFrequency: 'monthly', priority: id === 'home' ? 1 : 0.8 })),

  robots: () => ({ rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/?admin'] }, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }),

  manifest: () => ({
    name: t('fa', 'app.title'),
    short_name: t('fa', 'app.brand'),
    description: clip(viewMeta('').description),
    start_url: '/',
    shortcuts: [['book', '/?view=contact'], ['assistant', '/?assistant']].map(([key, url]) => ({ name: t('fa', `install.${key}`), url, icons: [{ src: LOGO, sizes: '512x512', type: 'image/png' }] })),
    display: 'standalone',
    display_override: ['window-controls-overlay'],
    lang: 'fa',
    dir: 'rtl',
    background_color: '#f1f3f7',
    theme_color: '#f1f3f7',
    icons: [{ src: LOGO, sizes: '512x512', type: 'image/png' }, { src: MASKABLE_ICON, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  }),

  llmsText() {
    const pages = VIEW_IDS.map((id) => `- [${t('en', `content.nav.${id}.label`)} / ${t('fa', `content.nav.${id}.label`)}](${absolute(viewUrl(id))}): ${viewMeta(id, 'en').description}`);
    const products = Object.keys(PRODUCTS).map((id) => `- [${t('en', `products.${id}.name`)}](${absolute(`/products/${id}.html`)})`);
    return [
      `# ${t('en', 'app.title')} (${t('fa', 'app.brand')})`,
      `> ${viewMeta('', 'en').description}`,
      'The site is in Persian, with an English mode.',
      '## Pages',
      pages.join('\n'),
      `## Articles (read at ${absolute(viewUrl('blog'))})`,
      BLOG_POSTS.map(({ id }) => `- ${t('en', `content.posts.${id}.title`)}: ${t('en', `content.posts.${id}.summary`)}`).join('\n'),
      '## Products',
      products.join('\n'),
      '## Contact',
      `- Email: ${CONTACT.email}\n- Phone: ${CONTACT.phone} (ext. ${CONTACT.extension})\n- Address: ${t('en', 'contact.tehran_elahiyeh_bidar_st')}\n- Hours: ${t('en', 'contact.sat_wed_08_30')}\n- LinkedIn: ${LINKEDIN_URL}`,
      '',
    ].join('\n\n');
  },
};
