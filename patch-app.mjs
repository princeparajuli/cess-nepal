// Usage: put this file next to src/App.jsx, then run:  node patch-app.mjs
// It makes a backup (App.backup.jsx), fixes the dates to Magh 15, 16, 17 and adds design + animation upgrades.
import fs from 'node:fs'

const FILE = ['src/App.jsx', 'App.jsx', 'src/app.jsx'].find(f => fs.existsSync(f))
if (!FILE) { console.log('ERROR: App.jsx not found. Open the terminal in your project root (the folder that contains package.json and src) and run again.'); process.exit(1) }
console.log('Patching:', FILE)
let s = fs.readFileSync(FILE, 'utf8')
fs.writeFileSync(FILE.replace(/App\.jsx$/i, 'App.backup.jsx'), s)
const crlf = s.includes('\r\n')
s = s.replace(/\r\n/g, '\n')   // work with plain line endings
const original = s

let miss = 0
const rep = (a, b) => {
  if (!s.includes(a)) { console.log('NOT FOUND (already changed?):', a.slice(0, 70)); miss++; return }
  s = s.split(a).join(b)
}

/* ---------- 1. DATES: Magh 15, 16, 17 = Fri 29 to Sun 31 Jan 2027 ---------- */
rep("start: '2027-01-30T09:00:00+05:45'", "start: '2027-01-29T09:00:00+05:45'")
rep("calStart: '20270130', calEnd: '20270202'", "calStart: '20270129', calEnd: '20270201'")
rep('// Magh 16, 17, 18', '// Magh 15, 16, 17')
rep('Our grand event · Magh 16, 17 and 18, 2083', 'Our grand event · Magh 15, 16 and 17, 2083')
rep('<h3>Join us from Magh 16</h3>', '<h3>Join us from Magh 15</h3>')
rep('Magh 16, 17 and 18, 2083<br />Saturday 30 Jan to Monday 1 Feb 2027', 'Magh 15, 16 and 17, 2083<br />Friday 29 Jan to Sunday 31 Jan 2027')
rep('<span>Magh 16, 17 and 18, 2083</span><span>30 Jan – 1 Feb 2027</span>', '<span>Magh 15, 16 and 17, 2083</span><span>29 – 31 Jan 2027</span>')
rep('Magh 16–18', 'Magh 15–17')
rep('Join AADHAR 2083 on Magh 16, 17 and 18.', 'Join AADHAR 2083 on Magh 15, 16 and 17.')
s = s.replace(/\/\/ 16 Magh 2083 = Saturday, 30 January 2027[^\n]*/, '// 15 Magh 2083 = Friday, 29 January 2027 (double-check with Hamro Patro). Time is Nepal time (+05:45).')
s = s.replace(/const DAYS = \[[\s\S]*?\n\]\n/, `const DAYS = [
  ['15', 'Magh 2083', 'Friday, 29 January 2027', 'Day 1', 'Programme details will be announced soon.'],
  ['16', 'Magh 2083', 'Saturday, 30 January 2027', 'Day 2', 'Programme details will be announced soon.'],
  ['17', 'Magh 2083', 'Sunday, 31 January 2027', 'Day 3', 'Programme details will be announced soon.'],
]
`)

