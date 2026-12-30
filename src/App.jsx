import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import './extra.css'
import { SB_ON, CATEGORIES, useSponsors, useGallery, useEditions, submitArticle, normRoll, ROLL_RE, verifyMember } from './lib/supabase.js'

// BRIDGE magazine + article submission: code is in place but there is no admin screen for it yet, so it stays hidden.
const BRIDGE_READY = false
const Admin = lazy(() => import('./Admin.jsx'))

/* ---------- decorative truss pattern used by the fixed page backdrop ---------- */
const TRUSS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" fill="none" stroke="#9cc3f0" stroke-opacity=".13" stroke-width="1.5"><path d="M0 119.5H240M0 .5H240M0 120L60 0L120 120L180 0L240 120"/><circle cx="60" cy="0" r="3"/><circle cx="120" cy="120" r="3"/><circle cx="180" cy="0" r="3"/></svg>`
const TRUSS = `url("data:image/svg+xml,${encodeURIComponent(TRUSS_SVG)}")`

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
:root{--ink:#06142a;--deep:#0a2347;--bp:#0f3a6b;--hv:#ffc21a;--sky:#9cc3f0;--steel:#a9bbd0;--paper:#eaf1fa;--teal:#35d1c0;--violet:#8b93ff;--coral:#ff7a59;
--line:rgba(156,195,240,.24);--card:rgba(10,35,71,.74);
--head:'Archivo','Helvetica Neue',Arial,sans-serif;--body:'Inter',system-ui,sans-serif;--ease:cubic-bezier(.22,1,.36,1)}
*{box-sizing:border-box;margin:0}
img,svg,video{max-width:100%}
::selection{background:var(--hv);color:var(--ink)}
html{scroll-behavior:smooth;scroll-padding-top:72px;scrollbar-color:var(--hv) var(--ink);scrollbar-width:thin}
::-webkit-scrollbar{width:10px}::-webkit-scrollbar-track{background:var(--ink)}::-webkit-scrollbar-thumb{background:linear-gradient(var(--hv),var(--coral));border:2px solid var(--ink)}
body{font:400 1.0625rem/1.7 var(--body);color:var(--paper);background:var(--ink);overflow-x:hidden;-webkit-font-smoothing:antialiased}
a{color:inherit}
p{text-wrap:pretty}h1,h2,h3{text-wrap:balance}
:focus-visible{outline:3px solid var(--hv);outline-offset:3px}
.skip{position:fixed;left:8px;top:-60px;z-index:100;background:var(--hv);color:var(--ink);padding:.5rem 1rem;font-weight:600}
.skip:focus{top:8px}
.wrap{width:min(1120px,100% - 2.5rem);margin-inline:auto}
h1,h2,h3{font-family:var(--head);font-weight:800;line-height:1.08;letter-spacing:-.02em}

/* ===== fixed animated 3D blueprint backdrop ===== */
.backdrop{position:fixed;inset:-40px;z-index:-1;pointer-events:none;
background-image:linear-gradient(rgba(156,195,240,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(156,195,240,.06) 1px,transparent 1px),${TRUSS};
background-size:48px 48px,48px 48px,240px 120px;animation:drift 90s linear infinite;
transform:translate3d(0,calc(var(--scroll-y,0px)*-0.06),0);will-change:transform}
.backdrop::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0,rgba(15,58,107,.55),transparent 65%),radial-gradient(circle at 92% 28%,rgba(53,209,192,.14),transparent 42%),radial-gradient(circle at 6% 72%,rgba(139,147,255,.16),transparent 44%),linear-gradient(transparent 55%,rgba(6,20,42,.78))}
@keyframes drift{to{background-position:48px 48px,48px 48px,240px 120px}}

/* progress ruler */
.ruler{position:fixed;inset:0 0 auto;height:6px;z-index:60;background:var(--ink);background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 1px,transparent 1px 10px)}
.ruler i{display:block;height:100%;background:linear-gradient(90deg,var(--teal),var(--hv),var(--coral));box-shadow:0 0 14px rgba(255,194,26,.8);transform-origin:left;transform:scaleX(var(--sp));will-change:transform}

