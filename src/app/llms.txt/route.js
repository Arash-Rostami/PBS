import { SeoService } from '../../services/SeoService';

export const GET = () => new Response(SeoService.llmsText(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