/* ---------- 2. DESIGN + ANIMATION UPGRADES (CSS only, appended last so they win) ---------- */
const EXTRA = `
/* ===== upgrades v2 ===== */
html{scrollbar-color:var(--hv) var(--ink);scrollbar-width:thin}
::-webkit-scrollbar{width:10px}::-webkit-scrollbar-track{background:var(--ink)}::-webkit-scrollbar-thumb{background:linear-gradient(var(--hv),var(--coral));border:2px solid var(--ink)}
.ruler i{background:linear-gradient(90deg,var(--teal),var(--hv),var(--coral));box-shadow:0 0 12px rgba(255,194,26,.7)}
/* richer entrance: blur + slight scale */
.pour{filter:blur(6px);transform:translateY(36px) scale(.97)}
.pour.in{filter:none;transform:none}
/* hero headline highlight shimmer + glow */
.hl{background:linear-gradient(100deg,#ffc21a 0%,#ffe38a 45%,#ffc21a 60%,#ff9d3d 100%);background-size:220% 100%;animation:shimmer 5s ease-in-out infinite;box-shadow:6px 6px 0 rgba(255,255,255,.25),0 0 40px rgba(255,194,26,.35)}
@keyframes shimmer{0%,100%{background-position:0 0}50%{background-position:100% 0}}
.hero h1 span:last-child{background:linear-gradient(90deg,#fff,#9cc3f0,#fff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 7s linear infinite;text-shadow:none}
.tag::before{animation:grow 2.4s var(--ease) infinite alternate}
@keyframes grow{from{width:.8rem}to{width:2rem}}
.evt{animation:chip 3.2s ease-in-out infinite}
@keyframes chip{0%,100%{box-shadow:0 0 0 0 rgba(255,194,26,.45)}50%{box-shadow:0 0 0 10px rgba(255,194,26,0)}}
/* buttons */
.btn{background:linear-gradient(120deg,#ffc21a,#ffb000 50%,#ffd04d);animation:btnp 3.5s ease-in-out infinite}
@keyframes btnp{0%,100%{box-shadow:4px 4px 0 rgba(255,255,255,.28),0 0 0 0 rgba(255,194,26,.5)}50%{box-shadow:4px 4px 0 rgba(255,255,255,.28),0 0 0 12px rgba(255,194,26,0)}}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 rgba(255,255,255,.28)}
.ghost{backdrop-filter:blur(4px);background:rgba(255,255,255,.04)}
/* nav */
.nav.solid{box-shadow:0 10px 30px rgba(0,0,0,.35)}
.brand .logo{transition:transform .5s var(--ease)}.brand:hover .logo{transform:rotate(-8deg) scale(1.08)}
/* band: gradient + skew accents */
.band{background:linear-gradient(90deg,#ffc21a,#ffb000,#ff9d3d,#ffb000,#ffc21a);background-size:200% 100%;animation:shimmer 12s linear infinite}
/* stats */
.stats div{transition:transform .35s var(--ease),border-color .3s,background .3s}
.stats div:hover{transform:translateY(-6px);background:rgba(255,255,255,.04)}
.stats b{background:linear-gradient(180deg,#fff,#9cc3f0);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 14px rgba(156,195,240,.35))}
/* titles */
.title::after{height:6px;width:min(100%,260px);background:linear-gradient(90deg,var(--hv),var(--coral),transparent)!important;background-size:100% 100%!important;border-radius:3px}
/* cursor spotlight on cards */
.act,.pil,.day,.ad-panel{--gx:50%;--gy:50%}
.pil,.day,.ad-panel{position:relative;overflow:hidden}
.act::after,.pil::after,.day::after,.ad-panel::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(260px circle at var(--gx) var(--gy),rgba(255,194,26,.16),transparent 60%)}
.act:hover::after,.pil:hover::after,.day:hover::after,.ad-panel:hover::after{opacity:1}
.pil,.day{transition:transform .35s var(--ease),border-color .3s,box-shadow .3s}
.pil:hover,.day:hover{transform:translateY(-6px);box-shadow:0 18px 36px rgba(0,0,0,.4)}
.ico{animation:icob 5s ease-in-out infinite}
@keyframes icob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.act:hover .ico{animation:none}
/* AADHAR */
.ad-title{filter:drop-shadow(0 0 30px rgba(255,194,26,.25))}
.ad-title em{background-size:200% 100%;animation:shimmer 4s ease-in-out infinite}
.ad-kick{animation:chip 3.2s ease-in-out infinite}
.ad-panel{border-image:linear-gradient(90deg,var(--hv),var(--coral),var(--violet)) 1;border-image-slice:1;border-width:4px 1px 1px 1px;border-style:solid}
.cd div{transition:transform .3s var(--ease)}.cd div:hover{transform:translateY(-4px)}
.cd b{text-shadow:0 0 18px rgba(255,194,26,.45)}
.day .dn b{background:linear-gradient(180deg,#ffc21a,#ff8a3d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.day{border-left-width:5px}
/* team cards */
.card .ph{box-shadow:0 8px 20px rgba(0,0,0,.3)}
.card:hover b{color:var(--hv)}
.card .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 60%,rgba(255,194,26,.25));opacity:0;transition:opacity .35s}
.card:hover .ph::after{opacity:1}
.card .ph img{transition:transform .6s var(--ease)}.card:hover .ph img{transform:scale(1.07)}
/* gallery / sponsors / form */
.glx button:hover{box-shadow:6px 6px 0 var(--hv)}
.spc .lg{border-radius:4px}
.form{border-image:linear-gradient(135deg,var(--hv),transparent 60%) 1;border-width:1px;border-style:solid}
.form input:focus,.form textarea:focus{box-shadow:0 0 0 4px rgba(255,194,26,.15)}
.top{animation:btnp 3.5s ease-in-out infinite}
/* section divider glow lines */
.sec{position:relative}
.sec::before{content:"";position:absolute;top:0;left:50%;transform:translateX(-50%);width:min(520px,70%);height:1px;background:linear-gradient(90deg,transparent,var(--hv),transparent);opacity:.55}
.sec>*:not(.floaters){position:relative;z-index:1}
@media(max-width:760px){.pour{filter:none;transform:translateY(24px)}.pour.in{transform:none}}
`
const marker = '@media(prefers-reduced-motion:reduce){'
if (!s.includes(marker)) { console.log('CSS marker not found'); miss++ }
else s = s.replace(marker, EXTRA + marker)

// reduced motion: also switch off the new blur
s = s.replace('.pour{opacity:1;transform:none}', '.pour{opacity:1;transform:none;filter:none}')

/* ---------- 3. cursor-spotlight effect (tiny JS) ---------- */
const hook = `  useEffect(() => { // cursor spotlight on cards
    const f = e => {
      const c = e.target.closest && e.target.closest('.act,.pil,.day,.ad-panel'); if (!c) return
      const r = c.getBoundingClientRect(); c.style.setProperty('--gx', (e.clientX - r.left) + 'px'); c.style.setProperty('--gy', (e.clientY - r.top) + 'px')
    }
    addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f)
  }, [])
`
const anchor = '  const move = e => {\n    const r = heroRef.current'
if (!s.includes(anchor)) { console.log('JS anchor not found'); miss++ }
else s = s.replace(anchor, hook + anchor)

if (s === original) { console.log('NOTHING CHANGED. Send me the lines printed above.'); process.exit(1) }
fs.writeFileSync(FILE, crlf ? s.replace(/\n/g, '\r\n') : s)
console.log('Dates now in file:', (s.match(/Magh 15/g) || []).length, 'x "Magh 15" | leftover "Magh 16, 17 and 18":', (s.match(/Magh 16, 17 and 18/g) || []).length)
console.log(miss ? `Done with ${miss} warning(s) above.` : 'All changes applied to ' + FILE + ' (backup saved as App.backup.jsx)')