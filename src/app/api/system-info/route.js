import { NextResponse } from 'next/server';
import { TelemetryService } from '../../../services/TelemetryService';

export async function GET(request) {
  const systemInfo = await TelemetryService.getSystemInfo(request);
  return NextResponse.json(systemInfo);
}
