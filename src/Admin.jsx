import { useEffect, useState, useCallback } from 'react'
import { sb, SB_ON, CATEGORIES, pub } from './lib/supabase.js'

const CSS = `body{margin:0;background:#06142a;color:#eaf1fa;font:16px/1.5 system-ui,sans-serif}
.ad{max-width:900px;margin:0 auto;padding:1.5rem}.ad h1{margin:.2rem 0 1rem}.ad h3{margin:1.2rem 0 .5rem}
.ad input,.ad select,.ad textarea{font:inherit;color:#fff;background:#0a2347;border:1px solid #3c5a85;padding:.5rem;width:100%;box-sizing:border-box}
.ad label{display:block;margin:.5rem 0;font-size:.9rem}.ad button{font:inherit;font-weight:700;background:#ffc21a;color:#06142a;border:0;padding:.5rem 1rem;cursor:pointer;margin:.2rem .3rem .2rem 0}
.ad button.g{background:transparent;color:#fff;border:1px solid #3c5a85}.ad button.d{background:#ff7a59}
.ad .row{display:flex;gap:.6rem;align-items:center;justify-content:space-between;border:1px solid #3c5a85;padding:.6rem;margin:.4rem 0;flex-wrap:wrap}
.ad .ck{display:flex;gap:.5rem;align-items:center}.ad .ck input{width:auto}.ad img{height:56px;background:#fff;object-fit:contain}
.ad .ph{display:flex;gap:.6rem;align-items:center;margin:.4rem 0}.ad .ph input{flex:1}.err{color:#ff9b8f}`

const ext = f => (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
async function shrink(file, max = 1920) { // resize big photos in the browser before upload
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file
  const b = await createImageBitmap(file), s = Math.min(1, max / Math.max(b.width, b.height))
  const c = document.createElement('canvas'); c.width = Math.round(b.width * s); c.height = Math.round(b.height * s)
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height)
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85))
  return blob ? new File([blob], 'p.jpg', { type: 'image/jpeg' }) : file
}
async function upload(bucket, file) {
  const path = crypto.randomUUID() + '.' + ext(file)
  const { error } = await sb.storage.from(bucket).upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}
const ok = async p => { const { error, data } = await p; if (error) throw error; return data }

function Photos({ ev }) {
  const [ph, setPh] = useState([]), [busy, setBusy] = useState(false)
  const load = useCallback(async () => setPh(await ok(sb.from('gallery_photos').select('*').eq('event_id', ev.id).order('sort'))), [ev.id])
  useEffect(() => { load() }, [load])
  async function add(e) {
    setBusy(true)
    try {
      let n = ph.length
      for (const f of e.target.files) { const path = await upload('gallery', await shrink(f)); await ok(sb.from('gallery_photos').insert({ event_id: ev.id, path, sort: n++ })) }
    } catch (x) { alert(x.message) }
    e.target.value = ''; setBusy(false); load()
  }
  const cap = async (p, caption) => { await ok(sb.from('gallery_photos').update({ caption }).eq('id', p.id)) }
  const del = async p => { if (!confirm('Delete photo?')) return; await sb.storage.from('gallery').remove([p.path]); await ok(sb.from('gallery_photos').delete().eq('id', p.id)); load() }
  return <div><h3>Photos</h3>
    {ph.map(p => <div className="ph" key={p.id}><img src={pub('gallery', p.path)} alt="" /><input defaultValue={p.caption || ''} placeholder="Caption" onBlur={e => cap(p, e.target.value)} /><button className="d" onClick={() => del(p)}>Delete</button></div>)}
    <input type="file" accept="image/*" multiple onChange={add} disabled={busy} />{busy && <p>Uploading…</p>}</div>
}

