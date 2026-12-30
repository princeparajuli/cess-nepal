import { useEffect, useState, useCallback } from 'react'
import { sb, SB_ON, CATEGORIES, pub } from './lib/supabase.js'

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');
:root{
  --ink:#06142a;--deep:#0a2347;--bp:#0f3a6b;--hv:#ffc21a;--sky:#9cc3f0;--steel:#a9bbd0;--paper:#eaf1fa;
  --teal:#35d1c0;--coral:#ff7a59;--ok:#5ee0a0;--line:rgba(156,195,240,.24);--card:rgba(10,35,71,.78);
  --head:'Archivo',system-ui,sans-serif;--body:'Inter',system-ui,sans-serif;--ease:cubic-bezier(.22,1,.36,1)
}
*{box-sizing:border-box;margin:0}
body{
  background:var(--ink);color:var(--paper);font:400 15px/1.6 var(--body);min-height:100vh;
  background-image:
    radial-gradient(ellipse at 50% 0,rgba(15,58,107,.55),transparent 65%),
    linear-gradient(rgba(156,195,240,.05) 1px,transparent 1px),
    linear-gradient(90deg,rgba(156,195,240,.05) 1px,transparent 1px);
  background-size:100% 100%,44px 44px,44px 44px;
  -webkit-font-smoothing:antialiased
}
a{color:inherit;text-decoration:none}
.ad{max-width:1120px;margin:0 auto;padding:1.5rem clamp(1rem,3vw,2rem) 4rem}

