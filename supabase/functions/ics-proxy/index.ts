// Supabase Edge Function: ics-proxy
// Stáhne veřejný ICS odkaz na straně serveru, aby ho prohlížeč mohl zobrazit (obejde CORS).
// Nasazení:  supabase functions deploy ics-proxy --no-verify-jwt
// Funkce sama ověří přihlášeného uživatele Enkidu (Authorization: Bearer <access token>).
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGINS = ['https://mr-kothy.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000'];
const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 15000;

function cors(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin',
  };
}

function blockedHost(host: string): boolean {
  const h = host.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h.includes(':')) return true; // IPv6 literály nepovolujeme
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  return false;
}

Deno.serve(async (req: Request) => {
  const headers = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  if (req.method !== 'GET') return new Response('Method not allowed', {status: 405, headers});

  const auth = req.headers.get('authorization') ?? '';
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {global: {headers: {Authorization: auth}}});
  const {data, error} = await supabase.auth.getUser();
  if (error || !data?.user) return new Response('Unauthorized', {status: 401, headers});

  const raw = new URL(req.url).searchParams.get('url') ?? '';
  let target: URL;
  try {
    target = new URL(raw.replace(/^webcals?:\/\//i, 'https://'));
  } catch {
    return new Response('Bad url', {status: 400, headers});
  }
  if (!['https:', 'http:'].includes(target.protocol) || blockedHost(target.hostname)) return new Response('Forbidden url', {status: 400, headers});

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const upstream = await fetch(target.href, {signal: ctrl.signal, headers: {'User-Agent': 'Enkidu-ICS/1.0', 'Accept': 'text/calendar, text/plain, */*'}});
    if (!upstream.ok || !upstream.body) return new Response('Upstream ' + upstream.status, {status: 502, headers});
    const reader = upstream.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) return new Response('Too large', {status: 413, headers});
      chunks.push(value);
    }
    const body = new Blob(chunks);
    return new Response(body, {status: 200, headers: {...headers, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=300'}});
  } catch {
    return new Response('Fetch failed', {status: 502, headers});
  } finally {
    clearTimeout(timer);
  }
});
