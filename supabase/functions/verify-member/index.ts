// Supabase Edge Function: verify-member
// Looks up ONE roll number (e.g. 081BCE117) in the private Google Sheet and returns ONLY name + roll (no phone, no other columns).
// The sheet is read with a service account; credentials live in Supabase secrets, never in the website.
//
// Secrets required:  GOOGLE_SERVICE_ACCOUNT_JSON  (full JSON key)   MEMBERS_SHEET_ID  (id from the sheet URL)
// Optional:          ALLOWED_ORIGIN (e.g. https://yourdomain.com)

const ORIGIN = Deno.env.get('ALLOWED_ORIGIN') || '*'
const CORS = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

// keep only letters and digits, so "081 bce-117" and "081/BCE/117" all become 081BCE117
const norm = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
const ROLL_RE = /^\d{3}[A-Z]{3}\d{3}$/

/* ---- tiny per-instance rate limit (best effort) ---- */
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now(), win = (hits.get(ip) || []).filter(t => now - t < 60_000)
  win.push(now); hits.set(ip, win)
  if (hits.size > 5000) hits.clear()
  return win.length > 15
}

/* ---- Google auth (service account -> access token) ---- */
const b64u = (x: ArrayBuffer | string) => {
  const bytes = typeof x === 'string' ? new TextEncoder().encode(x) : new Uint8Array(x)
  let s = ''; bytes.forEach(b => (s += String.fromCharCode(b)))
  return btoa(s).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}
let tokenCache: { t: string; exp: number } | null = null
async function accessToken(): Promise<string> {
  if (tokenCache && tokenCache.exp > Date.now() + 60_000) return tokenCache.t
  const sa = JSON.parse(Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON') || '{}')
  const iat = Math.floor(Date.now() / 1000)
  const unsigned = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600,
  }))
  const der = Uint8Array.from(atob(String(sa.private_key).replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + b64u(sig) }),
  })
  const d = await r.json()
  if (!d.access_token) throw new Error('google auth failed')
  tokenCache = { t: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 }
  return d.access_token
}

/* ---- read every tab (batches 079-083), cache 60 s in memory only ---- */
type Row = { name: string; roll: string }
const LOOKS_LIKE_ROLL = /^\d{2,3}[A-Z]{3}\d{2,3}$/
let sheetCache: { rows: Row[]; exp: number } | null = null
async function loadRows(): Promise<Row[]> {
  if (sheetCache && sheetCache.exp > Date.now()) return sheetCache.rows
  const id = Deno.env.get('MEMBERS_SHEET_ID')
  const auth = { Authorization: 'Bearer ' + (await accessToken()) }
  const meta = await (await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}?fields=sheets.properties.title`, { headers: auth })).json()
  const titles: string[] = (meta.sheets || []).map((s: any) => s.properties.title)
  if (!titles.length) throw new Error('sheet unreadable')
  const q = titles.map(t => 'ranges=' + encodeURIComponent(`'${t.replace(/'/g, "''")}'`)).join('&')
  const vals = await (await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values:batchGet?${q}&majorDimension=ROWS`, { headers: auth })).json()
  const rows: Row[] = []
  // EVERY tab is read (083, 082, 081, 080, 079 ...). Columns are found from the DATA, not only the header text.
  for (const vr of vals.valueRanges || []) {
    const data: string[][] = vr.values || []
    if (!data.length) continue
    const width = Math.max(...data.map(r => r.length))
    // roll column = the column where most cells look like a roll number
    let ri = -1, best = 0
    for (let c = 0; c < width; c++) {
      const n = data.reduce((k, r) => k + (LOOKS_LIKE_ROLL.test(norm(r[c])) ? 1 : 0), 0)
      if (n > best) { best = n; ri = c }
    }
    if (ri < 0) continue
    // name column = header containing "name" (not mail/campus/file); else the column just left, then right, of the roll
    const hdr = data.slice(0, 15).find(r => r.some(c => /name/i.test(String(c)))) || []
    let ni = hdr.findIndex(c => /name/i.test(String(c)) && !/mail|campus|file|user/i.test(String(c)))
    if (ni < 0) ni = ri > 0 ? ri - 1 : ri + 1
    for (const r of data) {
      const roll = norm(r[ri]); if (!LOOKS_LIKE_ROLL.test(roll)) continue
      rows.push({ roll, name: String(r[ni] ?? '').trim() })
    }
  }
  if (!rows.length) throw new Error('no roll numbers found in any tab')
  sheetCache = { rows, exp: Date.now() + 60_000 }
  return rows
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405)
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  if (limited(ip)) return json({ ok: false, error: 'rate' }, 429)
  let roll = ''
  try { roll = norm((await req.json()).roll) } catch { /* fallthrough */ }
  if (!ROLL_RE.test(roll)) return json({ ok: false, error: 'invalid' }, 400)
  try {
    const found = (await loadRows()).filter(r => r.roll === roll).map(r => ({ name: r.name, roll: r.roll }))
    return json({ ok: true, found: found.slice(0, 3) })   // only the requested roll, never the sheet
  } catch (e) {
    console.error('verify-member', e instanceof Error ? e.message : e)
    return json({ ok: false, error: 'server' }, 500)
  }
})
