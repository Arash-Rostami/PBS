import { NextResponse } from 'next/server';
import { RequestService } from '../../../services/RequestService';
import { t } from '../../../lib/lang';

const badRequest = (error) => NextResponse.json({ error }, { status: 400 });

export const POST = RequestService.withJsonBody(async (body) => {
  if (typeof body.name !== 'string' || !body.name.trim()) {
    return badRequest('Name is required');
  }
  if (typeof body.email !== 'string' || !body.email.trim()) {
    return badRequest('Email is required');
  }
  return NextResponse.json({
    success: true,
    message: t('fa', 'api.proposal_sent'),
    requestId: `PR-2026-${Math.floor(1000 + Math.random() * 9000)}`
  });
});
