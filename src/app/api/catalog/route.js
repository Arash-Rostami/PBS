import { NextResponse } from 'next/server';
import { DatabaseService } from '../../../services/DatabaseService';
import { MailService } from '../../../services/MailService';
import { RequestService } from '../../../services/RequestService';
import { PRODUCTS } from '../../../data/products';
import { validateContact } from '../../../lib/validation';

export const POST = RequestService.withRateLimit(RequestService.withJsonBody(async (body) => {
  const { fields, errors } = validateContact(body);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: 'A valid email or mobile number is required', fields: errors }, { status: 400 });
  }
  const request = { ...fields, product: Object.hasOwn(PRODUCTS, body.product) ? body.product : null };
  MailService.alert('catalog', request, DatabaseService.saveCatalogRequest(request));
  const catalogs = Object.entries(PRODUCTS).filter(([, p]) => p.catalogUrl).map(([id, p]) => ({ id, url: p.catalogUrl }));
  return NextResponse.json({ success: true, catalogs });
}));