/* nav */
.nav{position:fixed;inset:6px 0 auto;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:.9rem clamp(1rem,4vw,3rem);color:#fff;transition:background .35s var(--ease),padding .35s var(--ease),box-shadow .35s}
.nav.solid{background:rgba(6,20,42,.92);backdrop-filter:blur(12px);padding-block:.55rem;border-bottom:1px solid var(--line);box-shadow:0 12px 32px rgba(0,0,0,.4)}
.brand{display:flex;align-items:center;gap:.65rem;font:800 1.35rem var(--head);text-decoration:none;letter-spacing:0}
.brand .logo{transition:transform .5s var(--ease)}.brand:hover .logo{transform:rotate(-8deg) scale(1.08)}
.brand svg{width:30px;height:30px;stroke:var(--hv);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.brand span{color:var(--hv)}
.nav nav{display:flex;align-items:center;gap:1.6rem}
.nav nav a{text-decoration:none;font-weight:500;position:relative;padding:.3rem 0;transition:color .25s}
.nav nav a:not(.cta)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--hv);transform:scaleX(0);transform-origin:left;transition:transform .3s var(--ease)}
.nav nav a:hover::after,.nav nav a.cur::after{transform:scaleX(1)}
.cta{background:var(--hv);color:var(--ink);padding:.5rem 1.1rem!important;font-weight:700;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));transition:filter .2s,transform .2s}
.cta:hover{filter:brightness(1.1);transform:translateY(-2px)}
.burger{display:none;background:none;border:0;width:44px;height:44px;cursor:pointer;position:relative}
.burger i{position:absolute;left:10px;right:10px;height:2px;background:#fff;transition:transform .3s}
.burger i:first-child{top:16px}.burger i:last-child{top:26px}
.burger[aria-expanded=true] i:first-child{transform:translateY(5px) rotate(45deg)}
.burger[aria-expanded=true] i:last-child{transform:translateY(-5px) rotate(-45deg)}

/* buttons */
.btn,.ghost{display:inline-block;font:700 1rem var(--body);padding:.95rem 1.9rem;text-decoration:none;border:0;cursor:pointer;position:relative;overflow:hidden;transition:transform .25s var(--ease),box-shadow .25s var(--ease),color .3s,border-color .3s}
.btn{background:linear-gradient(120deg,#ffc21a,#ffb000 50%,#ffd04d);color:var(--ink);box-shadow:4px 4px 0 rgba(255,255,255,.28);animation:btnp 3.5s ease-in-out infinite}
@keyframes btnp{0%,100%{box-shadow:4px 4px 0 rgba(255,255,255,.28),0 0 0 0 rgba(255,194,26,.5)}50%{box-shadow:4px 4px 0 rgba(255,255,255,.28),0 0 0 12px rgba(255,194,26,0)}}
.btn::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,var(--ink) 0 10px,#17365f 10px 20px);transform:translateY(101%);transition:transform .4s var(--ease)}
.btn:hover::before{transform:none}.btn:hover{color:var(--hv);transform:translate(-2px,-3px);box-shadow:6px 6px 0 rgba(255,255,255,.28)}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 rgba(255,255,255,.28)}
.btn>span{position:relative;z-index:1}
.btn:disabled{opacity:.6;cursor:wait}
.ghost{color:#fff;border:2px solid rgba(255,255,255,.45);backdrop-filter:blur(4px);background:rgba(255,255,255,.04)}
.ghost:hover{border-color:var(--hv);color:var(--hv);transform:translateY(-2px)}
.acts{display:flex;flex-wrap:wrap;gap:.9rem}

/* 3D scroll-driven entrance */
.pour{opacity:0;filter:blur(6px);transform:perspective(1100px) rotateX(10deg) translate3d(0,40px,-30px) scale(.96);transform-origin:top center;transition:opacity .85s var(--ease) var(--d),transform .85s var(--ease) var(--d),filter .85s var(--ease) var(--d);will-change:transform,opacity}
.pour.in{opacity:1;filter:none;transform:perspective(1100px) rotateX(0deg) translate3d(0,0,0) scale(1)}

/* ===== 3D hero ===== */
.hero{--mx:50%;--my:40%;--px:0;--py:0;position:relative;min-height:100svh;display:flex;align-items:flex-start;color:#fff;overflow:hidden;padding:7.5rem 0 0;perspective:1200px;
background:radial-gradient(circle at 78% 92%,rgba(255,194,26,.28),transparent 42%),radial-gradient(circle at 10% 20%,rgba(53,209,192,.22),transparent 40%),radial-gradient(circle at 60% 0,rgba(139,147,255,.3),transparent 48%),linear-gradient(#0b2e5a,rgba(6,20,42,.2));cursor:crosshair}
.g1,.g2{position:absolute;inset:-40px;pointer-events:none;transform:translate3d(calc(var(--px)*-18px),calc(var(--py)*-18px),0) rotateX(calc(var(--py)*4deg)) rotateY(calc(var(--px)*-4deg));transition:transform .2s ease-out}
.g1{background:linear-gradient(rgba(156,195,240,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(156,195,240,.13) 1px,transparent 1px);background-size:48px 48px}
.g2{background:linear-gradient(rgba(255,194,26,.45) 1px,transparent 1px),linear-gradient(90deg,rgba(255,194,26,.45) 1px,transparent 1px);background-size:48px 48px;
-webkit-mask:radial-gradient(circle 180px at var(--mx) var(--my),#000,transparent);mask:radial-gradient(circle 180px at var(--mx) var(--my),#000,transparent)}
.hero .wrap{position:relative;z-index:3;pointer-events:none;transform-style:preserve-3d;transform:rotateX(calc(var(--py)*-4deg)) rotateY(calc(var(--px)*5deg)) translateZ(24px);transition:transform .22s ease-out}
.hero .wrap a{pointer-events:auto}
.tag{font-weight:600;color:var(--sky);margin-bottom:1.1rem;padding-left:2.8rem;position:relative;letter-spacing:.04em;text-transform:uppercase;font-size:.9rem}
.tag::before{content:"";position:absolute;left:0;top:50%;width:2rem;height:2px;background:var(--hv);animation:grow 2.4s var(--ease) infinite alternate}
@keyframes grow{from{width:.8rem}to{width:2rem}}
.hero h1{font-size:clamp(2.7rem,5.6vw,5.2rem);line-height:1.05;font-weight:800;color:#fff;text-shadow:0 6px 28px rgba(6,20,42,.75);transform-style:preserve-3d}
.hero h1 span{display:block}
.hl{color:#06142a;-webkit-text-fill-color:#06142a;text-shadow:none;background:linear-gradient(100deg,#ffc21a 0%,#ffe38a 45%,#ffc21a 60%,#ff9d3d 100%);background-size:220% 100%;animation:shimmer 5s ease-in-out infinite;width:fit-content;padding:.02em .18em;margin:.06em 0 .06em -.04em;box-shadow:6px 6px 0 rgba(255,255,255,.25),0 0 40px rgba(255,194,26,.35);position:relative;z-index:1;transform:translateZ(18px)}
@keyframes shimmer{0%,100%{background-position:0 0}50%{background-position:100% 0}}
.hero h1 span:last-child{background:linear-gradient(90deg,#fff,#9cc3f0,#fff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 7s linear infinite;text-shadow:none}
.lead{max-width:30rem;font-size:1.1rem;margin:1.2rem 0 1.6rem;color:#dbe7f6}
.hero .copy{max-width:34rem}

/* click / tap 3D survey burst */
.rip{position:fixed;z-index:95;pointer-events:none;width:0;height:0}
.rip::before{content:"";position:absolute;left:-50px;top:-50px;width:100px;height:100px;border:2px solid var(--hv);border-radius:50%;animation:rip .95s var(--ease) forwards;box-shadow:0 0 20px rgba(255,194,26,.4)}
.rip[data-l]::after{content:attr(data-l);position:absolute;left:14px;top:-26px;white-space:nowrap;font:600 .78rem var(--body);color:var(--hv);background:rgba(6,20,42,.88);border:1px solid rgba(255,194,26,.4);padding:2px 7px;animation:ripl 1.4s forwards}
.rip i{position:absolute;background:var(--hv);animation:ripl 1.1s forwards}
.rip i:nth-child(1){left:-16px;top:-1px;width:32px;height:2px}.rip i:nth-child(2){left:-1px;top:-16px;width:2px;height:32px}
.rip b{position:absolute;width:6px;height:6px;background:var(--pc,var(--hv));transform:translate(-3px,-3px);animation:spark .85s var(--ease) forwards}
@keyframes spark{0%{opacity:1;transform:translate(-3px,-3px) scale(1) rotate(0deg)}100%{opacity:0;transform:translate(var(--tx),var(--ty)) scale(.2) rotate(180deg)}}
@keyframes rip{from{transform:scale(.15);opacity:1}to{transform:scale(1.55);opacity:0}}
@keyframes ripl{0%,60%{opacity:1}100%{opacity:0}}

/* hero construction scene (3D perspective layer) */
.scene{position:absolute;right:0;bottom:0;width:min(60%,calc(52vh*2.4));height:auto;aspect-ratio:1200/500;z-index:1;overflow:visible;
transform:translate3d(calc(var(--px)*-18px),calc(var(--py)*-8px),0) rotateY(calc(var(--px)*-3.5deg)) rotateX(calc(var(--py)*2.5deg));transition:transform .25s ease-out;will-change:transform}
.scene *{vector-effect:non-scaling-stroke}
.scene .ln{fill:none;stroke:var(--sky);stroke-width:1.5;stroke-linecap:round}
.scene .d{vector-effect:none;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.6s var(--ease) forwards;animation-delay:calc(.5s + var(--i,0)*.07s)}
.scene .deck{stroke:var(--hv);stroke-width:5}
.scene .py{stroke:#fff;stroke-width:6}
.scene .cab{stroke:var(--sky);stroke-width:1.4}
.scene .col{stroke:#fff;stroke-width:2.5;fill:none}
.scene .slab{stroke:var(--hv);stroke-width:4;fill:none}
.scene .fl{transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);animation:rise .9s var(--ease) forwards;animation-delay:calc(1.2s + var(--f)*.9s)}
@keyframes rise{to{transform:scaleY(1)}}
@keyframes draw{to{stroke-dashoffset:0}}
.scene .land{fill:rgba(6,20,42,.92);stroke:var(--sky);stroke-width:1.5}
.scene .dim{stroke:var(--sky);stroke-width:1;stroke-dasharray:5 4;opacity:.7;fill:none}
.scene text{font:600 13px var(--body);fill:var(--sky);opacity:.85}
.crane-jib{transform-box:view-box;transform-origin:370px 110px;animation:swing 14s ease-in-out infinite}
@keyframes swing{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
.rope{transform-box:view-box;transform-origin:500px 114px;animation:lift 9s ease-in-out infinite}
.load{animation:liftl 9s ease-in-out infinite}
@keyframes lift{0%,8%,92%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@keyframes liftl{0%,8%,92%,100%{transform:translateY(-78px)}50%{transform:translateY(0)}}
.water path{fill:none;stroke:var(--sky);stroke-width:1.3;opacity:.5;animation:flow 6s linear infinite}
.water path:nth-child(2){animation-duration:9s;opacity:.32}.water path:nth-child(3){animation-duration:13s;opacity:.2}
@keyframes flow{to{transform:translateX(40px)}}
.car{fill:#fff;animation:drive 10s linear infinite}
.car.b{fill:var(--hv);animation-duration:14s;animation-delay:-6s}
@keyframes drive{to{transform:translateX(1150px)}}
.blink{animation:blink 1.6s steps(2) infinite;fill:#ff5a4d}
@keyframes blink{50%{opacity:.1}}

/* topic band */
.band{background:linear-gradient(90deg,#ffc21a,#ffb000,#ff9d3d,#ffb000,#ffc21a);background-size:200% 100%;animation:shimmer 12s linear infinite;color:var(--ink);overflow:hidden;white-space:nowrap;padding:.8rem 0;border-block:8px solid transparent;border-image:repeating-linear-gradient(-45deg,var(--ink) 0 12px,var(--hv) 12px 24px) 8;position:relative;z-index:2}
.band div{display:inline-block;animation:marq 48s linear infinite}
.band:hover div{animation-play-state:paused}
.band span{font:700 1.1rem var(--head);margin-right:2.5rem;text-transform:uppercase;letter-spacing:.03em}
.band span::after{content:"+";margin-left:2.5rem;font-weight:400}
@keyframes marq{to{transform:translateX(-25%)}}

/* stats */
.stats{display:grid;grid-template-columns:repeat(3,1fr);margin-block:-1px 0;background:linear-gradient(90deg,rgba(10,35,71,.9),rgba(30,40,115,.85),rgba(8,80,98,.85));backdrop-filter:blur(6px);border:1px solid var(--line);border-top:0;padding-block:2.4rem}
.stats div{padding:0 1.6rem;border-left:3px solid var(--hv);transition:transform .35s var(--ease),border-color .3s,background .3s}
.stats div:hover{transform:translateY(-6px);background:rgba(255,255,255,.04)}
.stats b{display:block;font:800 clamp(2.4rem,5.5vw,4rem)/1 var(--head);background:linear-gradient(180deg,#fff,#9cc3f0);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 14px rgba(156,195,240,.35));font-variant-numeric:tabular-nums}
.stats span{color:var(--steel);font-weight:500;letter-spacing:.04em;text-transform:uppercase;font-size:.85rem}

/* sections */
section{position:relative}
.sec{padding-block:clamp(4.5rem,9vw,7.5rem);position:relative}
.sec::before{content:"";position:absolute;top:0;left:50%;transform:translateX(-50%);width:min(520px,70%);height:1px;background:linear-gradient(90deg,transparent,var(--hv),transparent);opacity:.55}
.about-bg{background:radial-gradient(circle at 6% 6%,rgba(53,209,192,.18),transparent 42%),radial-gradient(circle at 96% 62%,rgba(139,147,255,.18),transparent 46%),linear-gradient(rgba(6,20,42,.84),rgba(8,32,66,.84))}
.bp-bg{background:radial-gradient(circle at 90% 8%,rgba(53,209,192,.16),transparent 42%),linear-gradient(135deg,rgba(15,58,107,.72),rgba(38,34,112,.8))}
.team-bg{background:radial-gradient(circle at 94% 4%,rgba(255,194,26,.13),transparent 38%),radial-gradient(circle at 4% 68%,rgba(53,209,192,.17),transparent 44%),linear-gradient(rgba(7,30,60,.86),rgba(6,20,42,.92))}
.ct-bg{background:radial-gradient(circle at 8% 90%,rgba(255,194,26,.14),transparent 40%),radial-gradient(circle at 92% 10%,rgba(139,147,255,.2),transparent 45%),linear-gradient(135deg,rgba(15,58,107,.74),rgba(30,28,100,.82))}
.two{display:grid;grid-template-columns:1fr 1.4fr;gap:3rem;align-items:start}
.title{font-size:clamp(2.2rem,4.4vw,3.2rem);position:relative;padding-bottom:1.1rem;margin-bottom:2rem;color:#fff;font-weight:800}
.title::after{content:"";position:absolute;left:0;bottom:0;height:6px;width:min(100%,260px);transform:scaleX(0);transform-origin:left;transition:transform 1s var(--ease) .2s;
background:linear-gradient(90deg,var(--hv),var(--coral),transparent);border-radius:3px}
.title.in::after{transform:none}
.prose{max-width:40rem;color:var(--steel)}.prose p+p{margin-top:1rem}
.big{font-size:clamp(1.25rem,2.4vw,1.5rem);line-height:1.55;font-weight:500;color:#fff}

/* 3D interactive cards (universal tilt + specular highlight) */
.act,.pil,.day,.ad-panel,.card,.spc,.evc{--rx:0deg;--ry:0deg;--gx:50%;--gy:50%;--tz:0px;
transform:perspective(950px) rotateX(var(--rx)) rotateY(var(--ry)) translate3d(0,var(--ty,0px),var(--tz));
transition:transform .28s var(--ease),border-color .3s,box-shadow .3s;transform-style:preserve-3d;will-change:transform}
.act:hover,.pil:hover,.day:hover,.ad-panel:hover,.card:hover,.spc:hover,.evc:hover{--ty:-6px;--tz:14px}
.pil,.day,.ad-panel{position:relative;overflow:hidden}
.act::after,.pil::after,.day::after,.ad-panel::after,.evc::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(280px circle at var(--gx) var(--gy),rgba(255,194,26,.2),transparent 62%)}
.act:hover::after,.pil:hover::after,.day:hover::after,.ad-panel:hover::after,.evc:hover::after{opacity:1}

/* about */
.sub{margin:-1rem 0 2.2rem;color:var(--steel);max-width:36rem}
.ab-head{align-items:start}
.chips{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.4rem}
.chips span{border:1px solid var(--line);background:var(--card);padding:.35rem .85rem;font-size:.9rem;font-weight:500;color:#dbe7f6;transition:transform .25s var(--ease),border-color .25s}
.chips span:hover{transform:translateY(-3px);border-color:var(--hv)}
.pillars{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:1.2rem;margin-top:3rem}
.pil{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--ac,var(--hv));padding:1.5rem}
.pil:hover{box-shadow:0 20px 38px rgba(0,0,0,.45)}
.pil h3{font-size:1.2rem;color:#fff;margin-bottom:.4rem}
.pil p{color:var(--steel);font-size:.98rem;line-height:1.6}
.ab-more{display:grid;grid-template-columns:1.2fr 1fr;gap:3rem;align-items:start;margin-top:3.5rem}
.ab-more .lab{margin-top:0}
.story{border:1px solid var(--line);background:var(--card);padding:1.2rem 1.4rem}
.story summary{cursor:pointer;font:700 1.15rem var(--head);color:#fff;list-style:none;display:flex;justify-content:space-between;align-items:center}
.story summary::-webkit-details-marker{display:none}
.story summary::after{content:"+";color:var(--hv);font-size:1.6rem;line-height:1}
.story[open] summary::after{content:"–"}
.story p{margin-top:1rem;color:var(--steel);max-width:62ch}

/* team groups */
.grp+.grp{margin-top:3rem}
.gt{font-size:1.05rem;color:var(--hv);margin-bottom:1.2rem;padding-bottom:.6rem;border-bottom:1px solid var(--line)}
.team-toggle{margin-top:2.4rem;text-align:center}

/* about photos */
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2rem;margin-top:3.5rem}
.gal figure{overflow:hidden;border:2px solid var(--line);box-shadow:6px 6px 0 var(--hv);aspect-ratio:4/3;background:var(--deep);transition:transform .4s var(--ease),box-shadow .4s}
.gal figure:hover{transform:translateY(-6px) rotate(-.6deg);box-shadow:10px 10px 0 var(--hv)}
.gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s var(--ease)}
.gal figure:hover img{transform:scale(1.07)}

/* floating structural shapes */
.floaters{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.floaters svg{position:absolute;fill:none;stroke:var(--sky);stroke-width:1.2;opacity:.18;animation:float var(--t) ease-in-out infinite;animation-delay:var(--dl)}
@keyframes float{0%,100%{transform:translate3d(0,0,0) rotateX(0deg) rotate(0)}50%{transform:translate3d(0,-34px,20px) rotateX(18deg) rotate(14deg)}}
.sec>*:not(.floaters){position:relative;z-index:1}

/* beam lab */
.lab{margin-top:2rem;background:var(--card);border:1px solid var(--line);padding:1.3rem 1.4rem 1.5rem;box-shadow:6px 6px 0 rgba(255,194,26,.9);max-width:34rem}
.lab h3{font-size:1.2rem;color:var(--hv);margin-bottom:.2rem}
.lab small{color:var(--steel);display:block;margin-bottom:.4rem}
.lab svg{width:100%;height:auto;display:block}
.lab .beam{fill:none;stroke-width:9;stroke-linecap:round;transition:stroke .3s}
.lab .ok{stroke:#5ee0a0}.lab .warn{stroke:var(--hv)}.lab .bad{stroke:#ff6b5c}
.lab .sup{fill:none;stroke:#fff;stroke-width:2}
.lab .arrow{stroke:#fff;fill:#fff;stroke-width:2}
.lab input[type=range]{width:100%;accent-color:var(--hv);margin:.4rem 0;cursor:ew-resize}
.lab .read{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4rem;font-weight:600}
.lab .read em{font-style:normal;padding:0 .5rem;color:var(--ink)}
.lab .read .ok{background:#5ee0a0}.lab .read .warn{background:var(--hv)}.lab .read .bad{background:#ff6b5c}

/* activities */
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1.3rem;align-items:start}
.act{background:var(--card);backdrop-filter:blur(6px);border:1px solid var(--line);padding:0;text-align:left;color:inherit;font:inherit;cursor:pointer;position:relative;overflow:hidden}
.act:hover{border-color:var(--ac,var(--hv));box-shadow:0 20px 38px rgba(0,0,0,.45)}
.act::before{content:"";position:absolute;left:0;top:0;height:4px;width:100%;background:repeating-linear-gradient(-45deg,var(--hv) 0 10px,var(--ink) 10px 20px);transform:scaleX(0);transform-origin:left;transition:transform .5s var(--ease)}
.act:hover::before,.act[aria-expanded=true]::before{transform:none}
.act .in{padding:1.6rem 1.5rem;transform:translateZ(12px)}
.ico{width:54px;height:54px;border:2px solid var(--ac,var(--hv));display:grid;place-items:center;margin-bottom:1rem;transition:background .3s,transform .4s var(--ease);animation:icob 5s ease-in-out infinite}
@keyframes icob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.ico svg{width:28px;height:28px;stroke:var(--ac,var(--hv));fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:stroke .3s}
.act:hover .ico{animation:none;background:var(--ac,var(--hv));transform:rotate(-6deg) scale(1.06)}.act:hover .ico svg{stroke:var(--ink)}
.act h3{font-size:1.3rem;color:#fff;margin-bottom:.5rem}
.act p{color:var(--steel);font-size:1rem;line-height:1.6}
.act .more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--ease)}
.act[aria-expanded=true] .more{grid-template-rows:1fr}
.act .more>div{overflow:hidden}
.act ul{list-style:none;padding:.9rem 0 0;color:#dbe7f6;font-size:.95rem}
.act li{padding:.28rem 0 .28rem 1.3rem;position:relative}
.act li::before{content:"";position:absolute;left:0;top:.8rem;width:8px;height:8px;background:var(--ac,var(--hv));transform:rotate(45deg)}
.plus{position:absolute;right:1.1rem;top:1.1rem;width:22px;height:22px}
.plus::before,.plus::after{content:"";position:absolute;background:var(--sky);left:0;right:0;top:10px;height:2px;transition:transform .35s}
.plus::after{transform:rotate(90deg)}.act[aria-expanded=true] .plus::after{transform:rotate(0)}

/* AADHAR */
.aadhar{background:radial-gradient(circle at 88% 8%,rgba(255,194,26,.2),transparent 45%),linear-gradient(rgba(10,35,71,.88),rgba(6,20,42,.96));border-top:6px solid transparent;border-image:repeating-linear-gradient(-45deg,var(--hv) 0 12px,var(--ink) 12px 24px) 6;overflow:hidden}
.ad-top{display:grid;grid-template-columns:1.15fr 1fr;gap:3.5rem;align-items:center}
.ad-kick{display:inline-block;color:var(--ink);background:var(--hv);font-weight:700;font-size:.82rem;letter-spacing:.05em;text-transform:uppercase;padding:.35rem .85rem;margin-bottom:1.2rem;animation:chip 3.2s ease-in-out infinite}
.ad-title{font-size:clamp(3rem,8.5vw,6.2rem);line-height:.95;color:#fff;margin-bottom:1.3rem;filter:drop-shadow(0 0 30px rgba(255,194,26,.25))}
.ad-title em{font-style:normal;background:linear-gradient(90deg,#ffc21a,#ff8a3d);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shimmer 4s ease-in-out infinite}
.ad-theme{font:700 clamp(1.1rem,2.1vw,1.45rem)/1.4 var(--head);color:#fff;border-left:4px solid var(--hv);padding-left:1rem;margin-bottom:1rem;letter-spacing:-.01em}
.ad-blurb{color:var(--steel);max-width:36rem}
.cd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem;margin:1.8rem 0 1.5rem;max-width:30rem}
.cd div{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--hv);padding:.8rem .3rem;text-align:center;transition:transform .3s var(--ease)}
.cd div:hover{transform:translateY(-4px)}
.cd b{display:block;font:800 clamp(1.7rem,4vw,2.5rem)/1 var(--head);color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 0 18px rgba(255,194,26,.45)}
.cd span{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--steel)}
.cd-msg{margin:1.8rem 0 1.5rem;font:700 1.3rem var(--head);color:var(--hv)}
.ad-poster{margin:0;box-shadow:10px 10px 0 var(--hv);border:2px solid var(--line);background:var(--deep)}
.ad-poster img{width:100%;height:auto;display:block}
.ad-ph{aspect-ratio:4/5;display:grid;place-content:center;gap:.5rem;text-align:center;padding:2rem;color:var(--steel);background-image:linear-gradient(rgba(156,195,240,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(156,195,240,.08) 1px,transparent 1px);background-size:32px 32px}
.ad-ph b{font:800 2.2rem var(--head);color:#fff}
.ad-panel{background:linear-gradient(160deg,rgba(255,194,26,.13),rgba(10,35,71,.88) 48%);border-image:linear-gradient(90deg,var(--hv),var(--coral),var(--violet)) 1;border-image-slice:1;border-width:4px 1px 1px 1px;border-style:solid;padding:1.8rem;backdrop-filter:blur(6px)}
.ad-panel h3{font:700 .82rem var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--hv)}
.ad-panel .cd{margin:.9rem 0 1.3rem;max-width:none}
.ad-panel .cd-msg{margin:.8rem 0 1.2rem}
.facts{list-style:none;padding:1.2rem 0 0;margin:0 0 1.5rem;display:grid;gap:.8rem;border-top:1px solid var(--line)}
.facts li{display:flex;gap:1rem;color:#dbe7f6;font-size:.95rem;line-height:1.5}
.facts b{flex:0 0 3.8rem;color:var(--sky);font-weight:600}
.ad-banner{margin-top:4rem;position:relative}
.ad-banner::before{content:"";position:absolute;inset:-20px;z-index:-1;background:radial-gradient(60% 80% at 50% 50%,rgba(255,194,26,.38),rgba(53,209,192,.2) 50%,transparent 75%);filter:blur(32px);animation:glowp 6s ease-in-out infinite alternate}
@keyframes glowp{to{opacity:.5;transform:scale(1.05)}}
.tilt{position:relative;--rx:0deg;--ry:0deg;transform:perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out;border:2px solid rgba(255,194,26,.75);box-shadow:0 30px 60px rgba(0,0,0,.5),10px 10px 0 var(--hv);background:var(--deep);overflow:hidden}
.tilt img{width:100%;height:auto;display:block}
.tilt::after{content:"";position:absolute;top:0;bottom:0;width:28%;left:-40%;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,255,255,.2),transparent);transform:skewX(-18deg);animation:sweep 7s ease-in-out infinite}
@keyframes sweep{0%,55%{left:-40%}100%{left:135%}}
.shine{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--sx,50%) var(--sy,50%),rgba(255,255,255,.25),transparent 42%);opacity:0;transition:opacity .3s}
.tilt:hover .shine{opacity:1}
.cr{position:absolute;width:24px;height:24px;border:3px solid var(--hv);pointer-events:none}
.cr.a{top:10px;left:10px;border-right:0;border-bottom:0}.cr.b{top:10px;right:10px;border-left:0;border-bottom:0}
.cr.c{bottom:10px;left:10px;border-right:0;border-top:0}.cr.d{bottom:10px;right:10px;border-left:0;border-top:0}
.ad-banner figcaption{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.6rem}
.ad-banner figcaption span{display:inline-flex;align-items:center;gap:.5rem;border:1px solid var(--line);background:var(--card);padding:.4rem .9rem;font-size:.9rem;font-weight:500;color:#dbe7f6}
.ad-banner figcaption span::before{content:"";width:7px;height:7px;background:var(--hv);transform:rotate(45deg)}
.ad-days{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2rem;margin-top:3.5rem}
.day{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--hv);padding:1.5rem}
.day:hover{box-shadow:0 20px 38px rgba(0,0,0,.45)}
.day .dn{display:flex;align-items:baseline;gap:.6rem}
.day .dn b{font:800 3.4rem/1 var(--head);background:linear-gradient(180deg,#ffc21a,#ff8a3d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.day .dn span{font-weight:600;color:#dbe7f6}
.day .dd{color:var(--sky);font-size:.9rem;font-weight:600;margin:.3rem 0 .8rem}
.day h3{font-size:1.2rem;color:#fff;margin-bottom:.3rem}
.day p:last-child{color:var(--steel);font-size:.98rem}
.vid{margin-top:4.5rem}
.vid-head{margin-bottom:1.4rem}
.vid-link{display:inline-block;margin-top:.8rem;color:var(--hv);font-weight:600;text-decoration:none;border-bottom:2px solid transparent}
.vid-link:hover{border-color:var(--hv)}
.vframe.portrait{aspect-ratio:9/16;max-width:22rem}
.vid.vp{display:grid;grid-template-columns:1fr auto;gap:3rem;align-items:center}
.vid.vp .vid-head{margin:0}
@media(max-width:760px){.vid.vp{grid-template-columns:1fr;justify-items:center;text-align:center}}
.vid-head h3{font-size:clamp(1.5rem,3vw,2rem);color:#fff}
.vid-head p{color:var(--steel)}
.vframe{display:block;position:relative;width:100%;max-width:60rem;aspect-ratio:16/9;background:var(--deep) center/cover no-repeat;border:2px solid var(--line);box-shadow:8px 8px 0 var(--hv);overflow:hidden;cursor:pointer;padding:0;color:#fff;text-decoration:none;font:inherit;transition:transform .3s var(--ease),box-shadow .3s}
.vframe:hover{transform:translateY(-4px);box-shadow:12px 12px 0 var(--hv)}
.vframe iframe,.vframe video{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.vframe.empty{cursor:default;background-image:linear-gradient(rgba(156,195,240,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(156,195,240,.08) 1px,transparent 1px);background-size:32px 32px}
.vcover{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:.4rem;text-align:center}
.vcover b{font:700 1.3rem var(--head)}.vcover small{color:var(--steel)}
.play{width:76px;height:76px;border-radius:50%;background:var(--hv);display:grid;place-items:center;box-shadow:0 0 0 10px rgba(255,194,26,.22);margin-bottom:.6rem;transition:transform .3s var(--ease)}
.play svg{width:30px;height:30px;fill:var(--ink);margin-left:4px}
.vframe:not(.empty):hover .play{transform:scale(1.12)}

/* accent colours cycle through cards */
.pillars>:nth-child(2),.cards>:nth-child(2),.stats>:nth-child(2){--ac:var(--teal);border-color:var(--teal)}
.pillars>:nth-child(3),.cards>:nth-child(3),.stats>:nth-child(3){--ac:var(--violet);border-color:var(--violet)}
.pillars>:nth-child(4),.cards>:nth-child(4){--ac:var(--coral)}
.pillars>.pil{border-color:var(--line)}
.pillars>:nth-child(2){border-top-color:var(--teal)}.pillars>:nth-child(3){border-top-color:var(--violet)}.pillars>:nth-child(4){border-top-color:var(--coral)}
.chips span:nth-child(3n+2){border-color:rgba(53,209,192,.55)}
.chips span:nth-child(3n){border-color:rgba(139,147,255,.6)}
.grp:nth-of-type(3) .gt{color:var(--teal)}.grp:nth-of-type(4) .gt{color:var(--violet)}.grp:nth-of-type(5) .gt{color:var(--coral)}

/* logo */
.logo{width:52px;height:52px;object-fit:contain;background:#fff;padding:4px;border-radius:8px;flex:none;box-shadow:0 2px 10px rgba(0,0,0,.35)}

/* sponsors */
.sponsors{padding-block:3.5rem 3rem;background:linear-gradient(90deg,rgba(53,209,192,.1),rgba(139,147,255,.12),rgba(255,194,26,.08));border-block:1px solid var(--line);overflow:hidden}
.sp-head{text-align:center;margin-bottom:1.8rem}
.sp-head h2{font-size:clamp(1.5rem,3vw,2rem);color:#fff}
.sp-head p{color:var(--steel);font-size:.95rem}
.sp-marq{overflow:hidden;-webkit-mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.sp-row{display:flex;gap:1rem;width:max-content;padding:.6rem 1rem .6rem 0;animation:spmq 45s linear infinite}
.sp-marq:hover .sp-row{animation-play-state:paused}
@keyframes spmq{to{transform:translateX(-50%)}}
.sp-static{display:flex;flex-wrap:wrap;justify-content:center;gap:1rem}
.spt{flex:0 0 auto;width:156px;height:86px;background:#fff;display:grid;place-items:center;padding:.8rem 1rem;border-bottom:3px solid transparent;box-shadow:0 6px 16px rgba(0,0,0,.25);transition:transform .3s var(--ease),border-color .3s}
.spt img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.spt:hover{transform:translateY(-4px);border-bottom-color:var(--hv)}
.spt.ghost{background:transparent;border:2px dashed var(--line);color:var(--steel);font-size:.9rem;box-shadow:none}
.sp-cta{text-align:center;margin-top:1.8rem}
.sp-cta a{color:var(--hv);font-weight:700;text-decoration:none;border-bottom:2px solid transparent;transition:border-color .2s}
.sp-cta a:hover{border-color:var(--hv)}

/* hero event chip, nav highlight, social icons */
.evt{display:inline-flex;align-items:center;flex-wrap:wrap;gap:.2rem .7rem;margin-bottom:1.2rem;padding:.4rem .45rem .4rem .9rem;border:1px solid rgba(255,194,26,.55);background:rgba(6,20,42,.6);backdrop-filter:blur(6px);text-decoration:none;font-size:.9rem;font-weight:600;color:#fff;transition:border-color .2s,transform .2s;animation:chip 3.2s ease-in-out infinite}
@keyframes chip{0%,100%{box-shadow:0 0 0 0 rgba(255,194,26,.45)}50%{box-shadow:0 0 0 10px rgba(255,194,26,0)}}
.evt b{color:var(--hv);font-family:var(--head);letter-spacing:0}
.evt .dts{color:var(--sky)}
.evt .cdm{font-variant-numeric:tabular-nums;color:#dbe7f6;font-weight:500}
.evt i{display:grid;place-items:center;width:26px;height:26px;background:var(--hv);color:var(--ink);font-style:normal;font-weight:800}
.evt .dot{width:8px;height:8px;border-radius:50%;background:#ff5a4d;animation:blink 1.6s steps(2) infinite}
.evt:hover{border-color:var(--hv);transform:translateX(3px)}
.nav nav a.hot{color:var(--hv);font-weight:700}
.soc{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem}
.soc a,footer .row .soc a{width:42px;height:42px;margin:0;display:grid;place-items:center;border:2px solid var(--line);color:#fff;transition:border-color .2s,background .2s,transform .2s}
.soc a:hover,footer .row .soc a:hover{border-color:var(--hv);background:var(--hv);color:var(--ink);transform:translateY(-3px);text-decoration:none}
.soc svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
footer .row .soc{margin-top:0}
@media(max-width:1500px){.hero .copy{max-width:29rem}}

/* team 3D cards */
.team{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:1.5rem}
.card .ph{aspect-ratio:1;background:repeating-linear-gradient(45deg,rgba(156,195,240,.12) 0 6px,rgba(156,195,240,.2) 6px 7px),var(--deep);border:2px solid var(--line);margin-bottom:1rem;display:grid;place-items:center;position:relative;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.35);transition:transform .35s var(--ease),box-shadow .35s,border-color .35s}
.card .ph::after{content:"";position:absolute;inset:0;background:radial-gradient(220px circle at var(--gx) var(--gy),rgba(255,194,26,.25),transparent 65%),linear-gradient(transparent 60%,rgba(255,194,26,.25));opacity:0;transition:opacity .35s;pointer-events:none}
.card:hover .ph::after{opacity:1}
.card .ph svg{width:46%;stroke:var(--sky);fill:none;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;opacity:.7;transition:transform .5s var(--ease),stroke .3s}
.card .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s var(--ease)}
.card:hover .ph{box-shadow:8px 8px 0 var(--hv);border-color:var(--hv)}
.card:hover .ph img{transform:scale(1.07)}
.card:hover .ph svg{transform:translateY(-6px) scale(1.08);stroke:var(--hv)}
.card b{display:block;font:700 1.15rem var(--head);color:#fff;letter-spacing:-.01em;transition:color .25s}.card:hover b{color:var(--hv)}
.card span{color:var(--steel);font-size:.95rem}

/* contact */
address{font-style:normal;line-height:1.9;color:#dbe7f6}
address a{color:var(--hv);font-weight:600}
.form{display:grid;gap:1.1rem;background:var(--card);backdrop-filter:blur(8px);border-image:linear-gradient(135deg,var(--hv),transparent 60%) 1;border-width:1px;border-style:solid;padding:clamp(1.3rem,3vw,2.2rem);box-shadow:6px 6px 0 var(--hv)}
.form label{display:grid;gap:.35rem;font-weight:600;color:#dbe7f6;font-size:.92rem}
.form input,.form textarea{font:inherit;color:#fff;background:rgba(6,20,42,.7);border:2px solid var(--line);padding:.8rem 1rem;border-radius:0;transition:border-color .2s,background .2s,box-shadow .2s}
.form input:focus,.form textarea:focus{outline:0;border-color:var(--hv);background:rgba(6,20,42,.95);box-shadow:0 0 0 4px rgba(255,194,26,.15)}
.hp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}
.form .btn{justify-self:start}
.status{min-height:1.5rem;font-weight:600}.status.ok{color:#7ee2a8}.status.err{color:#ff9b8f}

/* ===== clean, aligned footer ===== */
footer{position:relative;background:linear-gradient(transparent,var(--ink) 40%);overflow:hidden;padding-top:2rem}
.sky{display:block;width:100%;height:clamp(170px,20vw,260px);overflow:visible}
.sky .b{fill:#0b2a52;stroke:var(--sky);stroke-width:1.2;stroke-opacity:.55}
.sky .w0{fill:var(--hv);opacity:.13}
.sky .cn{fill:none;stroke:var(--sky);stroke-width:1.4;opacity:.85}
.sky .w{fill:var(--hv);opacity:.08;animation:win 5s ease-in-out infinite;animation-delay:var(--wd)}
@keyframes win{0%,100%{opacity:.08}50%{opacity:.9}}
.sky .cj{transform-box:view-box;transform-origin:600px 54px;animation:skswing 14s ease-in-out infinite}
.sky .rp{transform-box:view-box;transform-origin:720px 62px;animation:sklift 9s ease-in-out infinite}
.sky .ld{animation:sklload 9s ease-in-out infinite}
.sky .skt{animation:skdrive 22s linear infinite}
@keyframes skswing{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.6deg)}}
@keyframes sklift{0%,10%,90%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
@keyframes sklload{0%,10%,90%,100%{transform:translateY(-34px)}50%{transform:translateY(0)}}
@keyframes skdrive{from{transform:translateX(-250px)}to{transform:translateX(1500px)}}
.foot{background:var(--ink);border-top:3px solid var(--hv);position:relative}
.foot .fgrid{display:grid;grid-template-columns:1.5fr 1fr 1.1fr;gap:3rem;align-items:start;padding-block:3rem 2.2rem}
.foot .fgrid h4{font:700 .82rem var(--head);letter-spacing:.1em;text-transform:uppercase;color:var(--hv);margin:0 0 .9rem;line-height:1.4}
.foot .fbrand{display:flex;flex-direction:column;align-items:flex-start}
.foot .fbrand .brand{margin-bottom:.85rem;gap:.75rem;font-size:1.45rem;line-height:1.1}
.foot .fbrand .logo{width:50px;height:50px}
.foot .fbrand p{color:var(--steel);font-size:.95rem;line-height:1.7;max-width:34ch}
.foot .fbrand .soc{margin-top:1.2rem}
.foot .fgrid nav{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.4rem!important}
.foot .fgrid nav a{display:block;color:var(--steel);text-decoration:none;padding:.15rem 0;transition:color .2s,transform .2s}
.foot .fgrid nav a:hover{color:var(--hv);transform:translateX(4px)}
.foot .fgrid address{color:var(--steel);font-size:.95rem;line-height:1.8}
.dev-btn{
  margin-top:1.1rem;display:inline-flex;align-items:center;gap:.5rem;
  font:700 .82rem var(--head);letter-spacing:.05em;text-transform:uppercase;
  color:#fff;background:linear-gradient(120deg,rgba(53,209,192,.2),rgba(139,147,255,.25));
  border:1.5px solid rgba(53,209,192,.65);padding:.55rem 1.05rem;cursor:pointer;
  box-shadow:0 4px 16px rgba(53,209,192,.18);
  transition:transform .25s var(--ease),box-shadow .25s var(--ease),border-color .25s,background .25s
}
.dev-btn i{width:8px;height:8px;border-radius:50%;background:var(--teal);box-shadow:0 0 10px var(--teal)}
.dev-btn:hover{border-color:var(--hv);background:linear-gradient(120deg,rgba(53,209,192,.35),rgba(139,147,255,.38));transform:translateY(-2px);box-shadow:0 8px 24px rgba(53,209,192,.32)}
footer .row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;padding-block:1.35rem;border-top:1px solid var(--line);color:var(--steel);font-size:.9rem;padding-right:3.5rem}
footer .row a{text-decoration:none;color:var(--steel);transition:color .2s}
footer .row a:hover{color:var(--hv)}
.word{font:800 clamp(5rem,20vw,16rem)/.85 var(--head);color:transparent;-webkit-text-stroke:2px rgba(156,195,240,.22);user-select:none;text-align:center;margin-bottom:.5rem}

/* ===== Holographic / Aurora 3D Developer Modal ===== */
@keyframes devSpin{to{transform:rotate(360deg)}}
@keyframes devFloat{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(18px,-22px,0) scale(1.08)}}
@keyframes devPop{from{opacity:0;transform:perspective(1000px) rotateX(12deg) scale(.9) translateY(24px)}to{opacity:1;transform:perspective(1000px) rotateX(0deg) scale(1) translateY(0)}}
.dev-modal{
  position:fixed;inset:0;z-index:110;display:grid;place-items:center;padding:1.25rem;
  background:radial-gradient(circle at 25% 20%,rgba(53,209,192,.22),transparent 45%),
             radial-gradient(circle at 80% 80%,rgba(139,147,255,.26),transparent 48%),
             rgba(3,9,20,.86);
  backdrop-filter:blur(14px);overflow:auto
}
.dev-orb{position:fixed;border-radius:50%;filter:blur(65px);pointer-events:none;opacity:.55;animation:devFloat 9s ease-in-out infinite}
.dev-orb.a{width:280px;height:280px;background:#35d1c0;top:12%;left:15%}
.dev-orb.b{width:320px;height:320px;background:#8b93ff;bottom:10%;right:14%;animation-delay:-4.5s}
.dev-shell{
  --drx:0deg;--dry:0deg;
  position:relative;width:100%;max-width:440px;padding:3px;border-radius:18px;overflow:hidden;
  transform:perspective(1100px) rotateX(var(--drx)) rotateY(var(--dry));
  transition:transform .22s ease-out;
  box-shadow:0 30px 80px rgba(0,0,0,.7),0 0 50px rgba(53,209,192,.28);
  animation:devPop .42s var(--ease)
}
.dev-shell::before{
  content:"";position:absolute;inset:-60%;
  background:conic-gradient(from 0deg,#35d1c0,#8b93ff,#ff7a59,#ffc21a,#35d1c0);
  animation:devSpin 6s linear infinite
}
.dev-box{
  position:relative;z-index:1;border-radius:15px;padding:1.6rem 1.5rem 1.7rem;
  background:linear-gradient(155deg,#0c1633 0%,#14113a 52%,#092238 100%);
  text-align:center;color:#fff
}
.dev-close{
  position:absolute;top:.9rem;right:.9rem;width:36px;height:36px;border-radius:50%;
  border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;
  font:700 1.2rem/1 var(--head);cursor:pointer;display:grid;place-items:center;
  transition:background .2s,transform .2s,border-color .2s
}
.dev-close:hover{background:var(--coral);border-color:var(--coral);color:var(--ink);transform:rotate(90deg)}
.dev-tag{
  display:inline-flex;align-items:center;gap:.4rem;font:700 .72rem var(--head);
  letter-spacing:.12em;text-transform:uppercase;color:#35d1c0;
  background:rgba(53,209,192,.12);border:1px solid rgba(53,209,192,.35);
  padding:.28rem .75rem;border-radius:999px;margin-bottom:1.1rem
}
.dev-photo-frame{
  width:100%;max-width:290px;margin:0 auto 1.2rem;padding:6px;border-radius:14px;
  background:linear-gradient(135deg,rgba(53,209,192,.45),rgba(139,147,255,.45),rgba(255,194,26,.45));
  box-shadow:0 16px 36px rgba(0,0,0,.5)
}
.dev-photo-frame img{
  display:block;width:100%;height:auto;max-height:340px;object-fit:contain;
  border-radius:10px;background:#060d20
}
.dev-photo-empty{
  aspect-ratio:4/5;border-radius:10px;background:rgba(6,13,32,.85);
  display:grid;place-content:center;gap:.5rem;padding:1.5rem;color:var(--steel)
}
.dev-photo-empty svg{width:54px;height:54px;margin:0 auto;stroke:#35d1c0;fill:none;stroke-width:1.6}
.dev-box h3{
  font:800 1.65rem/1.15 var(--head);margin-bottom:.25rem;
  background:linear-gradient(90deg,#fff,#9cc3f0,#35d1c0);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent
}
.dev-role{color:#c5d4ea;font-size:.92rem;margin-bottom:1.15rem}
.dev-links{display:grid;gap:.65rem}
.dev-fb-cta{
  display:flex;align-items:center;justify-content:center;gap:.6rem;
  padding:.82rem 1.2rem;border-radius:10px;font:700 .98rem var(--head);
  color:#fff;text-decoration:none;
  background:linear-gradient(90deg,#1877f2,#6c5ce7,#35d1c0);background-size:200% 100%;
  animation:shimmer 4s ease-in-out infinite;
  box-shadow:0 10px 26px rgba(24,119,242,.4);
  transition:transform .25s var(--ease),box-shadow .25s
}
.dev-fb-cta:hover{transform:translateY(-3px);box-shadow:0 14px 32px rgba(53,209,192,.45)}
.dev-fb-cta svg{width:20px;height:20px;fill:currentColor}
.dev-phone-pill{
  display:inline-flex;align-items:center;justify-content:center;gap:.5rem;
  padding:.6rem 1rem;border-radius:10px;font:600 .92rem var(--body);
  color:#dbe7f6;text-decoration:none;background:rgba(255,255,255,.06);
  border:1px solid rgba(255,255,255,.16);transition:border-color .2s,color .2s
}
.dev-phone-pill:hover{border-color:#ffc21a;color:#ffc21a}

/* back to top */
.top{position:fixed;right:1.2rem;bottom:1.2rem;z-index:55;width:50px;height:50px;background:var(--hv);border:0;cursor:pointer;display:grid;place-items:center;opacity:0;pointer-events:none;transform:translateY(20px);transition:.35s var(--ease);box-shadow:4px 4px 0 rgba(0,0,0,.4);animation:btnp 3.5s ease-in-out infinite}
.top.show{opacity:1;pointer-events:auto;transform:none}
.top svg{width:22px;height:22px;stroke:var(--ink);fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.top:hover{transform:translateY(-4px)}

/* sponsor cards, gallery, lightbox, member check */
.spc{flex:0 0 auto;width:200px;display:flex;flex-direction:column;text-decoration:none;color:inherit}
.spc .lg{height:96px;background:#fff;display:grid;place-items:center;padding:.9rem 1rem;border-bottom:3px solid transparent;border-radius:4px;box-shadow:0 6px 16px rgba(0,0,0,.25);transition:transform .3s var(--ease),border-color .3s}
.spc img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.spc b{display:block;margin-top:.7rem;color:#fff;font:700 .95rem var(--head);letter-spacing:-.01em}
.spc small{color:var(--steel);font-size:.82rem;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.spc:hover .lg{border-bottom-color:var(--hv)}
.gal-bg{background:radial-gradient(circle at 10% 8%,rgba(255,122,89,.13),transparent 40%),radial-gradient(circle at 92% 82%,rgba(53,209,192,.15),transparent 45%),linear-gradient(rgba(6,20,42,.86),rgba(8,32,66,.88))}
.glx{columns:3 250px;column-gap:1rem}
.glx button{display:block;width:100%;margin:0 0 1rem;padding:0;border:2px solid var(--line);background:var(--deep);cursor:zoom-in;position:relative;overflow:hidden;break-inside:avoid;transition:border-color .3s,transform .3s var(--ease)}
.glx button:hover{border-color:var(--hv);transform:translateY(-3px);box-shadow:6px 6px 0 var(--hv)}
.glx img{display:block;width:100%;height:auto;min-height:120px;transition:transform .6s var(--ease)}
.glx button:hover img{transform:scale(1.05)}
.glx span{position:absolute;left:0;right:0;bottom:0;padding:1.6rem .9rem .7rem;text-align:left;color:#fff;font-weight:600;font-size:.9rem;background:linear-gradient(transparent,rgba(6,20,42,.9))}
.gmore{text-align:center;margin-top:1rem}
.lb{position:fixed;inset:0;z-index:90;background:rgba(3,10,22,.94);display:grid;place-items:center;padding:3.5rem 1rem 4.5rem}
.lb img{max-width:min(94vw,1200px);max-height:76vh;object-fit:contain;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.lb p{position:absolute;bottom:1.2rem;left:0;right:0;text-align:center;color:#dbe7f6;padding:0 4rem}
.lb button{position:absolute;background:var(--hv);color:var(--ink);border:0;width:46px;height:46px;font:800 1.5rem/1 var(--head);cursor:pointer}
.lb .x{top:1rem;right:1rem}.lb .pv{left:1rem;top:50%;margin-top:-23px}.lb .nx{right:1rem;top:50%;margin-top:-23px}
.member{padding-block:3.2rem;background:linear-gradient(90deg,rgba(139,147,255,.13),rgba(53,209,192,.1));border-bottom:1px solid var(--line)}
.mc{display:grid;grid-template-columns:1fr 1.1fr;gap:2.5rem;align-items:center}
.mc h2{font-size:clamp(1.5rem,3vw,2rem);color:#fff;margin-bottom:.3rem}
.mc p{color:var(--steel)}
.mform{display:flex;gap:.6rem;flex-wrap:wrap}
.mform input{flex:1 1 220px;min-width:0;font:inherit;color:#fff;background:rgba(6,20,42,.7);border:2px solid var(--line);padding:.8rem 1rem;border-radius:0}
.mform input:focus{outline:0;border-color:var(--hv)}
.mres{margin-top:1rem;display:grid;gap:.6rem}
.mhit{display:flex;gap:.9rem;align-items:center;background:var(--card);border:1px solid var(--line);border-left:4px solid #5ee0a0;padding:.8rem 1rem}
.mhit i{display:grid;place-items:center;width:28px;height:28px;flex:none;background:#5ee0a0;color:var(--ink);font-style:normal;font-weight:800}
.mhit b{display:block;color:#fff}.mhit span{color:var(--steel);font-size:.9rem}
.mhit.no{border-left-color:var(--coral)}.mhit.no i{background:var(--coral)}
.mlink{display:inline-block;margin-top:1rem;color:var(--hv);font-weight:600;text-decoration:none;border-bottom:2px solid transparent}
.mlink:hover{border-color:var(--hv)}

@media(max-width:900px){
.ad-top{grid-template-columns:1fr;gap:2.5rem}
.ad-poster{max-width:30rem}
.cd{max-width:none}
.hero{flex-direction:column;justify-content:space-between;min-height:100svh;padding:6rem 0 0}
.hero .copy{max-width:none}
.hero .wrap{transform:rotateX(calc(var(--py)*-2.5deg)) rotateY(calc(var(--px)*3deg)) translateZ(12px)}
.hero h1{font-size:clamp(2.2rem,9.5vw,3.8rem)}
.lead{font-size:1rem;margin:.85rem 0 1.2rem}
.scene{position:relative;right:auto;width:100%;height:auto;aspect-ratio:1200/500;margin-top:1.5rem;overflow:hidden;display:block;transform:translate3d(calc(var(--px)*-8px),0,0)}
.mc{grid-template-columns:1fr;gap:1.2rem}
.foot .fgrid{gap:2rem}
}
@media(max-width:760px){
.backdrop{animation:none}
.floaters{display:none}
.sky .w{animation:none}
.burger{display:block}
.nav nav{position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;gap:0;background:var(--ink);padding:.5rem 1.5rem 1.5rem;clip-path:inset(0 0 100% 0);visibility:hidden;transition:clip-path .35s,visibility .35s;border-bottom:1px solid var(--line)}
.nav nav.open{clip-path:inset(0);visibility:visible}
.nav nav a{padding:.9rem 0;border-bottom:1px solid rgba(255,255,255,.12)}
.cta{text-align:center;margin-top:1rem;clip-path:none}
.two{grid-template-columns:1fr;gap:1.4rem}
.stats{grid-template-columns:1fr;gap:1.5rem}
.gal{grid-template-columns:1fr}
.ad-days{grid-template-columns:1fr}
.foot .fgrid{grid-template-columns:1fr;gap:2rem}
.dts{display:none}
.ab-more{grid-template-columns:1fr;gap:2rem}
.hero{padding-top:5.4rem}
.tag{font-size:.8rem;padding-left:2.2rem;margin-bottom:.8rem}
.tag::before{width:1.6rem}
.pour{filter:none;transform:perspective(900px) rotateX(6deg) translateY(24px)}
.pour.in{transform:perspective(900px) rotateX(0deg) translateY(0)}
}
/* laptops with short screens: keep the headline clear of the scene */
@media(min-width:901px) and (max-height:820px){
.hero{padding-top:6.4rem}
.hero h1{font-size:clamp(2.3rem,4.4vw,3.7rem)}
.lead{margin:.9rem 0 1.2rem;font-size:1rem}
.evt{margin-bottom:.8rem}.tag{margin-bottom:.7rem}
.scene{width:min(54%,calc(44vh*2.4))}
}
/* phones */
@media(max-width:560px){
.sec{padding-block:3.4rem}
.title{margin-bottom:1.5rem}
.ad-title{font-size:clamp(2.5rem,13vw,3.6rem)}
.ad-panel{padding:1.3rem}
.facts li{flex-direction:column;gap:.1rem}
.facts b{flex:none}
.team{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.card b{font-size:1rem}.card span{font-size:.85rem}
.acts .btn,.acts .ghost{flex:1 1 100%;text-align:center}
.evt{font-size:.8rem;margin-bottom:.9rem}
.hero h1{font-size:clamp(2rem,10vw,3rem)}
.glx{columns:2 140px;column-gap:.7rem}
.glx button{margin-bottom:.7rem}
.spc{width:170px}
.lb p{padding:0 1rem;bottom:.8rem;font-size:.9rem}
.lb .pv{left:.4rem}.lb .nx{right:.4rem}
.band span{font-size:1rem}
.word{font-size:clamp(4rem,26vw,8rem)}
}
@media(prefers-reduced-motion:reduce){
html{scroll-behavior:auto}
*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0s!important}
.pour{opacity:1;transform:none;filter:none}
.scene .d{stroke-dashoffset:0}.scene .fl{transform:none}
.car,.truck{display:none}
}
`

// ---- Edit your content here ----
const SOCIAL = {
  email: 'cess@pcampus.edu.np',
  facebook: 'https://www.facebook.com/cessnepalofficial',
  instagram: 'https://www.instagram.com/cess_nepal/',
  linkedin: '',
  youtube: 'https://www.youtube.com/@CESS-Nepal',
}

const CONTACT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyOhOgz2oE7K8N2tnkJpGbGuf6S-n3irRwYujgPBeO6J0TtJJPB0JDKtPTRwH26U2ma/exec' || import.meta.env?.VITE_FORM_URL || ''

const ABOUT = [
  'The Civil Engineering Students’ Society (CESS), Pulchowk Campus, is a non-profit, non-political, student-led organization committed to promoting excellence in civil engineering education, encouraging innovation, and fostering the holistic professional and personal development of civil engineering students. Established as a platform for student engagement, collaboration, and knowledge sharing, CESS strives to create an environment where aspiring engineers can explore their potential, strengthen their technical capabilities, and develop the skills and mindset required to contribute meaningfully to the engineering profession and society.',
  'CESS envisions a dynamic and vibrant learning community that extends beyond the boundaries of conventional classroom education. By encouraging active participation in academic, technical, extracurricular, and professional activities, the society aims to nurture competent, creative, responsible, and forward-thinking civil engineers. It emphasizes the importance of developing not only strong engineering fundamentals but also essential qualities such as leadership, teamwork, communication, critical thinking, problem-solving, and professional ethics.',
  'Through a wide range of initiatives, including technical workshops, seminars, training programs, engineering competitions, exhibitions, academic discussions, collaborative projects, and professional interaction sessions, CESS provides students with valuable opportunities to gain practical exposure and enhance their understanding of real-world engineering challenges. These activities are designed to bridge the gap between theoretical knowledge acquired through academic studies and the practical skills, technological competencies, and professional expectations of the civil engineering industry.',
  'Furthermore, CESS serves as a common platform for students to exchange ideas, showcase their creativity, explore emerging technologies, and collaborate on innovative engineering solutions. By fostering meaningful connections among students, faculty members, industry professionals, alumni, and other engineering organizations, the society seeks to strengthen the academic and professional network of future civil engineers while encouraging a culture of continuous learning and innovation.',
  'With a strong commitment to student empowerment, engineering excellence, and societal progress, CESS Pulchowk Campus aspires to inspire the next generation of civil engineers to become skilled professionals, innovative thinkers, and responsible leaders capable of addressing contemporary infrastructure challenges and contributing to the sustainable development and resilience of the nation.',
]

const IMGS = import.meta.glob('/src/**/*.{jpg,jpeg,png,webp,svg,JPG,JPEG,PNG,SVG}', { eager: true, import: 'default' })
const strip = t => t.toLowerCase().replace(/\.[a-z]+$/, '')
const img = name => {
  const k = Object.keys(IMGS).find(p => strip(p).endsWith('/' + strip(name)))
  return k ? IMGS[k] : ''
}
const LOGO = img('logo') || img('favicon')

// ===== DEVELOPER INFO: searches src/ for developer.* OR falls back to /developer.jpeg in public/ =====
const DEVELOPER = {
  name: 'Prince Parajuli',
  role: 'Web Developer · Civil Engineering, IOE Pulchowk Campus',
  phone: '9869935123',
  facebook: 'https://www.facebook.com/prince.parajuli.180',
  photo: img('developer') || '/developer.jpeg',
}

const PHOTOS = [
  [img('about_us.jpg'), 'CESS team members together in a classroom'],
  [img('aboutus2.jpg'), 'CESS team members wearing traditional scarves'],
  [img('abouus3.jpg'), 'CESS members outside the department building'],
]

const ACTIVITIES = [
  ['Site visits', 'Walk real projects with working engineers: roads, bridges, hydropower and buildings.', ['Hydropower and dam sites', 'Highway and bridge construction', 'High-rise building sites'], 'helmet'],
  ['Workshops', 'Hands-on sessions on tools students need: AutoCAD, ETABS, STAAD, Revit, surveying.', ['AutoCAD and Revit drafting', 'ETABS / STAAD structural analysis', 'Total station and GPS surveying'], 'tools'],
  ['Competitions', 'Bridge building, structural design and quiz contests between campuses.', ['Popsicle-stick bridge contest', 'Structural design challenge', 'Inter-campus civil quiz'], 'trophy'],
  ['Seminars and talks', 'Practitioners and researchers speak on construction, disaster resilience and policy.', ['Earthquake-resilient design', 'Careers in civil engineering', 'Policy and infrastructure in Nepal'], 'mic'],
]
const PILLARS = [
  ['Our mission', 'Promote excellence in civil engineering education and support the personal and professional growth of every student.', 'target'],
  ['Our vision', 'A lively learning community beyond the classroom that produces competent, creative and responsible engineers.', 'eye'],
  ['What we do', 'Workshops, seminars, competitions, exhibitions and industry sessions that connect theory to real practice.', 'tools'],
  ['Our network', 'Students, faculty, alumni, industry professionals and other engineering organizations learning together.', 'network'],
]
const VALUES = ['Leadership', 'Teamwork', 'Communication', 'Critical thinking', 'Problem-solving', 'Professional ethics']
const ICONS = {
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11.5v1',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  network: 'M12 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM5 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM19 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 7v4M12 11l-6 4M12 11l6 4',
  helmet: 'M4 16a8 8 0 0 1 16 0M2 16h20v3H2zM12 6v6M9 8.5l3 1.5 3-1.5',
  tools: 'M3 18L18 3l3 3L6 21H3zM13 8l3 3M7 14l2 2',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',
}

const AADHAR = {
  start: '2027-01-29T09:00:00+05:45',
  days: 3,
  theme: 'From Anticipation to Action: Youth, Innovation and Sustainable Engineering for a Resilient Future.',
  blurb: 'From anticipating challenges to engineering solutions, from innovative ideas to impactful actions, let’s bring the power of youth and engineering together to shape a sustainable and resilient future.',
  poster: img('aadhar'),
  video: 'https://www.facebook.com/reel/3274828692708338/',
  register: '',
  calStart: '20270129', calEnd: '20270201',
}
const CAL = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('AADHAR 2083 (CESS Pulchowk)') + '&dates=' + AADHAR.calStart + '/' + AADHAR.calEnd + '&location=' + encodeURIComponent('Pulchowk Campus, Lalitpur') + '&details=' + encodeURIComponent(AADHAR.theme)
const DAYS = [
  ['15', 'Magh 2083', 'Friday, 29 January 2027', 'Day 1', 'Programme details will be announced soon.'],
  ['16', 'Magh 2083', 'Saturday, 30 January 2027', 'Day 2', 'Programme details will be announced soon.'],
  ['17', 'Magh 2083', 'Sunday, 31 January 2027', 'Day 3', 'Programme details will be announced soon.'],
]

const TEAM = [
  ['Executive committee', [
    ['Manish Bista', 'President', img('image1')],
    ['Lipsan Thapa', 'Secretary', img('image2')],
    ['Ritu Dahal', 'Treasurer', img('image3')],
    ['Ashim Sunar', 'Exhibition Co-ordinator', img('image4')],
  ]],
  ['Wings and managers', [
    ['Kusum Dangi', 'Alumni Correspondent', img('image5')],
    ['Sachin Kumar Yadav', 'Alumni Correspondent', img('image6')],
    ['Suvrata Gautam', 'Research Wing Correspondent', img('image7')],
    ['Prajjwal Adhikari', 'Research Wing Correspondent', img('image8')],
    ['Udit Subedi', 'Human Resource Manager', img('image9')],
    ['Abin Shrestha', 'Human Resource Manager', img('image10')],
    ['Tulip Gyawali', 'Event Manager', img('image11')],
    ['Nirusha Dhakal', 'Event Manager', img('image12')],
    ['Sujan Oli', 'Outreach and Marketing Manager', img('image13')],
    ['Anil Bhujel', 'Logistic Manager', img('image14')],
    ['Prince Jaiswal', 'Sponsorship Manager', img('image15')],
    ['Pooja Murau', 'Editor in Chief', img('image16')],
  ]],
  ['Leads and advisors', [
    ['Umesh Ghimere', 'Sport and Gaming Manager', img('image17')],
    ['Jitendra K. Sah', 'Technical Lead', img('image18')],
    ['Apana Thapa Magar', 'Creative Lead', img('image19')],
    ['Akash Bhandari', 'Library Co-ordinator', img('image20')],
    ['Dewesh Khanal', 'Advisory Member', img('image21')],
    ['Saurav Rayamajhi', 'Advisory Member', img('image22')],
  ]],
  ['Members', [
    ['Biplap Tripathi', 'Member', img('image23')],
    ['Gokul Subedi', 'Member', img('image24')],
    ['Nischal Acharya', 'Member', img('image25')],
    ['Satyam Raj Pandey', 'Member', img('image26')],
  ]],
]

const SPONSORS = [
  ['Sponsor 1', img('sponsor1')], ['Sponsor 2', img('sponsor2')], ['Sponsor 3', img('sponsor3')],
  ['Sponsor 4', img('sponsor4')], ['Sponsor 5', img('sponsor5')], ['Sponsor 6', img('sponsor6')],
  ['Sponsor 7', img('sponsor7')], ['Sponsor 8', img('sponsor8')], ['Sponsor 9', img('sponsor9')], ['Sponsor 10', img('sponsor10')],
]
const STATS = [['Members', 150], ['Events held', 25], ['Partner colleges', 12]]
const TOPICS = ['Structures', 'Geotechnical', 'Hydraulics', 'Transportation', 'Surveying', 'Construction', 'Environmental', 'Disaster resilience']

/* ---------- hooks / small helpers ---------- */
function useInView(t = 0) {
  const ref = useRef(null), [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); io.disconnect() } }, { threshold: t, rootMargin: '0px 0px -6% 0px' })
    io.observe(el); return () => io.disconnect()
  }, [t])
  return [ref, v]
}

function Pour({ as: T = 'div', d = 0, className = '', now = false, children }) {
  const [ref, seen] = useInView(), [m, setM] = useState(false)
  useEffect(() => {
    if (!now) return
    const id = requestAnimationFrame(() => setM(true))
    return () => cancelAnimationFrame(id)
  }, [now])
  const v = seen || m
  return <T ref={ref} className={`pour ${v ? 'in' : ''} ${className}`} style={{ '--d': d + 's' }}>{children}</T>
}
function Title({ children }) {
  const [ref, v] = useInView()
  return <h2 ref={ref} className={'title' + (v ? ' in' : '')}>{children}</h2>
}
function Counter({ to }) {
  const [ref, v] = useInView(), [n, setN] = useState(0)
  useEffect(() => {
    if (!v) return
    let id; const t0 = performance.now()
    const f = t => { const p = Math.min((t - t0) / 1600, 1); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id)
  }, [v, to])
  return <b ref={ref}>{n}+</b>
}

/* floating I-beams, nuts and trusses drifting in 3D space */
const SHAPES = [
  'M2 2h20v4h-8v12h8v4H2v-4h8V6H2z',
  'M12 2l9 5v10l-9 5-9-5V7zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  'M12 3l10 18H2zM7 15h10M9.5 10h5',
]
function Floaters({ n = 7 }) {
  return (
    <div className="floaters" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ left: ((i * 17 + 6) % 92) + '%', top: ((i * 29 + 5) % 82) + '%', width: 40 + (i % 3) * 24, height: 40 + (i % 3) * 24, '--t': 14 + i * 3 + 's', '--dl': -i * 2.3 + 's' }}>
          <path d={SHAPES[i % 3]} />
        </svg>
      ))}
    </div>
  )
}

function Banner() {
  const ref = useRef(null)
  const updateTilt = (clientX, clientY) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect(), x = (clientX - r.left) / r.width, y = (clientY - r.top) / r.height
    el.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg')
    el.style.setProperty('--sx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--sy', (y * 100).toFixed(1) + '%')
  }
  const leave = () => { const el = ref.current; if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg') } }
  return (
    <Pour as="figure" className="ad-banner">
      <div className="tilt" ref={ref}
        onPointerMove={e => updateTilt(e.clientX, e.clientY)}
        onPointerLeave={leave}
        onTouchMove={e => e.touches[0] && updateTilt(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={leave}>
        {AADHAR.poster
          ? <img src={AADHAR.poster} alt="AADHAR 2083 poster" decoding="async" />
          : <div className="ad-ph"><b>AADHAR 2083</b><span>Save your poster as aadhar.jpg inside src/</span></div>}
        <i className="shine" aria-hidden="true" />
        <i className="cr a" aria-hidden="true" /><i className="cr b" aria-hidden="true" /><i className="cr c" aria-hidden="true" /><i className="cr d" aria-hidden="true" />
      </div>
      <figcaption><span>Magh 15, 16 and 17, 2083</span><span>29 – 31 Jan 2027</span><span>Pulchowk Campus, Lalitpur</span></figcaption>
    </Pour>
  )
}

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="CESS Nepal home">
      {LOGO
        ? <img className="logo" src={LOGO} alt="" />
        : <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 24h28M6 24V12M26 24V12M6 12Q16 22 26 12M11 24v-9M16 24v-6M21 24v-9M4 12h4M24 12h4" /></svg>}
      <div>CESS <span>Nepal</span></div>
    </a>
  )
}

/* ---------- Developer Modal (distinct iridescent aurora theme) ---------- */
function DeveloperModal({ onClose }) {
  const shellRef = useRef(null)
  const [imgErr, setImgErr] = useState(false)

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const tilt = (clientX, clientY) => {
    const el = shellRef.current; if (!el) return
    const r = el.getBoundingClientRect()
    const nx = (clientX - r.left) / r.width - 0.5
    const ny = (clientY - r.top) / r.height - 0.5
    el.style.setProperty('--drx', (-ny * 10).toFixed(2) + 'deg')
    el.style.setProperty('--dry', (nx * 12).toFixed(2) + 'deg')
  }
  const resetTilt = () => {
    const el = shellRef.current; if (!el) return
    el.style.setProperty('--drx', '0deg')
    el.style.setProperty('--dry', '0deg')
  }

  return (
    <div className="dev-modal" role="dialog" aria-modal="true" aria-label="Developer Profile" onClick={onClose}>
      <div className="dev-orb a" aria-hidden="true" />
      <div className="dev-orb b" aria-hidden="true" />
      <div
        className="dev-shell"
        ref={shellRef}
        onClick={e => e.stopPropagation()}
        onPointerMove={e => tilt(e.clientX, e.clientY)}
        onPointerLeave={resetTilt}
      >
        <div className="dev-box">
          <button type="button" className="dev-close" aria-label="Close developer profile" onClick={onClose}>×</button>
          <span className="dev-tag">Website Developer</span>

          <div className="dev-photo-frame">
            {DEVELOPER.photo && !imgErr ? (
              <img src={DEVELOPER.photo} alt={DEVELOPER.name} onError={() => setImgErr(true)} />
            ) : (
              <div className="dev-photo-empty">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" /></svg>
                <b style={{ color: '#fff', fontSize: '.95rem' }}>Your Photo Here</b>
                <small>Save your photo as developer.jpeg inside src/</small>
              </div>
            )}
          </div>

          <h3>{DEVELOPER.name}</h3>
          <p className="dev-role">{DEVELOPER.role}</p>

          <div className="dev-links">
            <a className="dev-fb-cta" href={DEVELOPER.facebook} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z" /></svg>
              <span>Connect on Facebook ↗</span>
            </a>
            <a className="dev-phone-pill" href={'tel:+977' + DEVELOPER.phone}>
              <span>📞 +977 {DEVELOPER.phone}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- hero scene: crane building a tower beside a cable-stayed bridge ---------- */
function useNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const q = matchMedia('(max-width:900px)'), f = () => setNarrow(q.matches)
    f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f)
  }, [])
  return narrow
}
function Scene() {
  const narrow = useNarrow()
  const wave = y => `M-80 ${y} q10 -5 20 0` + ' t20 0'.repeat(60)
  const mastZig = Array.from({ length: 14 }, (_, k) => `${k % 2 ? 376 : 364},${440 - k * 25}`).join(' ')
  const jibZig = Array.from({ length: 16 }, (_, k) => `${250 + k * 20},${k % 2 ? 104 : 116}`).join(' ')
  const p1 = [450, 490, 530, 570, 610, 650, 750, 790, 830, 870]
  const p2 = [890, 930, 1010, 1050, 1090, 1130, 1170]
  const floors = [0, 1, 2, 3, 4, 5]
  const CRANE = '#d6a419'
  return (
    <svg className="scene" viewBox="0 0 1200 500" preserveAspectRatio={narrow ? 'xMidYMax meet' : 'xMaxYMax meet'} aria-hidden="true">
      <defs>
        <linearGradient id="conc" x1="0" x2="1"><stop offset="0" stopColor="#aab4c0" /><stop offset="1" stopColor="#5d6978" /></linearGradient>
        <linearGradient id="deckg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3ccd8" /><stop offset="1" stopColor="#566274" /></linearGradient>
        <linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b4a7d" stopOpacity=".6" /><stop offset="1" stopColor="#06142a" stopOpacity=".95" /></linearGradient>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3342" /><stop offset="1" stopColor="#0a1220" /></linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9cc3f0" stopOpacity="0" /><stop offset="1" stopColor="#06142a" stopOpacity=".85" /></linearGradient>
        <radialGradient id="lampg"><stop offset="0" stopColor="#ffd36b" /><stop offset="1" stopColor="#ffd36b" stopOpacity="0" /></radialGradient>
        <pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="#4fae7a" strokeWidth=".6" fill="none" /></pattern>
      </defs>

      <path d="M-900 385H0C120 345 220 365 330 340S560 335 700 365 1000 335 1200 355H2100V455H-900Z" fill="#0c2a52" opacity=".85" />
      <rect x="-900" y="452" width="3000" height="48" fill="url(#riv)" />
      <g className="water">{[462, 474, 488].map(y => <path key={y} d={wave(y)} />)}</g>
      <path className="land" d="M-900 440H440L470 470V500H-900Z" fill="url(#earth)" />
      <path d="M20 452h60M120 462h90M250 456h70M60 478h120" stroke="#9cc3f0" strokeOpacity=".15" strokeWidth="1" />

      <path className="dim" d="M700 120V145M960 120V145M700 130H960" />
      <text x="800" y="124">L = 260 m</text>
      <path className="dim" d="M1040 150V380M1030 150H1050M1030 380H1050" />
      <text x="1050" y="270">H = 85 m</text>

      {floors.map(f => {
        const y = 440 - (f + 1) * 48
        return (
          <g key={f} className="fl" style={{ '--f': f }}>
            <rect x="70" y={y + 3} width="234" height="45" fill="#06142a" opacity=".55" />
            {[70, 150, 230, 300].map(x => <rect key={x} x={x - 3} y={y} width="6" height="48" fill="url(#conc)" />)}
            <rect x="58" y={y - 3} width="256" height="6" fill="url(#conc)" />
            {[100, 190, 265].map(x => <line key={x} x1={x} y1={y + 3} x2={x} y2={y + 12} stroke="#7d8896" strokeWidth="1" />)}
            <rect x="58" y={y} width="256" height="48" fill="url(#net)" opacity=".45" />
            <circle className="lamp" cx="110" cy={y + 34} r="10" fill="url(#lampg)" style={{ '--wd': f * .7 + 's' }} />
            {f === 5 && [70, 150, 230, 300].map(x => <line key={x} x1={x} y1={y} x2={x} y2={y - 16} stroke="#8a6a4a" strokeWidth="1.2" />)}
          </g>
        )
      })}

      <g className="exc" transform="translate(384 408)">
        <rect x="0" y="24" width="44" height="8" rx="4" fill="#111826" />
        <rect x="6" y="12" width="30" height="12" fill={CRANE} />
        <rect x="8" y="2" width="14" height="10" fill={CRANE} />
        <rect x="11" y="4" width="8" height="6" fill="#0a1220" opacity=".8" />
        <g className="arm">
          <polyline points="30,14 40,0 54,10" fill="none" stroke={CRANE} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="54,10 60,10 58,18 52,16" fill="#8a97a8" />
        </g>
      </g>

      <polyline className="ln" points={mastZig} stroke="#8a6f12" strokeWidth="1.2" />
      <line className="ln" x1="364" y1="440" x2="364" y2="100" stroke={CRANE} strokeWidth="2.5" />
      <line className="ln" x1="376" y1="440" x2="376" y2="100" stroke={CRANE} strokeWidth="2.5" />
      <rect x="356" y="436" width="28" height="6" fill="url(#conc)" />
      <g className="crane-jib">
        <line className="ln" x1="250" y1="104" x2="570" y2="104" stroke={CRANE} strokeWidth="2.5" />
        <line className="ln" x1="250" y1="116" x2="570" y2="116" stroke={CRANE} strokeWidth="2.5" />
        <polyline className="ln" points={jibZig} stroke="#8a6f12" strokeWidth="1.1" />
        <polyline className="ln" points="370,60 570,104" stroke="#aebbcc" strokeWidth="1" />
        <polyline className="ln" points="370,60 250,104" stroke="#aebbcc" strokeWidth="1" />
        <line className="ln" x1="370" y1="60" x2="370" y2="104" stroke={CRANE} strokeWidth="3" />
        <rect x="236" y="100" width="26" height="24" fill="url(#conc)" />
        <rect x="340" y="88" width="34" height="16" fill={CRANE} />
        <rect x="344" y="91" width="10" height="8" fill="#ffd36b" opacity=".85" />
        <circle className="blink" cx="370" cy="54" r="3.5" />
        <rect x="496" y="114" width="8" height="8" fill="#2a3646" />
        <rect className="rope" x="499.5" y="114" width="1" height="120" fill="#cfd9e6" />
        <g className="load">
          <rect x="474" y="232" width="52" height="9" fill="#8a97a8" />
          <rect x="478" y="241" width="44" height="5" fill="#8a6a4a" />
          <path d="M500 222l-12 10h24z" fill="#2a3646" />
        </g>
      </g>

      {[700, 960].map((x, i) => (
        <g key={x}>
          <rect x={x - 28} y="450" width="56" height="16" fill="url(#conc)" />
          <polygon className="up" style={{ '--i': i }} points={`${x - 10},462 ${x + 10},462 ${x + 4},148 ${x - 4},148`} fill="url(#conc)" />
          <rect x={x - 5} y="372" width="10" height="12" fill="#3c4757" />
          <rect x={x - 6} y="458" width="12" height="40" fill="#9cc3f0" opacity=".12" />
        </g>
      ))}
      {p1.map((x, i) => <line key={'a' + x} className="ln d" pathLength="1" style={{ '--i': i + 5 }} x1="700" y1="160" x2={x} y2="376" stroke="#cfd9e6" strokeWidth="1" opacity=".7" />)}
      {p2.map((x, i) => <line key={'b' + x} className="ln d" pathLength="1" style={{ '--i': i + 8 }} x1="960" y1="160" x2={x} y2="376" stroke="#cfd9e6" strokeWidth="1" opacity=".7" />)}
      <g className="span">
        <rect x="430" y="376" width="1670" height="8" fill="url(#deckg)" />
        <line x1="430" y1="372" x2="2100" y2="372" stroke="#aebbcc" strokeWidth="1" opacity=".6" />
        <polyline points={Array.from({ length: 84 }, (_, k) => `${430 + k * 20},${k % 2 ? 384 : 396}`).join(' ')} fill="none" stroke="#7d8896" strokeWidth="1" />
        {[470, 580, 1180, 1400, 1650, 1900].map(x => <rect key={x} x={x - 5} y="396" width="10" height="60" fill="url(#conc)" />)}
        {Array.from({ length: 56 }, (_, k) => <circle key={k} cx={440 + k * 30} cy="372" r="1.6" fill="#ffd36b" opacity=".9" />)}
      </g>

      <g className="car">
        <rect x="430" y="365" width="22" height="9" rx="2" fill="#0e1624" />
        <rect x="430" y="368" width="2" height="3" fill="#ff5a4d" />
        <rect x="450" y="368" width="3" height="3" fill="#ffe9a8" />
      </g>
      <g className="car b">
        <polygon points="430,362 458,362 460,374 430,374" fill="#c9d0da" />
        <rect x="460" y="364" width="12" height="10" fill="#d9731b" />
        <rect x="430" y="368" width="2" height="3" fill="#ff5a4d" />
        <rect x="470" y="368" width="3" height="3" fill="#ffe9a8" />
      </g>

      <rect x="-900" y="380" width="3000" height="120" fill="url(#haze)" />
    </svg>
  )
}

/* ---------- beam load lab (interactive) ---------- */
function BeamLab() {
  const [load, setLoad] = useState(20)
  const d = load * .55
  const status = load < 40 ? ['ok', 'Safe'] : load < 75 ? ['warn', 'Caution'] : ['bad', 'Overloaded']
  return (
    <div className="lab">
      <h3>Try it: beam load test</h3>
      <small>Drag the slider to load a simply supported beam and watch it bend.</small>
      <svg viewBox="0 0 400 150" role="img" aria-label="Beam deflecting under load">
        <path className="sup" d="M40 104l-14 22h28zM360 104l-14 22h28z" />
        <path className={'beam ' + status[0]} d={`M40 100Q200 ${100 + 2 * d} 360 100`} fill="none" />
        <g transform={`translate(0 ${d})`}>
          <line className="arrow" x1="200" y1="14" x2="200" y2="82" />
          <path className="arrow" d="M200 88l-8-14h16z" />
          <text x="214" y="34" fill="#fff" fontSize="14" fontWeight="600">{load} kN</text>
        </g>
      </svg>
      <input type="range" min="0" max="100" value={load} onChange={e => setLoad(+e.target.value)} aria-label="Load in kilonewtons" />
      <div className="read"><span>Deflection: {(load * .38).toFixed(1)} mm</span><span>Status: <em className={status[0]}>{status[1]}</em></span></div>
    </div>
  )
}

/* ---------- activities ---------- */
function Activities() {
  const [open, setOpen] = useState(0)
  return (
    <div className="cards">
      {ACTIVITIES.map(([t, d, list, ic], i) => (
        <Pour key={t} d={i * .1}>
          <button className="act" style={{ width: '100%' }} aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="plus" aria-hidden="true" />
            <div className="in">
              <div className="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[ic]} /></svg></div>
              <h3>{t}</h3>
              <p>{d}</p>
              <div className="more"><div><ul>{list.map(x => <li key={x}>{x}</li>)}</ul></div></div>
            </div>
          </button>
        </Pour>
      ))}
    </div>
  )
}

/* ---------- AADHAR: countdown, video, social icons ---------- */
function useCountdown() {
  const start = new Date(AADHAR.start).getTime(), end = start + AADHAR.days * 864e5
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])
  const t = Math.max(0, start - now)
  return { phase: now < start ? 'before' : now < end ? 'live' : 'after', d: Math.floor(t / 864e5), h: Math.floor(t / 36e5) % 24, m: Math.floor(t / 6e4) % 60, s: Math.floor(t / 1e3) % 60 }
}
const pad = n => String(n).padStart(2, '0')
function Countdown() {
  const c = useCountdown()
  if (c.phase === 'live') return <p className="cd-msg live">AADHAR 2083 is happening now. Come and join us!</p>
  if (c.phase === 'after') return <p className="cd-msg">AADHAR 2083 has concluded. Thank you to everyone who joined us.</p>
  return (
    <div className="cd" role="timer" aria-label="Countdown to AADHAR 2083">
      {[['Days', c.d], ['Hours', pad(c.h)], ['Minutes', pad(c.m)], ['Seconds', pad(c.s)]].map(([k, v]) => <div key={k}><b>{v}</b><span>{k}</span></div>)}
    </div>
  )
}
function HeroChip() {
  const c = useCountdown()
  const txt = c.phase === 'before' ? `in ${c.d}d ${pad(c.h)}h ${pad(c.m)}m` : c.phase === 'live' ? 'live now' : 'thank you'
  return (
    <a className="evt" href="#aadhar">
      <span className="dot" aria-hidden="true" /><b>AADHAR 2083</b><span className="dts">Magh 15–17</span><span className="cdm">{txt}</span><i aria-hidden="true">→</i>
    </a>
  )
}
function embedOf(url) {
  if (!url) return null
  let m
  if ((m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/)))
    return { portrait: /shorts\//.test(url), src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` }
  if (/facebook\.com|fb\.watch/.test(url)) return { portrait: /\/reel\//.test(url), src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true` }
  if ((m = url.match(/vimeo\.com\/(\d+)/))) return { src: `https://player.vimeo.com/video/${m[1]}?autoplay=1` }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) return { src: url, file: true }
  return { link: true }
}
const PlayIcon = () => <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
function VideoPlayer({ url }) {
  const [on, setOn] = useState(false)
  const v = embedOf(url)
  if (!v) return <div className="vframe empty"><div className="vcover"><PlayIcon /><b>AADHAR 2083 teaser</b><small>Coming soon</small></div></div>
  if (v.link) return <a className="vframe" href={url} target="_blank" rel="noopener noreferrer"><div className="vcover"><PlayIcon /><b>Watch AADHAR 2083</b><small>Opens in a new tab</small></div></a>
  if (on) return (
    <div className={'vframe' + (v.portrait ? ' portrait' : '')}>
      {v.file ? <video src={v.src} controls autoPlay playsInline />
        : <iframe src={v.src} title="AADHAR 2083 video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
    </div>
  )
  return (
    <button type="button" className={'vframe' + (v.portrait ? ' portrait' : '')} onClick={() => setOn(true)} aria-label="Play AADHAR 2083 video"
      style={v.thumb ? { backgroundImage: `linear-gradient(rgba(6,20,42,.35),rgba(6,20,42,.65)),url(${v.thumb})` } : undefined}>
      <div className="vcover"><PlayIcon /><b>Watch AADHAR 2083</b><small>Tap to play</small></div>
    </button>
  )
}
const SOC = [
  ['facebook', 'Facebook', 'M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z'],
  ['instagram', 'Instagram', 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5v.01'],
  ['linkedin', 'LinkedIn', 'M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v2c1-2 6-2.5 6 2v7h-4v-6c0-2-3-2-3 0v6h-3z'],
  ['youtube', 'YouTube', 'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9v6l5-3z'],
]
function Socials() {
  const items = SOC.filter(([k]) => SOCIAL[k])
  if (!items.length) return null
  return (
    <div className="soc">
      {items.map(([k, label, d]) => <a key={k} href={SOCIAL[k]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></a>)}
    </div>
  )
}

/* ---------- contact form ---------- */
function Contact() {
  const empty = { name: '', email: '', subject: '', message: '', website: '' }
  const [f, setF] = useState(empty)
  const [state, setState] = useState({ s: 'idle', msg: '' })
  const on = k => e => setF({ ...f, [k]: e.target.value })
  const store = (k, v) => { try { if (v === undefined) return +localStorage.getItem(k) || 0; localStorage.setItem(k, v) } catch { return 0 } }
  async function submit(e) {
    e.preventDefault()
    if (f.website) { setState({ s: 'ok', msg: 'Message sent. Thank you!' }); return }
    if (Date.now() - store('cess_last_send') < 30000) { setState({ s: 'err', msg: 'Please wait a few seconds before sending another message.' }); return }
    setState({ s: 'sending', msg: '' })
    if (!CONTACT_ENDPOINT) {
      window.location.href = `mailto:${SOCIAL.email}?subject=${encodeURIComponent(f.subject || 'Message from CESS website')}&body=${encodeURIComponent(f.message + '\n\n' + f.name + ' (' + f.email + ')')}`
      setState({ s: 'ok', msg: 'Opening your email app to send the message.' }); return
    }
    try {
      const r = await fetch(CONTACT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(f) })
      const d = await r.json().catch(() => null)
      if (!r.ok || !d || !d.ok) throw new Error((d && d.error) || 'Could not send your message. Please try again.')
      store('cess_last_send', String(Date.now()))
      setState({ s: 'ok', msg: 'Message sent. Thank you! We will reply to your email soon.' })
      setF(empty)
    } catch (err) { setState({ s: 'err', msg: err.message || 'Could not send your message. Please try again.' }) }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>Your name<input value={f.name} onChange={on('name')} required maxLength="80" autoComplete="name" /></label>
      <label>Your email<input type="email" value={f.email} onChange={on('email')} required maxLength="120" autoComplete="email" /></label>
      <label>Subject<input value={f.subject} onChange={on('subject')} maxLength="120" /></label>
      <label>Message<textarea rows="5" value={f.message} onChange={on('message')} required maxLength="3000" /></label>
      <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={f.website} onChange={on('website')} name="website" />
      <button className="btn" disabled={state.s === 'sending'}><span>{state.s === 'sending' ? 'Sending…' : 'Send message'}</span></button>
      <p className={'status ' + state.s} role="status">{state.msg}</p>
    </form>
  )
}

/* ---------- footer skyline ---------- */
function Skyline() {
  const narrow = useNarrow()
  const bs = []
  for (let x = -900, i = 0; x < 2100;) {
    const w = 46 + ((i * 37) % 38), h = 56 + ((i * 53) % 72)
    if (x + w > 440 && x < 790) { x = 790; continue }
    bs.push([x, w, h, i]); x += w + 6 + ((i * 11) % 10); i++
  }
  let k = 0
  const mast = Array.from({ length: 11 }, (_, j) => `${j % 2 ? 606 : 594},${216 - j * 16}`).join(' ')
  const jib = Array.from({ length: 22 }, (_, j) => `${520 + j * 12},${j % 2 ? 50 : 58}`).join(' ')
  return (
    <svg className="sky" viewBox="0 0 1200 220" preserveAspectRatio={narrow ? 'xMidYMax slice' : 'xMidYMax meet'} aria-hidden="true">
      {bs.map(([x, w, h, i]) => {
        const y0 = 220 - h, wins = []
        for (let wy = y0 + 12; wy < 200; wy += 18) for (let wx = x + 8; wx < x + w - 12; wx += 14) {
          k++; wins.push(<rect key={k} className={k % 3 === 0 ? 'w' : 'w0'} x={wx} y={wy} width="6" height="8" style={{ '--wd': ((k * 37) % 50) / 10 + 's' }} />)
        }
        return <g key={i}><rect className="b" x={x} y={y0} width={w} height={h} />{i % 5 === 0 && <line x1={x + w / 2} y1={y0} x2={x + w / 2} y2={y0 - 12} stroke="#9cc3f0" strokeWidth="1.4" />}{wins}</g>
      })}

      <g className="cn">
        {[216, 190, 164, 138, 112].map(y => <rect key={y} x="468" y={y - 3} width="100" height="4" fill="#0b2a52" />)}
        {[474, 508, 540, 562].map(x => <line key={x} x1={x} y1="216" x2={x} y2="96" />)}
        <path d="M468 112h100M474 112l34 26M508 112l32 26M540 112l22 26" opacity=".5" />
      </g>

      <polyline className="cn" points={mast} />
      <line className="cn" x1="594" y1="216" x2="594" y2="58" style={{ stroke: '#d6a419', strokeWidth: 2.4, opacity: 1 }} />
      <line className="cn" x1="606" y1="216" x2="606" y2="58" style={{ stroke: '#d6a419', strokeWidth: 2.4, opacity: 1 }} />
      <rect x="586" y="212" width="28" height="5" fill="#5d6978" />
      <g className="cj">
        <line className="cn" x1="520" y1="50" x2="770" y2="50" style={{ stroke: '#d6a419', strokeWidth: 2.4, opacity: 1 }} />
        <line className="cn" x1="520" y1="58" x2="770" y2="58" style={{ stroke: '#d6a419', strokeWidth: 2.4, opacity: 1 }} />
        <polyline className="cn" points={jib} />
        <polyline className="cn" points="584,50 600,24 616,50" style={{ stroke: '#d6a419', strokeWidth: 2, opacity: 1 }} />
        <line className="cn" x1="600" y1="24" x2="770" y2="50" />
        <line className="cn" x1="600" y1="24" x2="520" y2="50" />
        <rect x="514" y="50" width="20" height="14" fill="#8a97a8" />
        <rect x="592" y="46" width="16" height="22" fill="#ffc21a" />
        <rect x="596" y="50" width="6" height="6" fill="#06142a" opacity=".7" />
        <circle className="blink" cx="600" cy="21" r="2.6" />
        <rect x="716" y="58" width="9" height="5" fill="#2a3646" />
        <rect className="rp" x="720" y="62" width="1" height="56" fill="#cfd9e6" />
        <g className="ld">
          <path d="M720 118l-14 10M720 118l14 10" stroke="#cfd9e6" strokeWidth="1" fill="none" />
          <rect x="702" y="128" width="36" height="6" fill="#aab4c0" />
          <rect x="706" y="134" width="28" height="3" fill="#8a6a4a" />
        </g>
      </g>

      <rect x="-900" y="214" width="3000" height="40" fill="#06142a" />
      <line x1="-900" y1="217" x2="2100" y2="217" stroke="#ffc21a" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="14 12" />
      <g className="skt">
        <rect x="0" y="203" width="30" height="9" fill="#ffc21a" />
        <rect x="31" y="205" width="12" height="7" fill="#fff" />
        <circle cx="8" cy="213" r="3" fill="#06142a" stroke="#9cc3f0" /><circle cx="24" cy="213" r="3" fill="#06142a" stroke="#9cc3f0" /><circle cx="38" cy="213" r="3" fill="#06142a" stroke="#9cc3f0" />
      </g>
    </svg>
  )
}

function Logo({ x }) {
  const [bad, setBad] = useState(!x.img)
  return bad ? <span className="lgfb">{x.name}</span> : <img src={x.img} alt={x.name} loading="lazy" decoding="async" onError={() => setBad(true)} />
}

function Sponsors() {
  const [feed, failed] = useSponsors()
  const fixed = SPONSORS.filter(([, src]) => src).map(([name, img]) => ({ name, img, cat: '', text: '', link: '' }))
  const list = SB_ON && !failed ? (feed || []) : fixed
  const run = list.length >= 4
  const base = run ? Array.from({ length: Math.ceil(8 / list.length) }, () => list).flat() : list
  const tile = (x, i) => {
    const inner = <><div className="lg"><Logo x={x} /></div><b>{x.name}</b>{x.cat && <em className="scat">{x.cat}</em>}{x.text && <small>{x.text}</small>}</>
    return x.link
      ? <a className="spc" key={x.name + i} href={x.link} target="_blank" rel="noopener noreferrer">{inner}</a>
      : <div className="spc" key={x.name + i}>{inner}</div>
  }
  return (
    <section id="sponsors" className="sponsors">
      <div className="wrap"><Pour className="sp-head"><h2>Our sponsors</h2><p>Proudly supported by organizations that believe in young engineers.</p></Pour></div>
      {list.length === 0
        ? <div className="wrap"><div className="sp-static">{Array.from({ length: 5 }, (_, i) => <div className="spt ghost" key={i}>Sponsor logo</div>)}</div></div>
        : run
          ? <div className="sp-marq" aria-label="Our sponsors"><div className="sp-row">{[...base, ...base].map(tile)}</div></div>
          : <div className="wrap"><div className="sp-static">{list.map(tile)}</div></div>}
      <div className="wrap"><Pour className="sp-cta"><a href="#contact">Become a sponsor <span aria-hidden="true">→</span></a></Pour></div>
    </section>
  )
}

const fmtDate = d => { try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return '' } }

function GallerySection({ events }) {
  const [cat, setCat] = useState('All'), [open, setOpen] = useState(null)
  const cats = CATEGORIES.filter(c => events.some(e => e.cat === c))
  const shown = cat === 'All' ? events : events.filter(e => e.cat === cat)
  const n = open ? open.e.photos.length : 0
  useEffect(() => {
    if (!open) return
    const k = e => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen(o => ({ ...o, i: (o.i + 1) % o.e.photos.length }))
      if (e.key === 'ArrowLeft') setOpen(o => ({ ...o, i: (o.i - 1 + o.e.photos.length) % o.e.photos.length }))
    }
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [!!open]) // eslint-disable-line react-hooks/exhaustive-deps
  const cur = open && open.e.photos[open.i]
  const step = d => e => { e.stopPropagation(); setOpen({ ...open, i: (open.i + d + n) % n }) }
  return (
    <section id="gallery" className="gal-bg">
      <div className="wrap sec">
        <Title>Event gallery</Title>
        <p className="sub">Moments from our events, workshops and site visits.</p>
        {cats.length > 1 && (
          <div className="gcats" role="tablist" aria-label="Gallery categories">
            {['All', ...cats].map(c => <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        )}
        <div className="evg">
          {shown.map(e => (
            <button key={e.id} type="button" className="evc" onClick={() => setOpen({ e, i: 0 })} aria-label={`Open ${e.title}`}>
              <img src={e.photos[0].img} alt={e.title} loading="lazy" decoding="async" />
              <span className="evi"><i>{e.cat}{e.date ? ' · ' + fmtDate(e.date) : ''}</i><b>{e.title}</b><small>{e.photos.length} photo{e.photos.length > 1 ? 's' : ''}</small></span>
            </button>
          ))}
        </div>
      </div>
      {cur && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={open.e.title} onClick={() => setOpen(null)}>
          <figure className="lbf" onClick={e => e.stopPropagation()}>
            <img src={cur.img} alt={cur.cap || open.e.title} />
            <figcaption>
              <span className="lbm">{open.e.cat}{open.e.date ? ' · ' + fmtDate(open.e.date) : ''}{n > 1 ? ` · ${open.i + 1} / ${n}` : ''}</span>
              <strong>{open.e.title}</strong>
              {cur.cap && <span className="lbc">{cur.cap}</span>}
              {open.e.text && <span className="lbd">{open.e.text}</span>}
            </figcaption>
          </figure>
          <button type="button" className="x" aria-label="Close" onClick={() => setOpen(null)}>×</button>
          {n > 1 && <>
            <button type="button" className="pv" aria-label="Previous photo" onClick={step(-1)}>‹</button>
            <button type="button" className="nx" aria-label="Next photo" onClick={step(1)}>›</button>
          </>}
        </div>
      )}
    </section>
  )
}

function SubmitArticle() {
  const empty = { name: '', email: '', phone: '', affiliation: '', title: '', abstract: '', website: '' }
  const [f, setF] = useState(empty), [file, setFile] = useState(null), [st, setSt] = useState({ s: 'idle', msg: '' })
  const on = k => e => setF({ ...f, [k]: e.target.value })
  async function go(e) {
    e.preventDefault()
    if (f.website) { setSt({ s: 'ok', msg: 'Thank you! Your article has been received.' }); return }
    if (!file) { setSt({ s: 'err', msg: 'Please attach your article (PDF or DOCX).' }); return }
    let last = 0; try { last = +localStorage.getItem('cess_last_article') || 0 } catch { /* ignore */ }
    if (Date.now() - last < 30000) { setSt({ s: 'err', msg: 'Please wait a few seconds before submitting again.' }); return }
    setSt({ s: 'sending', msg: '' })
    try {
      await submitArticle(f, file)
      try { localStorage.setItem('cess_last_article', String(Date.now())) } catch { /* ignore */ }
      setSt({ s: 'ok', msg: 'Thank you! Your article has been received. Our editorial team will review it and contact you by email.' })
      setF(empty); setFile(null); e.target.reset()
    } catch (err) { setSt({ s: 'err', msg: err.message || 'Could not submit. Please try again.' }) }
  }
  return (
    <form className="form artf" onSubmit={go}>
      <h3>Submit an article</h3>
      <p className="sub2">Submissions are private and seen only by the BRIDGE editorial team until officially published.</p>
      <div className="two2">
        <label>Author name<input value={f.name} onChange={on('name')} required maxLength="120" autoComplete="name" /></label>
        <label>Email<input type="email" value={f.email} onChange={on('email')} required maxLength="160" autoComplete="email" /></label>
        <label>Phone (optional)<input type="tel" value={f.phone} onChange={on('phone')} maxLength="30" autoComplete="tel" /></label>
        <label>Batch / affiliation<input value={f.affiliation} onChange={on('affiliation')} maxLength="160" placeholder="e.g. 081 BCE, IOE Pulchowk" /></label>
      </div>
      <label>Article title<input value={f.title} onChange={on('title')} required maxLength="200" /></label>
      <label>Abstract<textarea rows="5" value={f.abstract} onChange={on('abstract')} required maxLength="4000" /></label>
      <label>Article file (PDF or DOCX, max 10 MB)<input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e => setFile(e.target.files[0] || null)} required /></label>
      <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={f.website} onChange={on('website')} name="website" />
      <button className="btn" disabled={st.s === 'sending'}><span>{st.s === 'sending' ? 'Uploading…' : 'Submit article'}</span></button>
      <p className={'status ' + st.s} role="status">{st.msg}</p>
    </form>
  )
}

function Bridge() {
  const [eds] = useEditions()
  return (
    <section id="bridge" className="bp-bg">
      <div className="wrap sec">
        <Floaters n={5} />
        <Title>BRIDGE Magazine</Title>
        <p className="sub">Read the latest editions of BRIDGE, or send us your own article.</p>
        {eds && eds.length > 0 && (
          <div className="eds">
            {eds.map((m, i) => (
              <Pour key={m.id} d={(i % 3) * .1} className="ed">
                <div className="cv">{m.cover ? <img src={m.cover} alt={'Cover of ' + m.title} loading="lazy" decoding="async" /> : <span>BRIDGE</span>}</div>
                <div className="edb">
                  <i>{[m.vol && 'Vol. ' + m.vol, m.year].filter(Boolean).join(' · ')}</i>
                  <h3>{m.title}</h3>
                  {m.text && <p>{m.text}</p>}
                  {m.pdf && <div className="acts"><a className="btn" href={m.pdf} target="_blank" rel="noopener noreferrer"><span>Read online</span></a><a className="ghost" href={m.dl}>Download PDF</a></div>}
                </div>
              </Pour>
            ))}
          </div>
        )}
        <SubmitArticle />
      </div>
    </section>
  )
}

function MemberCheck() {
  const [q, setQ] = useState(''), [st, setSt] = useState({ s: 'idle' })
  if (!SB_ON) return null
  async function go(e) {
    e.preventDefault()
    const roll = normRoll(q)
    if (!ROLL_RE.test(roll)) { setSt({ s: 'err', msg: 'Enter your roll number like 081BCE117.' }); return }
    setSt({ s: 'load' })
    try { setSt({ s: 'done', found: await verifyMember(roll) }) }
    catch { setSt({ s: 'err', msg: 'Could not check right now. Please try again in a moment.' }) }
  }
  return (
    <section id="member" className="member">
      <div className="wrap mc">
        <div><h2>Are you a CESS member?</h2><p>Enter your roll number (for example 081BCE117) to verify your membership.</p></div>
        <div>
          <form className="mform" onSubmit={go}>
            <input value={q} onChange={e => setQ(e.target.value.toUpperCase())} maxLength="20" placeholder="Roll number, e.g. 081BCE117" aria-label="Roll number" autoCapitalize="characters" autoCorrect="off" spellCheck="false" />
            <button className="btn" disabled={st.s === 'load'}><span>{st.s === 'load' ? 'Checking…' : 'Verify'}</span></button>
          </form>
          {st.s === 'err' && <p className="status err" role="status">{st.msg}</p>}
          {st.s === 'done' && (st.found.length
            ? <div className="mres">{st.found.map((m, i) => <div className="mhit" key={i}><i aria-hidden="true">✓</i><div><b>{m.name}</b><span>{[m.roll, m.phone].filter(Boolean).join(' · ')}</span></div></div>)}</div>
            : <div className="mres"><div className="mhit no"><i aria-hidden="true">!</i><div><b>No member found</b><span>Check the roll number, or contact us if you think this is a mistake.</span></div></div></div>)}
        </div>
      </div>
    </section>
  )
}

function Site() {
  const [sp, setSp] = useState(0), [solid, setSolid] = useState(false), [open, setOpen] = useState(false), [active, setActive] = useState('')
  const [showAllTeam, setShowAllTeam] = useState(false)
  const [showDev, setShowDev] = useState(false)
  const [ripples, setRipples] = useState([])
  const heroRef = useRef(null)
  const lastTiltEl = useRef(null)
  const [gal] = useGallery()
  const hasGal = !!(gal && gal.length)
  const links = ['AADHAR', 'About', 'Activities', ...(hasGal ? ['Gallery'] : []), 'Team', ...(BRIDGE_READY ? ['BRIDGE'] : [])]
  const visibleTeam = showAllTeam ? TEAM : TEAM.slice(0, 1)
  const hiddenMembersCount = TEAM.slice(1).reduce((sum, [, list]) => sum + list.length, 0)

  useEffect(() => {
    document.title = 'CESS Nepal | Civil Engineering Students Society, IOE Pulchowk Campus'
    document.documentElement.lang = 'en'
    let m = document.querySelector('meta[name="description"]')
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m) }
    m.content = 'CESS Nepal (CESS Pulchowk) is the student-led Civil Engineering Students Society of IOE Pulchowk Campus, Lalitpur. Workshops, exhibitions, BRIDGE magazine and AADHAR 2083 on Magh 15, 16 and 17.'
  }, [])

  // Smooth scroll progress + subtle 3D backdrop parallax
  useEffect(() => {
    let ticking = false
    const f = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const h = document.documentElement
        setSp(scrollY / (h.scrollHeight - innerHeight || 1))
        setSolid(scrollY > 60)
        h.style.setProperty('--scroll-y', scrollY.toFixed(1) + 'px')
        ticking = false
      })
    }
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('main section[id]').forEach(s => io.observe(s)); return () => io.disconnect()
  }, [hasGal])

  // Universal 3D tilt + spotlight across all interactive cards on both PC & mobile touch
  useEffect(() => {
    const resetEl = el => {
      if (!el) return
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    const onMove = (clientX, clientY, target) => {
      const c = target?.closest?.('.act,.pil,.day,.ad-panel,.card,.spc,.evc')
      if (lastTiltEl.current && lastTiltEl.current !== c) resetEl(lastTiltEl.current)
      lastTiltEl.current = c || null
      if (!c) return
      const r = c.getBoundingClientRect()
      const x = clientX - r.left, y = clientY - r.top
      const nx = x / r.width - 0.5, ny = y / r.height - 0.5
      c.style.setProperty('--gx', x.toFixed(1) + 'px')
      c.style.setProperty('--gy', y.toFixed(1) + 'px')
      c.style.setProperty('--rx', (-ny * 10).toFixed(2) + 'deg')
      c.style.setProperty('--ry', (nx * 12).toFixed(2) + 'deg')
    }
    const handlePointer = e => onMove(e.clientX, e.clientY, e.target)
    const handleTouch = e => {
      if (!e.touches[0]) return
      const t = e.touches[0]
      onMove(t.clientX, t.clientY, document.elementFromPoint(t.clientX, t.clientY))
    }
    const handleEnd = () => { resetEl(lastTiltEl.current); lastTiltEl.current = null }
    addEventListener('pointermove', handlePointer, { passive: true })
    addEventListener('touchmove', handleTouch, { passive: true })
    addEventListener('touchend', handleEnd, { passive: true })
    return () => {
      removeEventListener('pointermove', handlePointer)
      removeEventListener('touchmove', handleTouch)
      removeEventListener('touchend', handleEnd)
    }
  }, [])

  // Mobile gyroscope tilt for the 3D Hero section
  useEffect(() => {
    const onOrient = e => {
      if (e.gamma == null || e.beta == null || !heroRef.current) return
      const px = Math.max(-0.5, Math.min(0.5, e.gamma / 50))
      const py = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 50))
      heroRef.current.style.setProperty('--px', px.toFixed(3))
      heroRef.current.style.setProperty('--py', py.toFixed(3))
    }
    addEventListener('deviceorientation', onOrient, { passive: true })
    return () => removeEventListener('deviceorientation', onOrient)
  }, [])

  // Global 3D click / tap particle + survey crosshair burst
  useEffect(() => {
    const COLORS = ['#ffc21a', '#35d1c0', '#8b93ff', '#ff7a59']
    const onDown = e => {
      if (e.target.closest?.('input,textarea,select')) return
      const x = e.clientX, y = e.clientY, id = performance.now() + Math.random()
      const inHero = heroRef.current?.contains(e.target) && !e.target.closest?.('a,button')
      let label = ''
      if (inHero) {
        const r = heroRef.current.getBoundingClientRect()
        label = `E ${Math.round(x - r.left)}  N ${Math.round(r.height - (y - r.top))}`
      }
      const sparks = Array.from({ length: 6 }, (_, i) => {
        const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.5
        const dist = 28 + Math.random() * 28
        return {
          tx: (Math.cos(ang) * dist).toFixed(1) + 'px',
          ty: (Math.sin(ang) * dist).toFixed(1) + 'px',
          c: COLORS[i % COLORS.length],
        }
      })
      setRipples(a => [...a.slice(-5), { id, x, y, l: label, sparks }])
      setTimeout(() => setRipples(a => a.filter(q => q.id !== id)), 1450)
    }
    addEventListener('pointerdown', onDown, { passive: true })
    return () => removeEventListener('pointerdown', onDown)
  }, [])

  const move = e => {
    if (!heroRef.current) return
    const r = heroRef.current.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = heroRef.current.style
    s.setProperty('--mx', x + 'px'); s.setProperty('--my', y + 'px')
    s.setProperty('--px', (x / r.width - .5).toFixed(3)); s.setProperty('--py', (y / r.height - .5).toFixed(3))
  }

  return (<>
    <style>{CSS}</style>
    <div className="backdrop" aria-hidden="true" />
    <a className="skip" href="#main">Skip to content</a>
    <div className="ruler" aria-hidden="true"><i style={{ '--sp': sp }} /></div>
    {ripples.map(r => (
      <div key={r.id} className="rip" data-l={r.l || undefined} style={{ left: r.x, top: r.y }}>
        <i /><i />
        {r.sparks.map((s, idx) => <b key={idx} style={{ '--tx': s.tx, '--ty': s.ty, '--pc': s.c }} />)}
      </div>
    ))}
    <header className={'nav' + (solid || open ? ' solid' : '')}>
      <Brand />
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
      <nav id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map(x => <a key={x} href={'#' + x.toLowerCase()} className={(active === x.toLowerCase() ? 'cur ' : '') + (x === 'AADHAR' ? 'hot' : '')}>{x === 'AADHAR' ? 'AADHAR 2083' : x}</a>)}
        <a className="cta" href="#contact"><span>Contact</span></a>
      </nav>
    </header>
    <main id="main">
      <section className="hero" id="top" ref={heroRef} onPointerMove={move}>
        <div className="g1" /><div className="g2" />
        <div className="wrap"><div className="copy">
          <Pour now><HeroChip /></Pour>
          <Pour as="p" now className="tag">Civil Engineering Students’ Society, Pulchowk Campus</Pour>
          <h1>
            <Pour as="span" now d={.1}>We build the</Pour>
            <Pour as="span" now d={.25} className="hl">people who</Pour>
            <Pour as="span" now d={.4}>build Nepal.</Pour>
          </h1>
          <Pour as="p" now d={.6} className="lead">Skills, site visits and a community for civil engineering students at Pulchowk Campus.</Pour>
          <Pour now d={.75} className="acts"><a className="btn" href="#aadhar"><span>Explore AADHAR 2083</span></a><a className="ghost" href="#activities">See what we do</a></Pour>
        </div></div>
        <Scene />
      </section>
      <div className="band" aria-hidden="true"><div>{[...TOPICS, ...TOPICS, ...TOPICS, ...TOPICS].map((t, i) => <span key={i}>{t}</span>)}</div></div>
      <section className="wrap stats">{STATS.map(([k, v]) => <div key={k}><Counter to={v} /><span>{k}</span></div>)}</section>

      <section id="aadhar" className="aadhar">
        <div className="wrap sec">
          <Floaters n={5} />
          <div className="ad-top">
            <div>
              <Pour as="p" className="ad-kick">Our grand event · Magh 15, 16 and 17, 2083</Pour>
              <Pour as="h2" d={.05} className="ad-title">AADHAR <em>2083</em></Pour>
              <Pour as="p" d={.1} className="ad-theme">“{AADHAR.theme}”</Pour>
              <Pour as="p" d={.15} className="ad-blurb">{AADHAR.blurb}</Pour>
            </div>
            <Pour d={.15} className="ad-panel">
              <h3>Join us from Magh 15</h3>
              <Countdown />
              <ul className="facts">
                <li><b>When</b><span>Magh 15, 16 and 17, 2083<br />Friday 29 Jan to Sunday 31 Jan 2027</span></li>
                <li><b>Where</b><span>Pulchowk Campus, Lalitpur</span></li>
                <li><b>Host</b><span>Civil Engineering Students’ Society (CESS)</span></li>
              </ul>
              <div className="acts">
                {AADHAR.register && <a className="btn" href={AADHAR.register} target="_blank" rel="noopener noreferrer"><span>Register now</span></a>}
                {AADHAR.register
                  ? <a className="ghost" href="#aadhar-video">Watch the teaser</a>
                  : <a className="btn" href="#aadhar-video"><span>Watch AADHAR 2083</span></a>}
                <a className="ghost" href={CAL} target="_blank" rel="noopener noreferrer">Add to calendar</a>
              </div>
            </Pour>
          </div>
          <Banner />
          <div className="ad-days">
            {DAYS.map(([n, bs, ad, t, x], i) => (
              <Pour key={n} d={i * .1} className="day">
                <div className="dn"><b>{n}</b><span>{bs}</span></div>
                <p className="dd">{ad}</p>
                <h3>{t}</h3>
                <p>{x}</p>
              </Pour>
            ))}
          </div>
          <div className={'vid' + (embedOf(AADHAR.video)?.portrait ? ' vp' : '')} id="aadhar-video">
            <Pour className="vid-head"><h3>Watch AADHAR 2083</h3><p>Teaser and highlights from the CESS team.</p>{AADHAR.video && <a className="vid-link" href={AADHAR.video} target="_blank" rel="noopener noreferrer">Open the original video ↗</a>}</Pour>
            <Pour d={.1}><VideoPlayer url={AADHAR.video} /></Pour>
          </div>
        </div>
      </section>

      <section id="about" className="about-bg">
        <div className="wrap sec">
          <Floaters n={6} />
          <div className="two ab-head">
            <Title>About us</Title>
            <div>
              <Pour as="p" className="big">CESS is the non-profit, non-political, student-led society of civil engineering students at Pulchowk Campus. We turn classroom theory into real engineering skill through hands-on learning, teamwork and a strong professional network.</Pour>
              <Pour d={.1} className="chips">{VALUES.map(v => <span key={v}>{v}</span>)}</Pour>
            </div>
          </div>
          <div className="pillars">
            {PILLARS.map(([t, d, ic], i) => (
              <Pour key={t} d={i * .08} className="pil">
                <div className="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[ic]} /></svg></div>
                <h3>{t}</h3><p>{d}</p>
              </Pour>
            ))}
          </div>
          <div className="gal">
            {PHOTOS.map(([src, alt], i) => (
              <Pour as="figure" key={alt} d={i * .12}><img src={src} alt={alt} loading="lazy" decoding="async" /></Pour>
            ))}
          </div>
          <div className="ab-more">
            <details className="story">
              <summary>Read our full story</summary>
              {ABOUT.map((t, i) => <p key={i}>{t}</p>)}
            </details>
            <Pour><BeamLab /></Pour>
          </div>
        </div>
      </section>

      <section id="activities" className="bp-bg">
        <div className="wrap sec">
          <Floaters n={8} />
          <Title>What we do</Title>
          <p className="sub">How we help students learn beyond the classroom.</p>
          <Activities />
        </div>
      </section>

      {hasGal && <GallerySection events={gal} />}

      <section id="team" className="team-bg">
        <div className="wrap sec">
          <Floaters n={6} />
          <Title>Our team</Title>
          <p className="sub">The committee that runs CESS this year.</p>
          {visibleTeam.map(([group, list]) => (
            <div key={group} className="grp">
              <h3 className="gt">{group}</h3>
              <div className="team">{list.map(([n, r, im], i) => (
                <Pour key={n + r + i} d={(i % 4) * .1} className="card">
                  <div className="ph">
                    {im
                      ? <img src={im} alt={n} loading="lazy" decoding="async" />
                      : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0M2 14h20v3H2zM12 4v5M8 20c0-2.2 1.8-4 4-4s4 1.8 4 4" /></svg>}
                  </div>
                  <b>{n}</b><span>{r}</span>
                </Pour>
              ))}</div>
            </div>
          ))}
          {TEAM.length > 1 && (
            <div className="team-toggle">
              <button
                type="button"
                className="ghost"
                aria-expanded={showAllTeam}
                onClick={() => {
                  if (showAllTeam) document.getElementById('team')?.scrollIntoView({ behavior: 'smooth' })
                  setShowAllTeam(!showAllTeam)
                }}
              >
                {showAllTeam ? 'Show less' : `See more (${hiddenMembersCount} more members)`}
              </button>
            </div>
          )}
        </div>
      </section>

      {BRIDGE_READY && <Bridge />}

      <Sponsors />

      <MemberCheck />

      <section id="contact" className="ct-bg">
        <div className="wrap sec two">
          <Floaters n={5} />
          <div><Title>Let's build something.</Title>
            <p className="prose">Questions, collaborations or sponsorship? Your message goes straight to our team's email.</p>
            <address style={{ marginTop: '1.2rem' }}>Pulchowk Campus, Lalitpur, Nepal<br /><a href={'mailto:' + SOCIAL.email}>{SOCIAL.email}</a></address><Socials /></div>
          <Contact />
        </div>
      </section>
    </main>
    <footer>
      <div className="wrap"><p className="word" aria-hidden="true">CESS</p></div>
      <Skyline />
      <div className="foot">
        <div className="wrap fgrid">
          <div className="fbrand">
            <Brand />
            <p>Civil Engineering Students’ Society, Pulchowk Campus. Learning beyond the classroom, one project at a time.</p>
            <Socials />
          </div>
          <nav aria-label="Footer">
            <h4>Explore</h4>
            <a href="#aadhar">AADHAR 2083</a>
            <a href="#about">About</a>
            <a href="#activities">Activities</a>
            <a href="#team">Team</a>
            {BRIDGE_READY && <a href="#bridge">BRIDGE</a>}
            <a href="#sponsors">Sponsors</a>
            <a href="#contact">Contact</a>
          </nav>
          <div>
            <h4>Contact</h4>
            <address>
              Pulchowk Campus<br />
              Lalitpur, Nepal<br />
              <a href={'mailto:' + SOCIAL.email}>{SOCIAL.email}</a>
            </address>
            <button type="button" className="dev-btn" onClick={() => setShowDev(true)}>
              <i aria-hidden="true" />
              <span>Contact Developer</span>
            </button>
          </div>
        </div>
        <div className="wrap">
          <div className="row">
            <span>© {new Date().getFullYear()} CESS Nepal. All rights reserved.</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
    {showDev && <DeveloperModal onClose={() => setShowDev(false)} />}
    <button className={'top' + (solid ? ' show' : '')} aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
      <svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  </>)
}

export default function App() {
  if (location.pathname.startsWith('/admin')) return <Suspense fallback={null}><Admin /></Suspense>
  return <Site />
}