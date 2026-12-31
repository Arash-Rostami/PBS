import os from 'os';

let cachedServerGeo = null;
let geoLookup = null;
let geoLookupAt = 0;
const SERVER_GEO_TTL_MS = 15 * 60 * 1000;

function getServerGeo() {
  if (!geoLookup || Date.now() - geoLookupAt >= SERVER_GEO_TTL_MS) {
    geoLookupAt = Date.now();
    geoLookup = lookupServerGeo();
  }
  return geoLookup;
}

async function lookupServerGeo() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const resp = await fetch('https://ipwho.is/', { signal: controller.signal });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.success !== false) {
        cachedServerGeo = {
          country: data.country || 'Unknown',
          countryCode: data.country_code || '',
          region: data.region || '',
          city: data.city || 'Unknown',
          isp: data.connection?.isp || data.connection?.org || 'Cloud Node',
          timezone: data.timezone?.id || Intl.DateTimeFormat().resolvedOptions().timeZone,
          fetchedAt: Date.now()
        };
        return cachedServerGeo;
      }
    }
  } catch {
  } finally {
    clearTimeout(timer);
  }
  return cachedServerGeo;
}

export const TelemetryService = {
  async getSystemInfo(request) {
    const serverGeo = await getServerGeo();
    const totalMemMb = Math.round(os.totalmem() / (1024 * 1024));
    const freeMemMb = Math.round(os.freemem() / (1024 * 1024));
    const usedMemMb = Math.max(0, totalMemMb - freeMemMb);
    const host = request?.headers?.get('host') || 'localhost';
    const protocol = host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https';

    return {
      server: {
        platform: os.type(),
        release: os.release(),
        arch: os.arch(),
        nodeVersion: process.version,
        cpuCount: os.cpus().length,
        usedMemMb,
        totalMemMb,
        uptimeSeconds: Math.floor(process.uptime()),
        host,
        protocol,
        geo: serverGeo
          ? {
              city: serverGeo.city,
              region: serverGeo.region,
              country: serverGeo.country,
              countryCode: serverGeo.countryCode,
              isp: serverGeo.isp,
              timezone: serverGeo.timezone
            }
          : null
      },
      timestamp: new Date().toISOString()
    };
  }
};