function Manager({ table, order, fields, logo, row, extra }) {
  const [list, setList] = useState([]), [cur, setCur] = useState(null), [err, setErr] = useState(''), [file, setFile] = useState(null)
  const load = useCallback(async () => setList(await ok(sb.from(table).select('*').order(order[0], { ascending: order[1] }))), [table, order])
  useEffect(() => { load() }, [load])
  async function save(e) {
    e.preventDefault(); setErr('')
    try {
      const { id, created_at, ...v } = cur
      for (const f of fields) if (f.t === 'number') v[f.k] = Number(v[f.k] || 0); else if (v[f.k] === '') v[f.k] = null
      if (logo && file) { const old = v.logo_path; v.logo_path = await upload('sponsors', file); if (old) await sb.storage.from('sponsors').remove([old]) }
      const saved = id ? (await ok(sb.from(table).update(v).eq('id', id).select()))[0] : (await ok(sb.from(table).insert(v).select()))[0]
      setCur(saved); setFile(null); load()
    } catch (x) { setErr(x.message) }
  }
  async function del(r) {
    if (!confirm('Delete "' + (r.title || r.name) + '"?')) return
    if (table === 'gallery_events') { const ps = await ok(sb.from('gallery_photos').select('path').eq('event_id', r.id)); if (ps.length) await sb.storage.from('gallery').remove(ps.map(p => p.path)) }
    if (r.logo_path) await sb.storage.from('sponsors').remove([r.logo_path])
    await ok(sb.from(table).delete().eq('id', r.id)); setCur(null); load()
  }
  const set = k => e => setCur({ ...cur, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return <div>
    <button onClick={() => { setCur(Object.fromEntries(fields.map(f => [f.k, f.def ?? '']))); setFile(null) }}>+ New</button>
    {list.map(r => <div className="row" key={r.id}><span>{row(r)}</span><span><button className="g" onClick={() => { setCur(r); setFile(null) }}>Edit</button><button className="d" onClick={() => del(r)}>Delete</button></span></div>)}
    {cur && <form onSubmit={save}><h3>{cur.id ? 'Edit' : 'New'}</h3>
      {fields.map(f => f.t === 'check'
        ? <label className="ck" key={f.k}><input type="checkbox" checked={!!cur[f.k]} onChange={set(f.k)} />{f.l}</label>
        : <label key={f.k}>{f.l}{f.t === 'select' ? <select value={cur[f.k] || ''} onChange={set(f.k)}>{f.o.map(o => <option key={o}>{o}</option>)}</select>
          : f.t === 'text' ? <textarea rows="3" value={cur[f.k] || ''} onChange={set(f.k)} /> : <input type={f.t || 'text'} required={f.r} value={cur[f.k] ?? ''} onChange={set(f.k)} />}</label>)}
      {logo && <label>Logo {cur.logo_path && <img src={pub('sponsors', cur.logo_path)} alt="" />}<input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} /></label>}
      <button>Save</button><button type="button" className="g" onClick={() => setCur(null)}>Close</button>{err && <p className="err">{err}</p>}
      {cur.id && extra && extra(cur)}</form>}
  </div>
}

const GAL = [{ k: 'title', l: 'Title', r: 1 }, { k: 'category', l: 'Category', t: 'select', o: CATEGORIES, def: CATEGORIES[0] }, { k: 'event_date', l: 'Date', t: 'date' }, { k: 'description', l: 'Description', t: 'text' }, { k: 'published', l: 'Published', t: 'check' }]
const SPO = [{ k: 'name', l: 'Name', r: 1 }, { k: 'category', l: 'Category' }, { k: 'caption', l: 'Caption' }, { k: 'website', l: 'Website (https://…)' }, { k: 'sort_order', l: 'Display order', t: 'number', def: 0 }, { k: 'visible', l: 'Visible', t: 'check', def: true }]
const gOrder = ['created_at', false], sOrder = ['sort_order', true]

export default function Admin() {
  const [user, setUser] = useState(undefined), [tab, setTab] = useState('g'), [msg, setMsg] = useState('')
  useEffect(() => {
    document.title = 'CESS Admin'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m)
    if (!SB_ON) return
    const check = async s => { // server-side check: is_admin() runs in the database
      if (!s) return setUser(null)
      const { data } = await sb.rpc('is_admin')
      if (data === true) setUser(s.user); else { await sb.auth.signOut(); setMsg('This account is not authorised.'); setUser(null) }
    }
    sb.auth.getSession().then(({ data }) => check(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { if (!s) setUser(null) })
    return () => { sub.subscription.unsubscribe(); m.remove() }
  }, [])
  async function login(e) {
    e.preventDefault(); setMsg('')
    const f = new FormData(e.target)
    const { data, error } = await sb.auth.signInWithPassword({ email: f.get('e'), password: f.get('p') })
    if (error) return setMsg('Sign-in failed.')
    const { data: a } = await sb.rpc('is_admin')
    if (a === true) setUser(data.user); else { await sb.auth.signOut(); setMsg('This account is not authorised.') }
  }
  return <div className="ad"><style>{CSS}</style><h1>CESS Admin</h1>
    {!SB_ON ? <p className="err">Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).</p>
      : user === undefined ? <p>Loading…</p>
      : !user ? <form onSubmit={login}><label>Email<input name="e" type="email" required autoComplete="username" /></label><label>Password<input name="p" type="password" required autoComplete="current-password" /></label><button>Sign in</button>{msg && <p className="err">{msg}</p>}</form>
      : <><button className="g" onClick={() => sb.auth.signOut()}>Sign out</button><a href="/" style={{ color: '#9cc3f0' }}>← Site</a>
        <p><button className={tab === 'g' ? '' : 'g'} onClick={() => setTab('g')}>Gallery</button><button className={tab === 's' ? '' : 'g'} onClick={() => setTab('s')}>Sponsors</button></p>
        {tab === 'g'
          ? <Manager key="g" table="gallery_events" order={gOrder} fields={GAL} row={r => `${r.published ? '● ' : '○ '}${r.title} (${r.category})`} extra={ev => <Photos ev={ev} />} />
          : <Manager key="s" table="sponsors" order={sOrder} fields={SPO} logo row={r => `${r.visible ? '● ' : '○ '}${r.sort_order}. ${r.name}`} />}</>}
  </div>
}
