import '../styles/globals.css';
import Script from 'next/script';
import { t } from '../lib/lang';
import { SeoService } from '../services/SeoService';

export const metadata = {
  ...SeoService.siteMetadata(),
  title: t('fa', 'app.title'),
  description: t('en', 'app.description'),
};

export const viewport = { viewportFit: 'cover', themeColor: '#ffffff' };

const DARK_FIRST = "try{if(localStorage.getItem('persol_theme')==='dark')document.documentElement.classList.add('dark-first')}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir={t('fa', 'app.dir')} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/vendor/fonts/vazirmatn-arabic-5.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/vendor/fonts/vazirmatn-latin-7.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link href="/vendor/fonts.css" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="bg-[#f1f3f7] text-slate-900 antialiased font-['Yekan','IRANYekan','Vazirmatn','Plus_Jakarta_Sans',sans-serif] selection:bg-slate-300 selection:text-slate-900">
        {children}
        <Script id="dark-first" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: DARK_FIRST }} />
      </body>
    </html>
  );
}
