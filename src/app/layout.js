import '../styles/globals.css';
import { t } from '../lib/lang';

export const metadata = {
  title: t('fa', 'app.title'),
  description: t('en', 'app.description'),
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir={t('fa', 'app.dir')} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Vazirmatn:wght@200;300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="bg-[#0e1015] text-[#e2e8f0] antialiased font-['Yekan','IRANYekan','Vazirmatn','Plus_Jakarta_Sans',sans-serif] selection:bg-slate-300 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