/* top bar */
.topbar{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;
  padding:1rem 1.3rem;margin-bottom:1.8rem;background:var(--card);backdrop-filter:blur(10px);
  border:1px solid var(--line);border-top:4px solid var(--hv);box-shadow:0 12px 30px rgba(0,0,0,.35)
}
.brand{display:flex;align-items:center;gap:.75rem}
.brand-mark{
  width:38px;height:38px;background:var(--hv);color:var(--ink);display:grid;place-items:center;
  font:800 1.1rem var(--head);box-shadow:3px 3px 0 rgba(255,255,255,.25)
}
.brand h1{font:800 1.35rem/1.1 var(--head);letter-spacing:-.02em;color:#fff}
.brand h1 span{color:var(--hv)}
.brand small{display:block;font-size:.78rem;color:var(--steel)}
.top-acts{display:flex;align-items:center;gap:.7rem}

/* buttons */
.btn,.gbtn,.dbtn{
  display:inline-flex;align-items:center;justify-content:center;gap:.45rem;
  font:700 .9rem var(--body);padding:.6rem 1.15rem;cursor:pointer;border:0;
  transition:transform .2s var(--ease),box-shadow .2s var(--ease),background .2s,border-color .2s,color .2s
}
.btn{background:var(--hv);color:var(--ink);box-shadow:3px 3px 0 rgba(255,255,255,.25)}
.btn:hover:not(:disabled){transform:translate(-2px,-2px);box-shadow:5px 5px 0 rgba(255,255,255,.28)}
.btn:active:not(:disabled){transform:translate(1px,1px);box-shadow:1px 1px 0 rgba(255,255,255,.25)}
.btn:disabled{opacity:.6;cursor:wait}
.gbtn{background:rgba(6,20,42,.55);color:#fff;border:1px solid var(--line)}
.gbtn:hover{border-color:var(--hv);color:var(--hv)}
.dbtn{background:rgba(255,122,89,.14);color:#ff9b8f;border:1px solid rgba(255,122,89,.45);padding:.45rem .8rem;font-size:.82rem}
.dbtn:hover{background:var(--coral);color:var(--ink);border-color:var(--coral)}

/* tabs */
.tabs{display:flex;gap:.6rem;margin-bottom:1.5rem;border-bottom:1px solid var(--line);padding-bottom:.9rem}
.tab{
  font:700 .95rem var(--head);letter-spacing:.01em;padding:.65rem 1.3rem;cursor:pointer;
  background:var(--card);color:var(--steel);border:1px solid var(--line);
  transition:all .25s var(--ease)
}
.tab:hover{color:#fff;border-color:rgba(255,194,26,.5)}
.tab.on{background:var(--hv);color:var(--ink);border-color:var(--hv);box-shadow:4px 4px 0 rgba(255,255,255,.22)}

/* split workspace */
.work{display:grid;grid-template-columns:1fr;gap:1.5rem;align-items:start}
.work.editing{grid-template-columns:1.05fr 1fr}
@media(max-width:860px){.work.editing{grid-template-columns:1fr}}

/* list panel */
.panel{background:var(--card);backdrop-filter:blur(8px);border:1px solid var(--line);padding:1.25rem}
.phead{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;padding-bottom:.8rem;border-bottom:1px solid var(--line)}
.phead h2{font:800 1.15rem var(--head);color:#fff}
.count{font-size:.8rem;color:var(--steel);font-weight:600}
.empty{padding:2.2rem 1rem;text-align:center;color:var(--steel);border:1px dashed var(--line);font-size:.92rem}

.rows{display:grid;gap:.65rem}
.row{
  display:flex;gap:.8rem;align-items:center;justify-content:space-between;
  background:rgba(6,20,42,.65);border:1px solid var(--line);border-left:3px solid transparent;
  padding:.75rem .9rem;transition:transform .2s var(--ease),border-color .2s,background .2s
}
.row:hover{border-color:rgba(255,194,26,.5);background:rgba(15,58,107,.35)}
.row.act{border-color:var(--hv);border-left-color:var(--hv);background:rgba(255,194,26,.08)}
.rinfo{display:flex;align-items:center;gap:.8rem;min-width:0;flex:1}
.rthumb{width:46px;height:46px;object-fit:contain;background:#fff;padding:4px;border-radius:4px;flex:none}
.rtitle{font:700 .98rem var(--head);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rmeta{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-top:.15rem;font-size:.8rem;color:var(--steel)}
.badge{
  display:inline-flex;align-items:center;gap:.3rem;font-size:.7rem;font-weight:700;
  text-transform:uppercase;letter-spacing:.05em;padding:.12rem .5rem;border-radius:2px
}
.badge.on{background:rgba(94,224,160,.16);color:var(--ok);border:1px solid rgba(94,224,160,.4)}
.badge.off{background:rgba(169,187,208,.12);color:var(--steel);border:1px solid rgba(169,187,208,.3)}
.racts{display:flex;gap:.45rem;flex:none}
.racts .gbtn{padding:.42rem .75rem;font-size:.82rem}

/* editor form */
.editor{
  background:var(--card);backdrop-filter:blur(10px);border:1px solid var(--hv);
  border-top:4px solid var(--hv);padding:1.4rem;box-shadow:6px 6px 0 var(--hv);
  position:sticky;top:1.2rem
}
.editor h3{font:800 1.25rem var(--head);color:#fff;margin-bottom:1rem;display:flex;align-items:center;justify-content:space-between}
.fld{display:grid;gap:.35rem;margin-bottom:.9rem;font-size:.86rem;font-weight:600;color:#dbe7f6}
.fld input,.fld select,.fld textarea{
  font:400 .95rem var(--body);color:#fff;background:rgba(6,20,42,.82);
  border:1px solid var(--line);padding:.65rem .8rem;width:100%;transition:border-color .2s,box-shadow .2s
}
.fld input:focus,.fld select:focus,.fld textarea:focus{outline:0;border-color:var(--hv);box-shadow:0 0 0 3px rgba(255,194,26,.16)}
.ck{
  display:flex;align-items:center;gap:.6rem;margin:.8rem 0 1.1rem;padding:.65rem .8rem;
  background:rgba(6,20,42,.55);border:1px solid var(--line);cursor:pointer;font-weight:600;color:#fff
}
.ck input{width:17px;height:17px;accent-color:var(--hv);cursor:pointer}
.logo-prev{
  display:flex;align-items:center;gap:1rem;margin:.4rem 0;padding:.6rem;
  background:rgba(6,20,42,.55);border:1px solid var(--line)
}
.logo-prev img{height:58px;max-width:140px;background:#fff;padding:4px;object-fit:contain}
.fbar{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem}
.err{color:#ff9b8f;font-size:.88rem;font-weight:600;margin-top:.7rem}
.oktxt{color:var(--ok);font-size:.84rem;font-weight:600}

/* photos manager */
.psec{margin-top:1.6rem;padding-top:1.3rem;border-top:1px solid var(--line)}
.psec h4{font:800 1.05rem var(--head);color:var(--hv);margin-bottom:.75rem;display:flex;align-items:center;justify-content:space-between}
.upzone{
  display:block;border:2px dashed rgba(255,194,26,.55);background:rgba(6,20,42,.55);
  padding:1rem;text-align:center;cursor:pointer;margin-bottom:1rem;transition:background .2s,border-color .2s
}
.upzone:hover{background:rgba(255,194,26,.08);border-color:var(--hv)}
.upzone strong{display:block;color:#fff;font-size:.92rem}
.upzone span{font-size:.8rem;color:var(--steel)}
.upzone input{display:none}
.pgrid{display:grid;gap:.65rem;max-height:380px;overflow:auto;padding-right:.2rem}
.ph{
  display:grid;grid-template-columns:68px 1fr auto;gap:.7rem;align-items:center;
  background:rgba(6,20,42,.7);border:1px solid var(--line);padding:.5rem
}
.ph img{width:68px;height:52px;object-fit:cover;background:var(--deep);border:1px solid var(--line)}
.ph input{
  font:400 .88rem var(--body);color:#fff;background:rgba(10,35,71,.7);
  border:1px solid var(--line);padding:.45rem .6rem;width:100%
}
.ph input:focus{outline:0;border-color:var(--hv)}

/* login card */
.login-wrap{min-height:calc(100vh - 6rem);display:grid;place-items:center}
.login{
  width:100%;max-width:420px;background:var(--card);backdrop-filter:blur(12px);
  border:1px solid var(--line);border-top:4px solid var(--hv);padding:2rem;box-shadow:8px 8px 0 var(--hv)
}
.login h2{font:800 1.6rem var(--head);color:#fff;margin-bottom:.3rem}
.login p{color:var(--steel);font-size:.92rem;margin-bottom:1.4rem}
.login .btn{width:100%;padding:.8rem;margin-top:.4rem}
`

const ext = f => (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')

async function shrink(file, max = 1920) {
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
  const [ph, setPh] = useState([]), [busy, setBusy] = useState(false), [savedId, setSavedId] = useState(null)
  const load = useCallback(async () => setPh(await ok(sb.from('gallery_photos').select('*').eq('event_id', ev.id).order('sort'))), [ev.id])
  useEffect(() => { load() }, [load])

  async function add(e) {
    if (!e.target.files?.length) return
    setBusy(true)
    try {
      let n = ph.length
      for (const f of e.target.files) {
        const path = await upload('gallery', await shrink(f))
        await ok(sb.from('gallery_photos').insert({ event_id: ev.id, path, sort: n++ }))
      }
    } catch (x) { alert(x.message) }
    e.target.value = ''; setBusy(false); load()
  }

  const cap = async (p, caption) => {
    if ((p.caption || '') === caption) return
    await ok(sb.from('gallery_photos').update({ caption }).eq('id', p.id))
    setSavedId(p.id)
    setTimeout(() => setSavedId(id => (id === p.id ? null : id)), 1500)
  }

  const del = async p => {
    if (!confirm('Delete this photo?')) return
    await sb.storage.from('gallery').remove([p.path])
    await ok(sb.from('gallery_photos').delete().eq('id', p.id))
    load()
  }

  return (
    <div className="psec">
      <h4><span>Event Photos ({ph.length})</span>{savedId && <span className="oktxt">✓ Caption saved</span>}</h4>
      <label className="upzone">
        <strong>{busy ? 'Uploading & optimizing photos…' : '+ Click to upload event photos'}</strong>
        <span>Supports JPG, PNG, WebP · Select multiple files at once</span>
        <input type="file" accept="image/*" multiple onChange={add} disabled={busy} />
      </label>
      <div className="pgrid">
        {ph.map(p => (
          <div className="ph" key={p.id}>
            <img src={pub('gallery', p.path)} alt="" />
            <input defaultValue={p.caption || ''} placeholder="Write photo caption…" onBlur={e => cap(p, e.target.value)} />
            <button type="button" className="dbtn" onClick={() => del(p)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function Manager({ title, singular, table, order, fields, logo, renderItem, extra }) {
  const [list, setList] = useState([]), [cur, setCur] = useState(null), [err, setErr] = useState(''), [file, setFile] = useState(null), [saving, setSaving] = useState(false)
  const load = useCallback(async () => setList(await ok(sb.from(table).select('*').order(order[0], { ascending: order[1] }))), [table, order])
  useEffect(() => { load() }, [load])

  async function save(e) {
    e.preventDefault(); setErr(''); setSaving(true)
    try {
      const { id, created_at, ...v } = cur
      for (const f of fields) {
        if (f.t === 'number') v[f.k] = Number(v[f.k] || 0)
        else if (v[f.k] === '') v[f.k] = null
      }
      if (logo && file) {
        const old = v.logo_path
        v.logo_path = await upload('sponsors', file)
        if (old) await sb.storage.from('sponsors').remove([old])
      }
      const saved = id
        ? (await ok(sb.from(table).update(v).eq('id', id).select()))[0]
        : (await ok(sb.from(table).insert(v).select()))[0]
      setCur(saved); setFile(null); load()
    } catch (x) { setErr(x.message) }
    finally { setSaving(false) }
  }

  async function del(r) {
    if (!confirm('Delete "' + (r.title || r.name) + '"?')) return
    if (table === 'gallery_events') {
      const ps = await ok(sb.from('gallery_photos').select('path').eq('event_id', r.id))
      if (ps.length) await sb.storage.from('gallery').remove(ps.map(p => p.path))
    }
    if (r.logo_path) await sb.storage.from('sponsors').remove([r.logo_path])
    await ok(sb.from(table).delete().eq('id', r.id))
    if (cur?.id === r.id) setCur(null)
    load()
  }

  const set = k => e => setCur({ ...cur, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const openNew = () => {
    setErr('')
    setCur(Object.fromEntries(fields.map(f => [f.k, f.def ?? ''])))
    setFile(null)
  }

  return (
    <div className={'work' + (cur ? ' editing' : '')}>
      <div className="panel">
        <div className="phead">
          <div>
            <h2>{title}</h2>
            <span className="count">{list.length} {list.length === 1 ? 'entry' : 'entries'}</span>
          </div>
          <button type="button" className="btn" onClick={openNew}>+ Add {singular}</button>
        </div>

        {list.length === 0 ? (
          <div className="empty">No {title.toLowerCase()} yet. Click <strong>+ Add {singular}</strong> to create one.</div>
        ) : (
          <div className="rows">
            {list.map(r => (
              <div className={'row' + (cur?.id === r.id ? ' act' : '')} key={r.id}>
                <div className="rinfo">{renderItem(r)}</div>
                <div className="racts">
                  <button type="button" className="gbtn" onClick={() => { setErr(''); setCur(r); setFile(null) }}>Edit</button>
                  <button type="button" className="dbtn" onClick={() => del(r)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {cur && (
        <form className="editor" onSubmit={save}>
          <h3>
            <span>{cur.id ? `Edit ${singular}` : `New ${singular}`}</span>
            <button type="button" className="gbtn" style={{ padding: '.3rem .65rem', fontSize: '.8rem' }} onClick={() => setCur(null)}>✕</button>
          </h3>

          {fields.map(f => f.t === 'check' ? (
            <label className="ck" key={f.k}>
              <input type="checkbox" checked={!!cur[f.k]} onChange={set(f.k)} />
              <span>{f.l}</span>
            </label>
          ) : (
            <label className="fld" key={f.k}>
              <span>{f.l}</span>
              {f.t === 'select' ? (
                <select value={cur[f.k] || ''} onChange={set(f.k)}>
                  {f.o.map(o => <option key={o}>{o}</option>)}
                </select>
              ) : f.t === 'text' ? (
                <textarea rows="3" value={cur[f.k] || ''} onChange={set(f.k)} />
              ) : (
                <input type={f.t || 'text'} required={f.r} value={cur[f.k] ?? ''} onChange={set(f.k)} />
              )}
            </label>
          ))}

          {logo && (
            <label className="fld">
              <span>Sponsor Logo</span>
              {cur.logo_path && (
                <div className="logo-prev">
                  <img src={pub('sponsors', cur.logo_path)} alt="" />
                  <span style={{ fontSize: '.8rem', color: 'var(--steel)' }}>Current logo</span>
                </div>
              )}
              <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
            </label>
          )}

          <div className="fbar">
            <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
            <button type="button" className="gbtn" onClick={() => setCur(null)}>Cancel</button>
          </div>
          {err && <p className="err">{err}</p>}
          {cur.id && extra && extra(cur)}
        </form>
      )}
    </div>
  )
}

const GAL = [
  { k: 'title', l: 'Event Title', r: 1 },
  { k: 'category', l: 'Category', t: 'select', o: CATEGORIES, def: CATEGORIES[0] },
  { k: 'event_date', l: 'Event Date', t: 'date' },
  { k: 'description', l: 'Description', t: 'text' },
  { k: 'published', l: 'Published on live website', t: 'check' },
]

const SPO = [
  { k: 'name', l: 'Sponsor Name', r: 1 },
  { k: 'category', l: 'Tier / Category (e.g. Title Sponsor)' },
  { k: 'caption', l: 'Short Caption' },
  { k: 'website', l: 'Website URL (https://…)' },
  { k: 'sort_order', l: 'Display Order (0 shows first)', t: 'number', def: 0 },
  { k: 'visible', l: 'Visible on live website', t: 'check', def: true },
]

const gOrder = ['created_at', false], sOrder = ['sort_order', true]

export default function Admin() {
  const [user, setUser] = useState(undefined), [tab, setTab] = useState('g'), [msg, setMsg] = useState('')

  useEffect(() => {
    document.title = 'CESS Admin Dashboard'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m)
    if (!SB_ON) return
    const check = async s => {
      if (!s) return setUser(null)
      const { data } = await sb.rpc('is_admin')
      if (data === true) setUser(s.user)
      else { await sb.auth.signOut(); setMsg('This account is not authorised.'); setUser(null) }
    }
    sb.auth.getSession().then(({ data }) => check(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { if (!s) setUser(null) })
    return () => { sub.subscription.unsubscribe(); m.remove() }
  }, [])

  async function login(e) {
    e.preventDefault(); setMsg('')
    const f = new FormData(e.target)
    const { data, error } = await sb.auth.signInWithPassword({ email: f.get('e'), password: f.get('p') })
    if (error) return setMsg('Invalid email or password.')
    const { data: a } = await sb.rpc('is_admin')
    if (a === true) setUser(data.user)
    else { await sb.auth.signOut(); setMsg('This account is not authorised.') }
  }

  return (
    <div className="ad">
      <style>{CSS}</style>

      {!SB_ON ? (
        <div className="login-wrap">
          <div className="login">
            <h2>Configuration Missing</h2>
            <p className="err">Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).</p>
          </div>
        </div>
      ) : user === undefined ? (
        <div className="login-wrap"><p style={{ color: 'var(--sky)', fontWeight: 600 }}>Verifying session…</p></div>
      ) : !user ? (
        <div className="login-wrap">
          <form className="login" onSubmit={login}>
            <div className="brand" style={{ marginBottom: '1.2rem' }}>
              <div className="brand-mark">C</div>
              <div>
                <h1>CESS <span>Admin</span></h1>
                <small>Pulchowk Campus Portal</small>
              </div>
            </div>
            <h2>Welcome back</h2>
            <p>Sign in with your authorized committee credentials.</p>
            <label className="fld"><span>Email</span><input name="e" type="email" required autoComplete="username" /></label>
            <label className="fld"><span>Password</span><input name="p" type="password" required autoComplete="current-password" /></label>
            <button className="btn">Sign in to dashboard</button>
            {msg && <p className="err">{msg}</p>}
            <div style={{ marginTop: '1.2rem', textAlign: 'center' }}>
              <a href="/" style={{ fontSize: '.85rem', color: 'var(--sky)' }}>← Back to CESS Nepal website</a>
            </div>
          </form>
        </div>
      ) : (
        <>
          <header className="topbar">
            <div className="brand">
              <div className="brand-mark">C</div>
              <div>
                <h1>CESS <span>Admin</span></h1>
                <small>Signed in as {user.email}</small>
              </div>
            </div>
            <div className="top-acts">
              <a href="/" className="gbtn">← View Live Site</a>
              <button type="button" className="gbtn" onClick={() => sb.auth.signOut()}>Sign out</button>
            </div>
          </header>

          <nav className="tabs" aria-label="Admin sections">
            <button type="button" className={'tab' + (tab === 'g' ? ' on' : '')} onClick={() => setTab('g')}>Event Gallery</button>
            <button type="button" className={'tab' + (tab === 's' ? ' on' : '')} onClick={() => setTab('s')}>Sponsors</button>
          </nav>

          {tab === 'g' ? (
            <Manager
              key="g"
              title="Gallery Events"
              singular="Event"
              table="gallery_events"
              order={gOrder}
              fields={GAL}
              renderItem={r => (
                <div style={{ minWidth: 0 }}>
                  <div className="rtitle">{r.title}</div>
                  <div className="rmeta">
                    <span className={'badge ' + (r.published ? 'on' : 'off')}>{r.published ? 'Published' : 'Draft'}</span>
                    <span>{r.category}</span>
                    {r.event_date && <span>· {r.event_date}</span>}
                  </div>
                </div>
              )}
              extra={ev => <Photos ev={ev} />}
            />
          ) : (
            <Manager
              key="s"
              title="Sponsors"
              singular="Sponsor"
              table="sponsors"
              order={sOrder}
              fields={SPO}
              logo
              renderItem={r => (
                <>
                  {r.logo_path && <img className="rthumb" src={pub('sponsors', r.logo_path)} alt="" />}
                  <div style={{ minWidth: 0 }}>
                    <div className="rtitle">#{r.sort_order} · {r.name}</div>
                    <div className="rmeta">
                      <span className={'badge ' + (r.visible ? 'on' : 'off')}>{r.visible ? 'Visible' : 'Hidden'}</span>
                      {r.category && <span>{r.category}</span>}
                    </div>
                  </div>
                </>
              )}
            />
          )}
        </>
      )}
    </div>
  )
}