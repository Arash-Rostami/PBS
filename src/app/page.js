import App from '../App';
import { toView } from '../lib/views';
import { SeoService } from '../services/SeoService';

export async function generateMetadata({ searchParams }) {
  return SeoService.metadata(toView((await searchParams).view));
}

export default async function HomePage({ searchParams }) {
  const view = toView((await searchParams).view);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SeoService.structuredData(view) }} />
      <App initialView={view} />
    </>
  );
}
