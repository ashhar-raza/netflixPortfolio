import { OWNER_EMAIL, VISIT_EMAIL, sendOwnerEmail, visitsEnabled } from './mail.js';
import { clientIp } from './chat.js';

const PRIVATE_IP = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|::1|0:0:0:0:0:0:0:1|localhost)/i;

async function readJson(req) {
  try {
    if (Number(req.headers['content-length']) > 1024) return {};
    let body = req.body;
    if (body === undefined) {
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1024) return {};
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString();
    }
    if (typeof body === 'string') body = body ? JSON.parse(body) : {};
    return body && typeof body === 'object' ? body : {};
  } catch {
    return {};
  }
}

export function createVisitHandler(env, request = fetch, notify = sendOwnerEmail) {
  const seen = new Map();
  return async function visit(req, res) {
    function send(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(405, { error: 'Send a POST request.' });
    }
    if (!visitsEnabled(env)) return send(200, { ok: true });
    const ip = clientIp(req, env);
    if ((seen.get(ip) || 0) > Date.now()) return send(200, { ok: true });
    const body = await readJson(req);
    if (Number(body.stayedMs) < 10_000) return send(200, { ok: true });
    const path = typeof body.path === 'string' ? body.path.slice(0, 200) : '/';
    let location = 'Unknown';
    if (ip && !PRIVATE_IP.test(ip)) {
      try {
        const geo = await request(`https://ipwho.is/${encodeURIComponent(ip)}`, { signal: AbortSignal.timeout(4000) });
        if (geo.ok) {
          const data = await geo.json();
          if (data.success !== false) location = [data.city, data.region, data.country].filter(Boolean).join(', ') || 'Unknown';
        }
      } catch { /* The email still includes the IP when lookup fails. */ }
    }
    try {
      await notify(env, {
        to: env.NOTIFY_EMAIL || VISIT_EMAIL,
        from: env.EMAIL_FROM || OWNER_EMAIL,
        subject: 'Someone opened your portfolio',
        text: `Someone stayed on the portfolio for at least 10 seconds.\n\nTime: ${new Date().toISOString()}\nIP: ${ip}\nLocation: ${location}\nPath: ${path}\nUser agent: ${String(req.headers['user-agent'] || 'unknown').slice(0, 300)}`,
      });
      seen.set(ip, Date.now() + 30 * 60 * 1000);
    } catch (err) {
      console.error('Visit email failed', err instanceof Error ? err.message : 'unknown');
    }
    return send(200, { ok: true });
  };
}
