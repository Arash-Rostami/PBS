import { NextResponse } from 'next/server';
import { RequestService } from '../../../services/RequestService';
import { t } from '../../../lib/lang';

export const POST = RequestService.withJsonBody(async (body) => {
  if (typeof body.email !== 'string' || !body.email.trim()) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }
  return NextResponse.json({
    success: true,
    message: t('fa', 'api.catalog_sent'),
    catalogUrl: '#'
  });
});
