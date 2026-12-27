// Version 2 screens. Everything here is added to the page from script (markup and styles), so the game also runs under
// an older copy of index.html while a release rolls out. It draws; main.js owns the state and passes it in as X.
import { T, BIOMES, LEVELS, DEPTHS, UPGRADES, MEDALS, RELICS, FOSSILS, WONDERS, NOTES, CREATURES, RANKS, REWARDS, DIFFICULTY } from './config.js?v=24';
import { CRITTERS, MINERALS, FISH, BUFFS, WARES, MODS, MOD_GOOD, MOD_BAD, JOBS, EVENTS, comboMul, COMBO_T, FOLK, TRADES, BUILDINGS } from './content.js?v=24';
import { jobText } from './things.js?v=24';
import { KINDS } from './scores.js?v=24';

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n || 0).toLocaleString('en-US');
const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const css = (hex) => '#' + hex.toString(16).padStart(6, '0');
export const ACC = ['#ff9f4a', '#40f0d0', '#c48aff', '#5ad0ff', '#ff6a2a'];
const BAND = ['#4a2f18,#2a1a0e', '#12363a,#0a1c22', '#3a2550,#1c1228', '#173a44,#0b1e26', '#4a1a0c,#200a06'];

const CSS = `
.card, .side { scrollbar-width: thin; scrollbar-color: rgba(255,198,90,.35) transparent; }
.card::-webkit-scrollbar, .side::-webkit-scrollbar { width: 9px; } .card::-webkit-scrollbar-track { background: transparent; } .card::-webkit-scrollbar-thumb, .side::-webkit-scrollbar-thumb { background: rgba(255,198,90,.28); border-radius: 6px; border: 2px solid transparent; background-clip: padding-box; }
.card.xwide { width: min(1080px, 96vw); }
.ph { width: 64px; height: 64px; object-fit: contain; display: block; } .ph:not([src]) { opacity: 0; }
.tick { color: var(--green); } .dimx { color: var(--dim); }
.pbar { display: block; height: 6px; border-radius: 4px; background: rgba(255,255,255,.09); overflow: hidden; } .pbar s { display: block; height: 100%; background: linear-gradient(90deg, var(--gold2), var(--gold)); }
.stars { letter-spacing: .06em; color: var(--gold); white-space: nowrap; } .stars i { font-style: normal; color: rgba(255,255,255,.2); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; } .chip { padding: 4px 9px; border-radius: 8px; border: 1px solid rgba(255,220,170,.16); background: rgba(255,255,255,.045); font-size: 12px; letter-spacing: .08em; font-weight: 600; } .chip b { color: #fff; } .chip.good { border-color: rgba(157,255,138,.45); color: #c8ffb8; } .chip.bad { border-color: rgba(255,120,96,.5); color: #ffc0b0; }
/* in the level */
#jobs { position: absolute; left: max(12px, env(safe-area-inset-left)); top: calc(max(10px, env(safe-area-inset-top)) + 122px); width: 212px; padding: 8px 11px 9px; }
#jobs .lbl { display: flex; justify-content: space-between; } #jobs .lbl b { color: var(--gold); letter-spacing: .06em; }
#jobs .jb { display: grid; grid-template-columns: 15px 1fr auto; gap: 0 5px; align-items: baseline; margin-top: 5px; font-size: 13px; line-height: 1.15; font-weight: 600; color: #e6dac6; } #jobs .jb em { font-style: normal; color: var(--gold); } #jobs .jb span { color: var(--dim); font-variant-numeric: tabular-nums; }
#jobs .jb.done { color: var(--green); } #jobs .jb.done em { color: var(--green); } #jobs .jb.lost { opacity: .45; text-decoration: line-through; } #jobs .jb .pbar { grid-column: 2 / 4; height: 3px; margin-top: 3px; } #jobs .jb.flash { animation: pulse .3s 4 alternate; }
#buffs { position: absolute; left: max(12px, env(safe-area-inset-left)); display: grid; gap: 5px; width: 212px; } #buffs .bf { display: grid; grid-template-columns: 22px 1fr auto; gap: 0 6px; align-items: center; padding: 4px 9px; border-radius: 10px; background: rgba(8,6,4,.62); border: 1px solid var(--bc); font-size: 12px; font-weight: 700; letter-spacing: .1em; color: var(--bc); box-shadow: 0 0 14px -4px var(--bc); } #buffs .bf i { font-style: normal; font-size: 17px; text-align: center; } #buffs .bf b { color: #fff; font-variant-numeric: tabular-nums; } #buffs .bf u { grid-column: 1 / 4; height: 3px; border-radius: 2px; background: var(--bc); margin-top: 3px; } #buffs .bf.end { animation: blink .5s infinite; }
#combo { position: absolute; left: 50%; top: calc(max(10px, env(safe-area-inset-top)) + 92px); transform: translateX(-50%); text-align: center; pointer-events: none; transition: opacity .2s; } #combo b { display: block; font-family: 'Rye', serif; font-weight: 400; font-size: 25px; color: #ffe08a; text-shadow: 0 2px 12px #000, 0 0 20px rgba(255,180,60,.5); line-height: 1; } #combo small { font-size: 11px; letter-spacing: .3em; color: #f4e4c4; font-weight: 700; text-shadow: 0 1px 6px #000; } #combo u { display: block; height: 3px; width: 110px; margin: 4px auto 0; border-radius: 2px; background: var(--gold); transform-origin: 50% 50%; }
#prompt { position: absolute; left: 0; top: 0; transform: translate(-50%, -100%); padding: 6px 12px; border-radius: 10px; background: rgba(10,7,4,.82); border: 1px solid rgba(255,198,90,.6); font-size: 14px; font-weight: 700; letter-spacing: .1em; white-space: nowrap; box-shadow: 0 6px 20px rgba(0,0,0,.5); cursor: pointer; pointer-events: auto; } #prompt kbd { font: inherit; font-size: 12px; margin-right: 7px; padding: 1px 7px; border-radius: 5px; background: var(--gold); color: #1a1006; } #prompt em { font-style: normal; color: var(--gold); margin-left: 7px; } #prompt.poor em { color: #ff8a7a; } #prompt.hot { border-color: #ff6a4a; background: rgba(70,14,6,.9); animation: pulse .18s infinite alternate; } #prompt::after { content: ''; position: absolute; left: 50%; bottom: -6px; width: 10px; height: 10px; margin-left: -5px; background: inherit; border: inherit; border-width: 0 1px 1px 0; transform: rotate(45deg); border-color: inherit; border-style: solid; }
.mini.sel, .stone.sel, .lock-it.sel, .jtabs button.sel { outline: 2px solid var(--gold); outline-offset: 2px; }
#tb-hook { right: calc(max(20px, env(safe-area-inset-right)) + 192px); bottom: calc(max(18px, env(safe-area-inset-bottom)) + 6px); width: 58px; height: 58px; font-size: 11px; background: rgba(230,190,120,.18); border-color: rgba(236,196,120,.8); } @media (max-width: 760px) and (orientation: portrait) { #tb-hook { right: calc(max(20px, env(safe-area-inset-right)) + 15px); bottom: calc(max(18px, env(safe-area-inset-bottom)) + 192px); } }
@media (max-width: 760px) and (orientation: portrait) { #tut { margin-bottom: 50px; } }
#tb-use { right: calc(max(20px, env(safe-area-inset-right)) + 158px); bottom: calc(max(18px, env(safe-area-inset-bottom)) + 88px); width: 62px; height: 62px; background: rgba(157,255,138,.2); border-color: rgba(157,255,138,.8); } #tb-use.hot { background: rgba(255,90,60,.5); border-color: #ff8a6a; }
#toast { position: absolute; right: max(12px, env(safe-area-inset-right)); top: calc(max(10px, env(safe-area-inset-top)) + 172px); display: grid; gap: 7px; justify-items: end; } .tst { display: grid; grid-template-columns: 58px 1fr; gap: 0 10px; align-items: center; width: 262px; padding: 7px 12px 7px 7px; border-radius: 12px; background: linear-gradient(170deg, rgba(60,42,18,.88), rgba(14,10,5,.92)); border: 1px solid rgba(255,198,90,.5); animation: tin .4s cubic-bezier(.2,1.3,.4,1); transition: opacity .4s; } .tst .ph { width: 58px; height: 58px; } .tst .k { font-size: 10px; letter-spacing: .24em; color: var(--gold); font-weight: 700; } .tst .n { font-size: 16px; font-weight: 800; letter-spacing: .04em; line-height: 1.1; } .tst .t { font-family: Barlow, sans-serif; font-size: 11.5px; color: #cfc2ac; line-height: 1.25; margin-top: 2px; } @keyframes tin { from { opacity: 0; transform: translateX(40px); } }
#way { position: absolute; left: 0; top: 0; pointer-events: none; font-size: 12px; font-weight: 700; letter-spacing: .08em; color: #8ff0ff; text-shadow: 0 1px 6px #000; text-align: center; } #way i { display: block; font-style: normal; font-size: 22px; line-height: 1; }
#hud .spend { font-size: 12px; letter-spacing: .08em; color: var(--dim); font-weight: 600; margin-top: 3px; } #hud .spend b { color: var(--gold); }
#descend .d4:empty { display: none; } #descend .d4 { width: fit-content; max-width: 88vw; padding: 12px 24px 13px; border-radius: 14px; background: rgba(8,6,4,.74); border: 1px solid rgba(255,198,90,.28); font-family: 'Barlow Condensed', sans-serif; text-shadow: none; letter-spacing: 0; margin: 18px auto 0; display: grid; gap: 5px; justify-items: center; } #descend .d4 .ev { font-size: 15px; letter-spacing: .2em; color: #9dffb0; font-weight: 700; } #descend .d4 .evt { font-family: Barlow, sans-serif; font-size: 13px; color: #cfe8d0; margin-bottom: 8px; } #descend .d4 .jl { font-size: 14px; letter-spacing: .06em; color: #e8dcc6; } #descend .d4 .jl b { color: var(--gold); }
@media (max-width: 760px) { #jobs { width: 168px; padding: 6px 9px; } #jobs .jb { font-size: 11.5px; } #jobs .jb .pbar { display: none; } #buffs { width: 140px; } #buffs .bf { font-size: 10px; } .tst { width: 206px; grid-template-columns: 44px 1fr; } .tst .ph { width: 44px; height: 44px; } .tst .t { display: none; } .tst .n { font-size: 14px; } #toast { top: calc(max(10px, env(safe-area-inset-top)) + 168px); } }
@media (max-height: 520px) { #jobs { top: calc(max(10px, env(safe-area-inset-top)) + 96px); width: 172px; padding: 5px 9px; } #jobs .jb { font-size: 11px; margin-top: 3px; } #jobs .jb .pbar { display: none; } #buffs { width: 150px; } #toast { top: calc(max(10px, env(safe-area-inset-top)) + 150px); } .tst .t { display: none; } #combo { top: 74px; } }
/* the AI playthrough */
#aibar { position: absolute; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; align-items: center; gap: 7px; padding: 7px 8px 7px 14px; pointer-events: auto; white-space: nowrap; max-width: 96vw; } #aibar > b { font-size: 12px; letter-spacing: .22em; color: var(--teal); margin-right: 4px; } #aibar > b i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 8px; background: var(--teal); box-shadow: 0 0 10px var(--teal); animation: blink 1.4s infinite; } #aibar .seg button { padding: 6px 10px; min-width: 38px; } #aibar .mini { min-height: 32px; } #aibar .mini kbd { font: inherit; font-size: 11px; color: var(--gold); margin-left: 6px; } #aibar.me > b, #aibar.me .w { display: none; } #aibar.me { padding: 6px; }
@media (max-width: 760px) { #aibar { gap: 5px; padding: 6px; } #aibar > b, #aibar .mini kbd { display: none; } #aibar .mini { padding: 7px 9px; font-size: 12px; letter-spacing: .06em; } }
#aibar .seg { display: flex; gap: 4px; } #aibar .seg button, .airow .seg button { border-radius: 8px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.04); font-size: 13px; font-weight: 700; letter-spacing: .08em; } #aibar .seg button.on, .airow .seg button.on { border-color: var(--gold); color: var(--gold); background: rgba(255,198,90,.14); }
.airow { margin: 0 0 14px; } .airow .lbl { margin-bottom: 6px; } .airow .seg { display: flex; flex-wrap: wrap; gap: 6px; } .airow .seg button { flex: 1 1 auto; min-height: 42px; padding: 8px 12px; } .airow .seg button small { display: block; font-size: 11px; letter-spacing: .04em; opacity: .75; }
#title .mbtn.ai { border-color: rgba(111,232,214,.5); background: linear-gradient(90deg, rgba(60,170,150,.24), rgba(60,170,150,.07)); }
/* lost miners, the gold run and the camp */
.bub { position: absolute; left: 0; top: 0; max-width: 230px; padding: 8px 12px 9px; border-radius: 13px; background: #f4e8cc; color: #2a1c10; font: 600 14px/1.25 Barlow, sans-serif; pointer-events: none; box-shadow: 0 6px 20px rgba(0,0,0,.5); transition: opacity .3s; z-index: 2; } .bub b { display: block; font: 700 11px/1 'Barlow Condensed', sans-serif; letter-spacing: .16em; color: #a0521a; margin-bottom: 4px; } .bub::after { content: ''; position: absolute; left: 50%; bottom: -9px; margin-left: -9px; border: 9px solid transparent; border-top-color: #f4e8cc; border-bottom: 0; }
#mate { position: absolute; left: 50%; top: calc(max(12px, env(safe-area-inset-top)) + 96px); transform: translateX(-50%); padding: 7px 14px; font-size: 13px; font-weight: 700; letter-spacing: .1em; white-space: nowrap; border-color: var(--tc); } #mate i { font-style: normal; color: var(--tc); margin-right: 7px; } #mate small { color: var(--dim); font-size: 12px; letter-spacing: .05em; margin-left: 8px; }
body.racing #toast { margin-top: 54px; }
#race { position: absolute; right: max(12px, env(safe-area-inset-right)); top: calc(max(12px, env(safe-area-inset-top)) + 160px); padding: 6px 13px 7px; text-align: right; border-color: var(--gc, #59d8ff); } #race small { display: block; font-size: 11px; font-weight: 700; letter-spacing: .14em; color: var(--gc, #59d8ff); } #race b { font-size: 19px; font-variant-numeric: tabular-nums; } #race b.up { color: #8dff9a; } #race b.dn { color: #ff9a7a; }
@media (max-width: 760px) { #race { top: calc(max(12px, env(safe-area-inset-top)) + 194px); } }
#bellrun { position: absolute; left: 50%; top: calc(max(12px, env(safe-area-inset-top)) + 138px); transform: translateX(-50%); text-align: center; padding: 7px 18px 9px; min-width: 210px; } #bellrun b { font-family: Rye, serif; font-size: 25px; font-weight: 400; color: var(--gold); display: block; line-height: 1.1; } #bellrun.end b { color: #ff6a4a; } #bellrun .pbar { margin-top: 5px; } #bellrun small { font-size: 12px; letter-spacing: .16em; color: var(--dim); font-weight: 700; }
@media (max-width: 760px) { #mate small { display: none; } #mate { font-size: 11px; padding: 5px 10px; left: auto; right: 12px; transform: none; top: calc(max(12px, env(safe-area-inset-top)) + 162px); } #bellrun { left: auto; right: 12px; transform: none; top: calc(max(12px, env(safe-area-inset-top)) + 194px); padding: 5px 12px; min-width: 160px; } #bellrun b { font-size: 19px; } .bub { max-width: 170px; font-size: 12.5px; } }
#fade::after { content: attr(data-t); position: absolute; left: 0; right: 0; top: 46%; text-align: center; font: 400 clamp(20px, 3vw, 32px) Rye, serif; color: #e8c07a; letter-spacing: .06em; } .nohud :is(#jobs, #buffs, #combo, #way, #mate, #bellrun, #race, .bub) { display: none; } @media (max-height: 800px) and (min-width: 761px) { #title .card .mbtn { padding: 6px 13px; } #title .card .btns, #title .card .btns.two { gap: 5px; } #title .card .btns.three small { display: none; } #title h1 { font-size: 58px !important; } #title .card { padding-top: 14px; padding-bottom: 12px; } } .btns.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; } .btns.three .mbtn { padding-left: 11px; padding-right: 8px; letter-spacing: .08em; } #title .mbtn.cartb { border-color: rgba(255,214,90,.55); background: linear-gradient(90deg, rgba(200,150,30,.3), rgba(200,150,30,.07)); }
#cartui { position: absolute; inset: 0; pointer-events: none; } #cartui .ctop { position: absolute; left: 50%; top: max(14px, env(safe-area-inset-top)); transform: translateX(-50%); display: flex; gap: 18px; align-items: center; padding: 9px 20px; font-weight: 700; letter-spacing: .08em; white-space: nowrap; } #cartui .ctop b { font: 400 25px/1 Rye, serif; color: var(--gold); min-width: 66px; display: inline-block; } #cartui .ctop i { font-style: normal; color: #ff5a4a; letter-spacing: .12em; font-size: 19px; } #cartui .ctop i u { text-decoration: none; opacity: .22; }
#cart-bar { position: absolute; left: 50%; top: calc(max(14px, env(safe-area-inset-top)) + 58px); width: min(420px, 62vw); transform: translateX(-50%); } #cart-big { position: absolute; left: 0; right: 0; top: 24%; text-align: center; font: 400 clamp(34px, 7vw, 74px)/1 Rye, serif; color: #ffe9b8; text-shadow: 0 4px 24px #000, 0 0 60px rgba(255,150,40,.5); transition: opacity .4s; } #cart-big small { display: block; font: 700 clamp(12px, 1.6vw, 17px)/1.5 'Barlow Condensed', sans-serif; letter-spacing: .26em; color: var(--gold); margin-top: 12px; }
#cart-hint { position: absolute; left: 50%; bottom: max(26px, env(safe-area-inset-bottom)); transform: translateX(-50%); padding: 9px 18px; font-size: 14px; letter-spacing: .08em; transition: opacity .6s; text-align: center; width: max-content; max-width: 92vw; } #cart-quit { position: absolute; right: max(14px, env(safe-area-inset-right)); top: max(14px, env(safe-area-inset-top)); pointer-events: auto; } #cart-pause { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 22px 26px; text-align: center; pointer-events: auto; min-width: 260px; } #cart-pause h3 { margin: 0 0 14px; font: 400 27px Rye, serif; }
@media (max-width: 760px) { .btns.three .mbtn small { font-size: 11px; } .btns.three .mbtn { font-size: 13px; padding-left: 9px; } #cartui .ctop { gap: 11px; padding: 7px 13px; left: 12px; transform: none; font-size: 13px; } #cartui .ctop b { font-size: 19px; min-width: 50px; } }
#title .sbox.hoardy { border-color: rgba(255,150,60,.6); background: linear-gradient(160deg, rgba(170,60,20,.42), rgba(60,20,10,.4)); } body.hoard #combo { top: calc(max(10px, env(safe-area-inset-top)) + 146px); } @media (max-width: 760px) and (orientation: portrait) { #bossbar { top: calc(max(10px, env(safe-area-inset-top)) + 246px); width: 88vw; } body.hoard #bossbar { top: calc(max(10px, env(safe-area-inset-top)) + 156px); left: 6vw; transform: none; width: 74vw; } body.hoard #combo { top: calc(max(10px, env(safe-area-inset-top)) + 200px); } } #bossbar.eye .lbl { color: #fff; text-shadow: 0 0 14px #ffb020; } #bossbar.eye .bar { border-color: #ffb020; box-shadow: 0 0 18px rgba(255,176,32,.6); }
#title .sbox.frosty { border-color: rgba(140,210,255,.6); background: linear-gradient(160deg, rgba(60,120,190,.42), rgba(20,40,80,.35)); } #title .sbox.frosty h4, #title .sbox.frosty h4 span { color: #bfe6ff; } #title .sbox.frosty .mini { border-color: rgba(150,215,255,.7); }
#title .mbtn.home { border-color: rgba(255,170,90,.55); background: linear-gradient(90deg, rgba(210,110,40,.3), rgba(210,110,40,.08)); } #title .mbtn.rushb { border-color: rgba(255,90,70,.5); background: linear-gradient(90deg, rgba(190,50,35,.3), rgba(190,50,35,.07)); }
#basecamp { align-items: flex-end; } #basecamp .card { max-height: 52vh; padding-top: 14px; } .cbody { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .cbox { padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(255,220,170,.16); background: rgba(255,255,255,.045); font-size: 15px; font-weight: 600; } .cbox .lbl { margin-bottom: 4px; } .cbox p { margin: 3px 0 0; font-size: 14px; } .cbox.next { border-color: rgba(255,198,90,.45); }
.pips { display: inline-flex; gap: 5px; vertical-align: middle; margin-left: 9px; } .pips u { width: 20px; height: 7px; border-radius: 4px; background: rgba(255,255,255,.14); } .pips u.on { background: var(--gold); box-shadow: 0 0 9px rgba(255,190,70,.6); }
.folk { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 7px; max-height: 17vh; overflow: auto; } .fk { display: grid; grid-template-columns: 50px 1fr; gap: 0 9px; align-items: center; padding: 4px 9px 4px 4px; border-radius: 10px; border: 1px solid rgba(255,220,170,.14); background: rgba(255,255,255,.04); } .fk .ph { width: 50px; height: 50px; } .fk b { font-size: 13px; letter-spacing: .06em; } .fk small { display: block; font: 12px/1.3 Barlow, sans-serif; color: #c4b8a4; } .fk.locked { opacity: .5; }
.cfund { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 10px; font-size: 13px; letter-spacing: .1em; font-weight: 600; color: var(--dim); } .cfund b { color: var(--gold); font-size: 17px; }
@media (max-width: 760px) { .cbody { grid-template-columns: 1fr; } #basecamp .card { max-height: 58vh; } #basecamp h2 { font-size: 25px; } #basecamp .mushead .sub { letter-spacing: .08em; } }
@media (max-height: 520px) { #basecamp .card { width: min(560px, 60vw); max-height: 94vh; margin-left: auto; } .folk { max-height: 34vh; } }
/* title */
#title { gap: 24px; justify-content: space-between !important; padding-right: max(3vw, env(safe-area-inset-right)); } #title .card .btns { gap: 7px; } #title .card .mbtn { padding: 9px 14px; }
.side { pointer-events: auto; width: min(400px, 33vw); max-height: 92vh; overflow: auto; display: grid; gap: 11px; align-content: start; } .side.in { width: auto; max-height: none; margin-top: 14px; overflow: visible; }
.sbox { padding: 13px 15px; border-radius: 15px; background: linear-gradient(170deg, rgba(28,20,12,.8), rgba(6,4,2,.86)); border: 1px solid var(--edge); } .sbox h4 { margin: 0 0 7px; font-size: 11px; letter-spacing: .28em; color: var(--gold); font-weight: 700; display: flex; justify-content: space-between; } .sbox h4 span { color: var(--dim); letter-spacing: .1em; } .sbox p { margin: 4px 0; font-family: Barlow, sans-serif; font-size: 13px; line-height: 1.4; color: #d6cab8; }
.sbox .big2 { font-family: 'Rye', serif; font-size: 21px; color: #fff0d6; } .goal { display: grid; grid-template-columns: 1fr auto; gap: 3px 8px; margin-top: 7px; font-size: 13px; font-weight: 600; letter-spacing: .04em; } .goal small { color: var(--dim); font-size: 12px; } .goal .pbar { grid-column: 1 / 3; } .goal em { grid-column: 1 / 3; font-family: Barlow, sans-serif; font-style: normal; font-size: 12px; color: #bfb29c; font-weight: 400; letter-spacing: 0; }
.jar { display: grid; grid-template-columns: 58px 1fr; gap: 12px; align-items: center; } .jar svg { width: 58px; height: 70px; } .mini { padding: 7px 11px; border-radius: 9px; border: 1px solid rgba(255,198,90,.45); background: rgba(255,198,90,.1); font-size: 13px; letter-spacing: .1em; font-weight: 700; } .mini:hover { background: rgba(255,198,90,.22); } .mini[disabled] { opacity: .4; cursor: default; } .facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .facts div { text-align: center; padding: 6px 2px; border-radius: 9px; background: rgba(255,255,255,.04); } .facts b { display: block; font-size: 17px; font-variant-numeric: tabular-nums; } .facts small { font-size: 10px; letter-spacing: .1em; color: var(--dim); }
/* depths */
.mount { display: grid; gap: 5px; } .band { position: relative; display: grid; grid-template-columns: 190px 1fr 210px; gap: 14px; align-items: center; padding: 9px 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,.08); overflow: hidden; } .band::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--ac); } .band .bn b { display: block; font-size: 11px; letter-spacing: .24em; color: var(--ac); } .band .bn span { display: block; font-size: 17px; font-weight: 800; letter-spacing: .05em; } .band .bn small { font-family: Barlow, sans-serif; font-size: 12px; color: #c4b8a4; }
.nodes { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .nodes::before { content: ''; position: absolute; left: 6%; right: 6%; top: 20px; height: 3px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.25) 0 8px, transparent 8px 14px); } .sec.node { position: relative; padding: 0 2px 4px; background: none; border: 1px solid transparent; text-align: center; border-radius: 10px; } .sec.node i { position: relative; display: grid; place-items: center; width: 40px; height: 40px; margin: 0 auto; border-radius: 50%; border: 2px solid var(--ac); background: #17100a; font-style: normal; font-weight: 800; font-size: 16px; color: #fff; } .sec.node.boss i { border-radius: 11px; transform: rotate(45deg); width: 34px; height: 34px; margin: 3px auto; } .sec.node.boss i u { transform: rotate(-45deg); text-decoration: none; } .sec.node small { margin-top: 3px; font-size: 11px; line-height: 1.2; } .sec.node .stars { font-size: 13px; margin: 1px 0 0; font-weight: 400; display: block; } .sec.node:hover:not([disabled]) i, .sec.node.sel i { background: var(--ac); color: #120b05; box-shadow: 0 0 18px var(--ac); } .sec.node[disabled] i { border-style: dashed; color: var(--dim); }
.band .fnd { display: grid; grid-template-columns: repeat(2, auto); gap: 2px 10px; font-size: 12px; color: var(--dim); letter-spacing: .06em; justify-content: end; } .band .fnd b { color: #fff; } .band .fnd .all b { color: var(--gold); } .band.shut { filter: saturate(.35) brightness(.7); }
@media (max-width: 860px) { .band { grid-template-columns: 1fr; gap: 6px; padding: 9px 12px; } .band .fnd { justify-content: start; grid-template-columns: repeat(3, auto); } .mount .band { margin: 0 !important; } }
/* store, report, results */
.hstabs { display: flex; flex-wrap: wrap; gap: 7px; margin: 8px 0 6px; } .hstabs .mbtn { flex: 1 1 max(118px, 22%); width: auto; padding: 9px 8px; font-size: 13px; text-align: center; white-space: nowrap; } table.hs td.msg { text-align: left; color: var(--dim); font-size: 13px; } #title .sbox.world .hs td.twh { text-align: left; } .hstabs .mbtn.on { border-color: var(--gold); color: var(--gold); background: rgba(255,198,90,.14); } @media (max-width: 640px) { #besttimes tr { display: grid; grid-template-columns: 1fr 1fr; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.06); } #besttimes td { border: 0; padding: 2px 4px; } #besttimes td:first-child { display: none; } #besttimes td:nth-child(2) { grid-column: 1 / -1; color: var(--gold); } #besttimes td:last-child { text-align: left; } } .inisave { display: block; margin: 9px auto 7px; padding: 11px 22px; font-size: 14px; } #ini-world { margin: 12px auto 0; max-width: 460px; } #ini-world h3 { margin: 0 0 4px; } #ini-world p { margin: 4px 0; } #title .sbox.world .hs { font-size: 13px; margin: 0 0 8px; } #title .sbox.world .hs td { padding: 3px 4px; border: 0; } #title .sbox.world .hs td.twh { color: var(--dim); font-size: 10px; letter-spacing: .22em; padding-top: 6px; }
.two2 { display: grid; grid-template-columns: 1.25fr 1fr; gap: 16px; } @media (max-width: 820px) { .two2 { grid-template-columns: 1fr; } }
.goods { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 7px; } .good { display: grid; justify-items: center; text-align: center; gap: 2px; padding: 7px 5px; border-radius: 11px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.04); } .good:hover:not([disabled]), .good.sel { border-color: var(--gold); } .good[disabled] { opacity: .42; cursor: default; } .good .ph { width: 52px; height: 52px; } .good b { font-size: 12px; letter-spacing: .06em; } .good em { font-style: normal; font-size: 12px; color: var(--gold); font-weight: 700; } .good small { font-size: 11px; color: var(--dim); }
.bench { display: grid; grid-template-columns: 124px 1fr; gap: 12px; align-items: center; } .bench .stone { position: relative; width: 124px; height: 124px; border-radius: 14px; border: 1px solid rgba(255,220,170,.2); background: radial-gradient(circle, rgba(255,200,120,.16), rgba(0,0,0,.25)); display: grid; place-items: center; } .bench .stone .ph { width: 108px; height: 108px; } .bench .stone.hit { animation: hit .16s; } @keyframes hit { 50% { transform: scale(.93) rotate(3deg); } } .bench .stone svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.bet { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,.06); font-size: 14px; font-weight: 600; letter-spacing: .03em; } .bet small { display: block; font-family: Barlow, sans-serif; font-weight: 400; color: var(--dim); font-size: 12px; }
.haul { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 7px; } #rp-goods { grid-template-columns: repeat(4, 1fr); } #sup { grid-template-columns: repeat(7, 1fr); } @media (max-width: 760px) { #sup { grid-template-columns: repeat(4, 1fr); } #rp-goods { grid-template-columns: repeat(2, 1fr); } } @media (min-width: 1000px) { #upgrid { grid-template-columns: repeat(5, 1fr); } } .hl2 { width: 96px; text-align: center; padding: 6px 4px; border-radius: 11px; border: 1px solid rgba(232,217,184,.2); background: rgba(232,217,184,.06); font-size: 11.5px; font-weight: 700; letter-spacing: .03em; line-height: 1.15; } .hl2 .ph { margin: 0 auto 2px; width: 60px; height: 60px; } .hl2 .new { color: var(--green); font-size: 10px; letter-spacing: .14em; display: block; }
.bstars { font-size: 46px; letter-spacing: .12em; color: var(--gold); line-height: 1; text-align: center; text-shadow: 0 0 24px rgba(255,190,70,.5); margin: 4px 0 10px; } .bstars i { font-style: normal; color: rgba(255,255,255,.14); text-shadow: none; } .bstars span { display: inline-block; animation: starin .5s cubic-bezier(.2,1.8,.4,1) backwards; } @keyframes starin { from { opacity: 0; transform: scale(2.6) rotate(-40deg); } }
.jrow { display: grid; grid-template-columns: 18px 1fr auto; gap: 8px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.06); font-size: 14px; font-weight: 600; } .jrow.done { color: #d8ffc8; } .jrow span:last-child { color: var(--gold); } .jrow.miss { color: var(--dim); } .jrow .pbar { grid-column: 2 / 4; height: 3px; }
.tgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; } .tgrid div { padding: 6px 4px; text-align: center; border-radius: 9px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.06); } .tgrid b { display: block; font-size: 18px; line-height: 1.1; font-variant-numeric: tabular-nums; } .tgrid small { font-size: 10.5px; letter-spacing: .08em; color: var(--dim); } .tgrid .best b { color: var(--green); }
.route { display: flex; flex-wrap: wrap; gap: 4px; } .route span { min-width: 52px; padding: 4px 6px; border-radius: 7px; font-size: 11px; font-weight: 700; text-align: center; border: 1px solid var(--ac); background: rgba(0,0,0,.25); } .route small { display: block; color: var(--gold); font-size: 11px; letter-spacing: .04em; }
/* journal and medals */
.jent.pic { display: grid; grid-template-columns: 72px 1fr; gap: 0 12px; align-items: center; padding: 7px 12px 7px 7px; } .jent.pic .ph { width: 72px; height: 72px; border-radius: 9px; background: radial-gradient(circle, rgba(255,210,140,.14), rgba(0,0,0,.28)); } .jent.pic.locked { opacity: .72; } .jhead { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; margin: 4px 0 6px; } .jtabs button small { color: var(--dim); letter-spacing: 0; margin-left: 4px; } .jtabs button.full small { color: var(--green); }
.mgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(196px, 1fr)); gap: 8px; } .mdl { display: grid; grid-template-columns: 42px 1fr; gap: 0 10px; align-items: center; padding: 8px 10px; border-radius: 11px; border: 1px solid rgba(255,214,107,.16); background: rgba(255,255,255,.03); color: var(--dim); } .mdl svg { width: 42px; height: 46px; grid-row: 1 / 4; } .mdl b { font-size: 13.5px; letter-spacing: .06em; line-height: 1.1; } .mdl small { font-family: Barlow, sans-serif; font-size: 12px; line-height: 1.25; } .mdl.on { color: #ffe9b0; border-color: rgba(255,214,107,.6); background: rgba(255,214,107,.08); } .mdl .pbar { margin-top: 4px; }
/* gold pan */
#pancv { width: 100%; aspect-ratio: 16 / 10; max-height: 58vh; border-radius: 14px; border: 1px solid var(--edge); display: block; touch-action: none; cursor: grab; background: #0c1a20; } .panrow { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin: 9px 0; font-size: 14px; letter-spacing: .06em; font-weight: 600; }
.maprow { display: grid; grid-template-columns: 1fr 210px; gap: 14px; } .maprow aside { font-size: 13px; } @media (max-width: 760px) { .maprow { grid-template-columns: 1fr; } } .mapbox { display: grid; place-items: center; border-radius: 10px; border: 1px solid var(--edge); background: #050403; min-height: 160px; } #map #mapcv { width: auto; max-width: 100%; max-height: 60vh; border: 0; cursor: crosshair; }
`;

const HTML = {
  hud: `<div id="jobs" class="panel hidden"></div><div id="buffs"></div><div id="combo" style="opacity:0"><b></b><small></small><u></u></div><div id="way" class="hidden"><i>➤</i><span></span></div><div id="toast"></div><div id="mate" class="panel hidden"></div><div id="race" class="panel hidden"><small></small><b></b></div><div id="bellrun" class="panel hidden"><small>GOLD RUN</small><b></b><span class="pbar"><s></s></span></div><div id="aibar" class="panel hidden"><b><i></i>AI PLAYING</b><div class="seg w" data-opt="aiSpeed"><button data-v="1">1×</button><button data-v="2">2×</button><button data-v="4">4×</button></div><button class="mini w" data-act="ai-skip">SKIP LEVEL<kbd>N</kbd></button><button class="mini" data-act="ai-toggle"></button></div>`,
  cartend: `<div class="card"><div class="lbl" id="ce-k"></div><h2 id="ce-t"></h2><div class="stats" id="ce-s"></div><p id="ce-p"></p><div class="btns two" id="ce-b"></div></div>`,
  basecamp: `<div class="card wide musc"><div class="musrow"><button class="mbtn musarrow" data-act="camp-prev" aria-label="previous building">◀</button><div class="mushead"><div class="lbl" id="bc-k">YOUR CAMP</div><h2 id="bc-name"></h2><div class="sub" id="bc-sub"></div></div><button class="mbtn musarrow" data-act="camp-next" aria-label="next building">▶</button></div><div id="bc-body"></div><div class="cfund"><span>CAMP FUND <b id="bc-fund">0</b></span><span class="chips"><button class="mini" data-act="camp-jar" id="bc-jar"></button><button class="mini" data-act="back">BACK TO THE TITLE</button></span></div></div>`,
  ai: `<div class="card wide"><h2>AI PLAYTHROUGH</h2><div class="sub">SIT BACK AND WATCH THE MOUNTAIN GET DUG. TAKE THE PICK OVER WHENEVER YOU LIKE</div>
<div class="airow"><div class="lbl">START AT</div><div class="seg" data-opt="aiFrom">${BIOMES.slice(0, DEPTHS).map((b, i) => `<button data-v="${i}">DEPTH ${i + 1}<small>${b.name}</small></button>`).join('')}<button data-v="deep">ENDLESS<small>THE ENDLESS DEEP</small></button><button data-v="hoard">HEIST<small>THE DRAGON'S HOARD</small></button><button data-v="frost">HOLIDAY<small>THE FROZEN MINE</small></button></div></div>
<div class="airow"><div class="lbl">DIFFICULTY</div><div class="seg" data-opt="aiDiff"><button data-v="easy">EASY</button><button data-v="normal">NORMAL</button><button data-v="hard">HARD</button><button data-v="nightmare">NIGHTMARE</button></div></div>
<div class="airow"><div class="lbl">SPEED</div><div class="seg" data-opt="aiSpeed"><button data-v="1">1×</button><button data-v="2">2×</button><button data-v="4">4×</button></div></div>
<div class="btns two"><button class="mbtn primary" data-act="ai-start">START WATCHING<small>It digs, shops, fights the guardians and carries on</small></button><button class="mbtn" data-act="back">BACK<small>AI runs never touch your scores or collections</small></button></div></div>`,
  report: `<div class="card wide"><div class="lbl" id="rp-k" style="text-align:center"></div><h2 id="rp-t" style="text-align:center"></h2><div class="bstars" id="rp-stars"></div><div class="two2"><div><h3 style="margin-top:0">CONTRACTS</h3><div id="rp-jobs"></div><h3>THE HAUL</h3><div class="haul" id="rp-haul"></div></div><div><h3 style="margin-top:0">THIS LEVEL</h3><div class="tgrid" id="rp-stats"></div><h3>SUPPLY CART <span id="rp-purse" class="dimx" style="letter-spacing:.08em"></span></h3><div class="goods" id="rp-goods"></div></div></div><div class="btns" style="margin-top:14px"><button class="mbtn primary" data-act="rp-next">DEEPER<small id="rp-next-sub"></small></button></div></div>`,
  pan: `<div class="card wide"><h2>PAN FOR GOLD</h2><div class="sub">SWIRL THE PAN TO WASH THE GRAVEL AWAY, THEN PICK OUT THE NUGGETS</div><canvas id="pancv" width="960" height="600"></canvas><div class="panrow"><span id="pan-msg"></span><span id="pan-sum"></span></div><div class="btns two"><button class="mbtn primary" data-act="pan-new">NEW PAN<small id="pan-left"></small></button><button class="mbtn" data-act="back">BACK<small>What you wash out goes in the grubstake jar</small></button></div></div>`,
};

export function inject() {
  const st = document.createElement('style'); st.id = 'hub-css'; st.textContent = CSS; document.head.append(st);
  const ui = $('ui'), add = (html, before) => { const t = document.createElement('template'); t.innerHTML = html; ui.insertBefore(t.content, before); };
  add(HTML.hud, $('popups'));
  add(`<div id="prompt" class="clickable hidden"></div>`, $('tut'));
  $('touch').insertAdjacentHTML('beforeend', '<button class="tbtn hidden" id="tb-use" data-pad="use">USE</button><button class="tbtn" id="tb-hook" data-pad="hook">HOOK</button>');
  for (const k of ['report', 'pan', 'ai', 'basecamp', 'cartend']) add(`<div class="screen hidden" id="${k}">${HTML[k]}</div>`, $('title'));
  $('score').insertAdjacentHTML('afterend', '<div class="spend">TO SPEND <b id="purse-hud">0</b></div>');
  $('descend').firstElementChild.insertAdjacentHTML('beforeend', '<div class="d4"></div>');
  // title: two more things to do, and the noticeboard
  document.querySelector('#title-btns [data-act="endless"]').insertAdjacentHTML('afterend', '<div class="btns two"><button class="mbtn" data-act="daily">DAILY DIG<small id="dd-sub"></small></button><button class="mbtn" data-act="pan">PAN FOR GOLD<small id="pan-sub"></small></button></div>');
  document.querySelector('#title-btns [data-act="endless"] small').textContent = 'Deeper forever, new finds in every stratum';
  // the AI playthrough comes out of the folded extras to stand under START; depths and the Endless Deep share a row
  const act = (a) => document.querySelector(`#title-btns [data-act="${a}"]`), ai = act('playthrough'), dp = act('depths'), en = act('endless'), duo = document.createElement('div');
  ai.classList.add('ai'); ai.innerHTML = 'AI PLAYTHROUGH<small>Watch the AI dig the whole mountain, or take over any time</small>'; act('campaign').after(ai);
  duo.className = 'btns two'; dp.before(duo); duo.append(dp, en); dp.querySelector('small').textContent = 'Any depth you have reached'; en.innerHTML = 'ENDLESS DEEP<small>New finds, forever deeper</small>';
  ai.insertAdjacentHTML('afterend', '<div class="btns three"><button class="mbtn home" data-act="basecamp">BASE CAMP<small id="bc-tsub"></small></button><button class="mbtn cartb" data-act="cart">CART RIDE<small id="cart-sub"></small></button><button class="mbtn rushb" data-act="rush">BOSS RUSH<small id="rush-sub"></small></button></div>');
  $('hud').insertAdjacentHTML('afterend', '<div id="cartui" class="hidden"><div class="ctop panel"><span><b id="cart-d">0</b> <span id="cart-u">M</span></span><span>GOLD <b id="cart-g">0</b></span><i id="cart-h"></i></div><span class="pbar" id="cart-bar"><s></s></span><div id="cart-big"></div><div id="cart-hint" class="panel"></div><button class="mini" id="cart-quit" data-act="cart-pause">❚❚</button><div id="cart-pause" class="panel hidden"><h3>HOLD IT</h3><div class="btns"><button class="mbtn primary" data-act="cart-pause">KEEP GOING</button><button class="mbtn" data-act="cart-out">JUMP OUT</button></div></div></div>');
  document.querySelector('#pause [data-act="map"]').insertAdjacentHTML('afterend', '<button class="mbtn" data-act="ai-toggle" id="pause-ai"></button>');
  const side = document.createElement('div'); side.className = 'side'; side.id = 'board'; $('title').append(side);
  const place = () => { const narrow = innerWidth < 1000 || innerHeight < 480; side.classList.toggle('in', narrow); (narrow ? $('title').querySelector('.card') : $('title')).append(side); };
  addEventListener('resize', place); place();
  // store: supplies, the geode bench and the foreman's bets
  $('upgrid').insertAdjacentHTML('beforebegin', '<h3 style="margin-top:0">GEAR · KEPT FOR THE WHOLE EXPEDITION</h3>');
  $('upgrid').insertAdjacentHTML('afterend', '<h3>SUPPLIES</h3><div class="goods" id="sup"></div><div class="two2"><div><h3>THE GEODE BENCH</h3><div class="bench"><button class="stone" id="stone" data-act="crack" aria-label="strike the geode"></button><div id="bench-t"></div></div></div><div><h3>THE FOREMAN\'S BETS</h3><div id="bets"></div></div></div>');
  $('shop').querySelector('.card').classList.replace('wide', 'xwide');
  $('res-stats').insertAdjacentHTML('afterend', '<div id="res-more"></div>');
  $('results').querySelector('.card').classList.add('wide');
  $('jgrid').insertAdjacentHTML('beforebegin', '<div id="jextra"></div>');
  $('journal').querySelector('.card').classList.replace('wide', 'xwide');
  $('jtabs').insertAdjacentHTML('beforeend', '<button data-jt="critter">CRITTERS</button><button data-jt="mineral">MINERALS</button><button data-jt="fish">FISH</button><button data-jt="folk">MINERS</button><button data-jt="life">RECORDS</button>');
  $('depths').querySelector('.card').classList.replace('wide', 'xwide'); $('secgrid').className = 'mount';
  $('depths').querySelector('.sub').textContent = 'A CUT THROUGH THE MOUNTAIN · START AT ANY LEVEL YOU HAVE REACHED, WITH THE GEAR A DIGGER WOULD HAVE BY THEN';
  $('medals').querySelector('.card').classList.replace('wide', 'xwide'); $('medlist').className = 'mgrid';
  // the boards: one tab for every way to play, and letters that can be saved with a finger
  const tabs = $('scores').querySelector('.btns.two'); tabs.className = 'hstabs'; tabs.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button class="mbtn tab" data-tab="${k}">${v.name}</button>`).join('');
  $('ini-wrap').querySelector('h3').textContent = 'YOUR INITIALS FOR THE BOARD'; $('ini-wrap').querySelector('p').textContent = 'Type them, or use the arrows. Leaving this screen saves them too.';
  $('ini-wrap').querySelector('p').insertAdjacentHTML('beforebegin', '<button class="mini inisave" data-act="ini-save">SAVE MY SCORE</button>'); $('ini-saved').insertAdjacentHTML('afterend', '<div id="ini-world" class="hidden"></div>');
  $('besttimes').insertAdjacentHTML('afterend', '<div class="cols"><div><h3>YOUR LAST EXPEDITIONS</h3><table class="hs" id="hs-runs"></table></div><div><h3>DAILY DIGS</h3><table class="hs" id="hs-daily"></table></div></div>');
  $('pause-sub').insertAdjacentHTML('afterend', '<div id="pause-more" style="margin:0 0 12px"></div>');
  // map: beside a list of what is left
  const cv = $('mapcv'), row = document.createElement('div'); row.className = 'maprow'; cv.before(row); const box = document.createElement('div'); box.className = 'mapbox'; box.append(cv); const as = document.createElement('aside'); as.id = 'map-side'; row.append(box, as); $('map').querySelector('.card').classList.replace('wide', 'xwide'); $('map').querySelector('.legend').id = 'map-legend';
  // how to play
  const kit = [...$('help').querySelectorAll('h3')].find((h) => h.textContent === 'YOUR LAMP');
  if (kit) kit.insertAdjacentHTML('beforebegin', `<h3>THINGS TO DO</h3><p><b>SMASH</b> crates, barrels and urns with the pick for supplies. <b>LIGHT</b> old lanterns by walking past them: they top up your lamp and keep shades off. <b>CATCH</b> critters by touching them. <b>CRACK</b> geodes for mineral specimens. <b>ROB</b> the pack rat before it gets away.</p>
<p>Press <b>USE</b> (E, LT or the USE button) at ore chutes, mine carts, fishing rods, shrines, the mole trader's stall and lit campfires. Strike the <b>singing crystals</b> in the order they play. Red powder barrels explode: light them and run.</p>
<h3>CONTRACTS AND STREAKS</h3><p>Every level has three contracts, listed on the left. Each one pays gold and earns a star. Pick up gold quickly, one piece after another, to build a <b>streak</b> worth up to double. Gold to spend buys gear in the store; your score is counted separately.</p>
<h3>POWER-UPS</h3><p>${Object.values(BUFFS).map((b) => `<b style="color:${b.col}">${b.icon} ${b.name}</b> ${b.desc.toLowerCase()}`).join(' · ')}.</p>
<h3>LOST MINERS</h3><p>Look for a lantern waving in the dark. Press <b>USE</b> and the miner follows you anywhere you can go; nothing can hurt them. While they are with you their trade helps you. Bring them to the lift for a big reward, and they move into your camp.</p>
<h3>MOON DUST</h3><p>Some levels are thick with it. You weigh next to nothing there: jumps go twice as high and falls hardly hurt.</p>
<h3>THE CUP GAME</h3><p>Slippery Pete the pack rat hides a nugget under one of three cups and shuffles. It is free: stand at the cup you believe in and press USE. Three rounds, each faster and worth more; one wrong cup ends it.</p>
<h3>ZIP LINES AND THE GRAPPLING HOOK</h3><p>USE at the top post of a zip line rides it down, gathering the gold hung along it; JUMP lets go. The hook: It flies up and ahead and bites on the first rock it meets, then hauls you there. Hold UP to fire straight up, DOWN to fire level. JUMP lets go with a hop, and a drop off the hook is five metres kinder than any other. It knocks bats down and brings loose gold back with it.</p>
<h3>THE DRAGON'S HOARD</h3><p>One cave, one life, all the gold you can carry. Hold DOWN to go on tiptoe. Running, jumping, the pick and the hook make noise, and she sleeps more lightly the more you take. When she snorts, stop: while her eye is open nothing may move. If she wakes, her fire runs along the floor, but not through rock and not up to a ledge. If she gets you, you drop half. A <b>scorched map</b> from the General Store takes an expedition there and back.</p>
<h3>THE FROZEN MINE</h3><p>Three winter levels and the Snow King, with their own records. When his leap misses, his head comes off: hit it. Ice makes you fast and slow to stop. Snowballs shove you and cost lamp oil, never a heart: two swings of the pick settle a snowman. Eight gifts hide in each level; with five of them the great tree lights, fills your hearts and lamp and pays well.</p>
<h3>THE GOLDEN IDOL</h3><p>Take it from its pedestal and a boulder comes down behind you. Run, climb a ladder, or jump over it when it is close. It turns at walls and cracks at the third. Get away without a scratch and there is more gold in it.</p>
<h3>YOUR DOG</h3><p>The mine dog goes where you go, and rides on your back up ladders and through water. It fetches gold lying near, digs where something is buried, and growls at chests that bite and spiders overhead. Stand still beside it and press <b>USE</b> once a level: it does you both good. Other dogs wait in the <b>LOCKER</b>.</p>
<h3>THE STEAM DRILL</h3><p>Some levels have one parked. Press <b>USE</b> to drive it: it bores straight through rock and through anything alive in front of it, and nothing can hurt you at the levers. Turn with <b>LEFT</b> and <b>RIGHT</b>, hold <b>UP</b> or <b>DOWN</b> to tunnel at a slant, <b>JUMP</b> to get off. The steam lasts thirteen seconds.</p>
<h3>LOOK TWICE</h3><p>Some chests bite. Watch a chest for a moment: if the lid lifts and something looks out, have the pick ready. Cave spiders wait on the ceiling and drop on a thread. Dust falls just before they do.</p>
<h3>THE FOREMAN'S BELL</h3><p>Ring it and a trail of gold appears along the tunnels. Grab every piece before the time runs out. You get three tries.</p>
<h3>YOUR BASE CAMP</h3><p>A quarter of the gold you gather is sent up to camp, and every miner you brought home earns wages for it. Put up six buildings, three stages each. Every stage helps on every expedition. The Daily Dig and the Boss Rush are played without that help.</p>
<h3>THE RUNAWAY CART</h3><p>Beat a guardian and you ride down to the next depth. Change track with <b>LEFT</b> and <b>RIGHT</b>, <b>JUMP</b> over rocks and missing rails, and press <b>DOWN</b> to duck under beams. Smash the crates. On a phone, swipe, and tap to jump. Three bumps and the ride is over, but you keep the gold. CART RIDE on the title has no end: see how far you get.</p>
<h3>BOSS RUSH</h3><p>All five guardians, one after another, with set gear and a clock. Beat Rockjaw once to open it.</p>
<h3>THE DAILY DIG</h3><p>One level a day with one good twist and one bad, the same for everyone. Dig on consecutive days to build a streak. The foreman\'s ghost digs beside you until you have a score of your own; after that you race your own best run of the day.</p>`);
  for (const p of $('help').querySelectorAll('p')) { if (p.textContent.startsWith('MOVE A D')) p.textContent = p.textContent.replace('FLARE F (or V)', 'FLARE F (or V) · USE E (or ENTER) · GRAPPLING HOOK Q (or G)'); if (p.textContent.startsWith('Left stick moves')) p.textContent = p.textContent.replace('Y or LB flare', 'Y flare · LB grappling hook · LT use'); if (p.textContent.startsWith('Drag on the left')) p.textContent += ' A green USE button appears when there is something to use.'; }
  $('help').querySelector('.card').classList.add('wide');
}

// ------------------------------------------------------------------ the Daily Dig of a date
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dailyOf(key) {
  let h = 2166136261; for (const c of 'dig' + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const depth = Math.floor(r() * DEPTHS), level = Math.floor(r() * LEVELS), good = MOD_GOOD[Math.floor(r() * MOD_GOOD.length)], bad = MOD_BAD[Math.floor(r() * MOD_BAD.length)];
  return { key, depth, level, mods: [good, bad], seed: Math.floor(r() * 4294967295) };
}

export class Hub {
  constructor(X) { this.X = X; this.pq = []; this.jobKey = ''; this.panG = null; this.pbusy = false; }
  // ------------------------------------------------------------------ portraits, drawn one at a time after the screen shows
  pic(kind, id, locked = false, cls = 'ph') { const c = this.X.R.portraits.cache.get(`${kind}:${id}:${locked ? 1 : 0}`); return `<img class="${cls}" alt="" ${c ? `src="${c}"` : `data-ph="${kind}:${id}:${locked ? 1 : 0}"`}>`; }
  fill() {
    if (this.pbusy) return; this.pbusy = true;
    const go = () => { const im = document.querySelector('.screen:not(.hidden) img[data-ph], #toast img[data-ph]'); if (!im) { this.pbusy = false; return; } const [k, i, l] = im.dataset.ph.split(':'); im.removeAttribute('data-ph'); im.src = this.X.R.portraits.get(k, isNaN(+i) ? i : +i, l === '1'); setTimeout(go, 4); };
    setTimeout(go, 0);
  }
  warm(W) { for (const q of W.things || []) if (q.k === 'critter') this.X.R.portraits.get('critter', q.sp); else if (q.k === 'geode') this.X.R.portraits.get('mineral', q.sp); else if (q.k === 'miner') this.X.R.portraits.get('miner', q.who); }

  // ------------------------------------------------------------------ title noticeboard
  title() {
    const { journal: J, store, X } = { ...this.X, X: this.X }, D = dailyOf(dayKey()), all = store.get('daily', {}), rec = all.days && all.days[D.key];
    $('dd-sub').textContent = rec ? `Today's best ${fmt(rec.s)}` : 'New today'; $('pan-sub').textContent = `${X.pansLeft()} pans left today`;
    { const c = X.camp(), n = X.campBuilt(), rb = store.get('rush', null), open = X.rushOpen(); $('bc-tsub').textContent = n || J.folk.length ? `${n} / 18 built · ${J.folk.length} miner${J.folk.length === 1 ? '' : 's'} home` : `${fmt(c.fund)} gold to build with`; const b = document.querySelector('#title-btns [data-act="rush"]'); b.toggleAttribute('disabled', !open); $('rush-sub').textContent = !open ? 'Beat Rockjaw first' : rb ? `Best ${fmtT(rb.t)}` : 'All five guardians'; const cb = store.get('cart', null); $('cart-sub').textContent = cb ? `Best ${fmt(cb.best)} m` : 'How far can you go?'; }
    const goals = REWARDS.filter((r) => !X.unlocks().includes(r.key)).map((r) => { const [h, n] = r.need(J); return { r, h: Math.min(h, n), n, f: h / n }; }).sort((a, b) => b.f - a.f || a.n - b.n).slice(0, 3);
    const L = J.life || {}, disc = X.discoveries(), next = RANKS.find(([n]) => n > disc), take = X.takings(), jar = X.jar(), full = Math.min(1, jar / 3000);
    $('board').innerHTML = `
      <div class="sbox frosty"><h4>THE FROZEN MINE<span>HOLIDAY SPECIAL</span></h4><p>Three levels of ice, 24 wrapped gifts, three great trees to light, and the Snow King on his throne at the bottom.</p><button class="mini" data-act="frost">${(() => { const f = store.get('frost', null); return f && f.s ? `DIG AGAIN · BEST ${fmt(f.s)} · ${f.g}/24 GIFTS` : 'INTO THE SNOW'; })()}</button></div>
      <div class="sbox hoardy"><h4>THE DRAGON'S HOARD<span>HEIST</span></h4><p>She sleeps on a hill of gold. Go on tiptoe, freeze when her eye opens, fill your pockets, and get back to the lift.</p><button class="mini" data-act="hoard">${(() => { const f = store.get('hoard', null); return f && f.s ? `GO BACK · BEST HAUL ${fmt(f.s)}` : 'CREEP IN'; })()}</button></div>
      <div class="sbox world"><h4>BEST IN THE WORLD<span>NORMAL</span></h4><table class="hs" id="tw-rows"><tr><td colspan="4" class="msg">Asking the world…</td></tr></table><button class="mini" data-act="scores">ALL THE BOARDS</button></div>
      <div class="sbox"><h4>THE DAILY DIG<span>${all.streak > 1 ? all.streak + ' DAYS RUNNING' : new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' }).toUpperCase()}</span></h4><div class="big2">${BIOMES[D.depth].levels[D.level]}</div><p>Depth ${D.depth + 1}, level ${D.level + 1}. Dig it as often as you like: your best score is the one that counts. ${rec ? 'Your best run digs beside you as a ghost.' : 'The foreman\'s ghost will race you.'}</p><div class="chips" style="margin:7px 0 9px">${D.mods.map((m) => `<span class="chip ${MODS[m].good ? 'good' : 'bad'}"><b>${MODS[m].name}</b> ${MODS[m].text.toLowerCase()}</span>`).join('')}</div><button class="mini" data-act="daily">${rec ? `DIG AGAIN · BEST ${fmt(rec.s)}` : 'DIG TODAY\'S LEVEL'}</button></div>
      <div class="sbox"><h4>GRUBSTAKE JAR<span>${fmt(jar)} GOLD</span></h4><div class="jar"><svg viewBox="0 0 58 70"><defs><clipPath id="jc"><path d="M12 14h34v6c6 3 8 8 8 14v26c0 5-3 8-8 8H12c-5 0-8-3-8-8V34c0-6 2-11 8-14z"/></clipPath></defs><g clip-path="url(#jc)"><rect width="58" height="70" fill="rgba(160,210,230,.13)"/>${Array.from({ length: Math.round(full * 46) }, (_, i) => `<ellipse cx="${9 + (i * 17) % 41}" cy="${65 - Math.floor(i / 6) * 6 - (i % 2) * 2}" rx="5.4" ry="3.2" fill="${i % 3 ? '#ffc24a' : '#e09a24'}" stroke="#7a4a0c" stroke-width=".7"/>`).join('')}</g><path d="M12 14h34v6c6 3 8 8 8 14v26c0 5-3 8-8 8H12c-5 0-8-3-8-8V34c0-6 2-11 8-14z" fill="none" stroke="rgba(210,235,245,.55)" stroke-width="1.6"/><rect x="10" y="6" width="38" height="9" rx="2.5" fill="#8a6238"/></svg><div><p style="margin-top:0">Pays for gear on your next expedition. Pan for gold, or let visitors to your museum fill it.</p><div class="chips"><button class="mini" data-act="pan" ${X.pansLeft() ? '' : 'disabled'}>PAN FOR GOLD</button><button class="mini" data-act="takings" ${take ? '' : 'disabled'}>${take ? `MUSEUM TAKINGS +${fmt(take)}` : 'TAKINGS COLLECTED'}</button></div></div></div></div>
      <div class="sbox"><h4>NEARLY YOURS<span>${X.unlocks().length} / ${REWARDS.length}</span></h4>${next ? `<div class="goal"><span>RANK · ${next[1]}</span><small>${disc} / ${next[0]}</small><span class="pbar"><s style="width:${disc / next[0] * 100}%"></s></span></div>` : ''}${goals.map((g) => `<div class="goal"><span>${{ lamp: 'LAMP', pick: 'PICK', perk: 'PERK' }[g.r.kind]} · ${g.r.name}</span><small>${g.h} / ${g.n}</small><span class="pbar"><s style="width:${g.f * 100}%"></s></span><em>${g.r.how}</em></div>`).join('')}</div>
      <div class="sbox"><h4>SINCE YOU STARTED</h4><div class="facts">${[['STARS', J.stars], ['CONTRACTS', J.jobs], ['CRITTERS', L.critter], ['LANTERNS', J.lamps], ['SMASHED', L.smash], ['GEODES', L.geode], ['LEVELS', L.levels], ['EXPEDITIONS', L.runs]].map(([a, b]) => `<div><b>${fmt(b)}</b><small>${a}</small></div>`).join('')}</div></div>`;
  }

  // ------------------------------------------------------------------ depth select: a cut through the mountain
  depths() {
    const X = this.X, J = X.journal, g = $('secgrid'); g.innerHTML = '';
    BIOMES.forEach((b, d) => {
      const open = X.openTo(d), el = document.createElement('div'); el.className = 'band' + (open < 0 ? ' shut' : ''); el.style.cssText = `--ac:${ACC[d]};background:linear-gradient(100deg,${BAND[d]});margin:0 ${(4 - d) * 2.2}%`;
      const rng = (list, a, n) => list.filter((i) => i >= a && i < a + n).length, F = [['RELICS', rng(J.relic, d * 3, 3), 3], ['FOSSILS', rng(J.fossil, d * 2, 2), 2], ['WONDERS', rng(J.wonder, d * 2, 2), 2], ['NOTES', rng(J.note, d * 2, 2), 2], ['CRITTERS', rng(J.critter, d * 3, 3), 3], ['MINERALS', rng(J.mineral, d * 3, 3), 3]];
      el.innerHTML = `<div class="bn"><b>DEPTH ${d + 1}</b><span>${b.name}</span><small>${open < 0 ? 'Not reached yet' : b.sub.charAt(0) + b.sub.slice(1).toLowerCase()}</small></div><div class="nodes"></div><div class="fnd">${F.map(([n, h, t]) => `<span class="${h >= t ? 'all' : ''}">${n} <b>${h}/${t}</b></span>`).join('')}</div>`;
      for (let l = 0; l <= LEVELS; l++) {
        const boss = l === LEVELS, n = document.createElement('button'), best = X.bests()[`${X.settings.diff}:${d}.${l}`], st = (J.starsBy || {})[`${d}.${l}`] || 0, of = boss ? 2 : 3;
        n.className = 'sec node' + (boss ? ' boss' : ''); if (l > open) n.setAttribute('disabled', '');
        n.innerHTML = `<i>${boss ? '<u>☠</u>' : l + 1}</i><div class="stars">${'★'.repeat(st)}<i style="all:unset;color:rgba(255,255,255,.2)">${'★'.repeat(Math.max(0, of - st))}</i></div><small>${boss ? cap(b.bossName) : cap(b.levels[l])}${best ? `<br>${fmtT(best.t)}` : ''}</small>`;
        n.onclick = () => { if (l <= open) X.startAt(d, l); };
        el.querySelector('.nodes').append(n);
      }
      g.append(el);
    });
  }

  // ------------------------------------------------------------------ in the level
  startLevel(W) {
    document.querySelectorAll('.bub').forEach((b) => b.remove()); this.bubs = []; this.mateKey = null; $('bellrun').classList.add('hidden'); $('mate').classList.add('hidden'); $('race').classList.add('hidden');
    this.jobKey = ''; this.prompted = ''; $('toast').innerHTML = ''; $('combo').style.opacity = 0; $('way').classList.add('hidden');
    const E = W.levelEvent && EVENTS[W.levelEvent], mods = (W.mods || []).map((m) => MODS[m]);
    document.querySelector('#descend .d4').innerHTML = (E ? `<div class="ev">${E.name}</div><div class="evt">${E.text}</div>` : '') + mods.map((m) => `<div class="evt"><b style="color:${m.good ? '#9dff8a' : '#ff9a86'}">${m.name}</b> · ${m.text}</div>`).join('') + (W.jobs || []).map((j) => `<div class="jl"><b>◇</b> ${jobText(j)}</div>`).join('');
    $('jobs').classList.toggle('hidden', !(W.jobs && W.jobs.length));
  }
  jobRow(j, cls) { const end = JOBS[j.k].end, one = j.n <= 1 || end; return `<div class="${cls}${j.done ? ' done' : j.lost ? ' lost miss' : ''}"><em>${j.done ? '✔' : j.lost ? '✕' : '◇'}</em>${jobText(j)}<span>${one ? '' : `${fmt(Math.min(j.have, j.n))}/${fmt(j.n)}`}</span>${one || j.done ? '' : `<span class="pbar"><s style="width:${Math.min(100, j.have / j.n * 100)}%"></s></span>`}</div>`; }
  // the contracts sit just under the gold and hearts, however tall that panel is on this screen
  place() { const h = document.querySelector('#hud .hl'), j = $('jobs'); if (h && h.offsetHeight) j.style.top = Math.round(h.getBoundingClientRect().bottom - $('ui').getBoundingClientRect().top + 7) + 'px'; }
  hud(W) {
    const X = this.X, P = W.players[0], R = X.R;
    $('purse-hud').textContent = fmt(W.purse);
    const key = (W.jobs || []).map((j) => j.have + (j.done ? 'd' : j.lost ? 'l' : '')).join();
    if ((this.placeN = (this.placeN || 0) + 1) % 30 === 1) this.place();
    if (key !== this.jobKey) { this.jobKey = key; const n = W.jobs.filter((j) => j.done).length; $('jobs').innerHTML = `<div class="lbl">CONTRACTS<b>${'★'.repeat(n)}</b></div>` + W.jobs.map((j) => this.jobRow(j, 'jb')).join(''); }
    // power-ups sit under the contracts
    const bk = Object.keys(P.buffs || {}), bx = $('buffs'), bkey = bk.join();
    if (this.bkey !== bkey) { this.bkey = bkey; bx.innerHTML = bk.map((k) => `<div class="bf" data-b="${k}" style="--bc:${BUFFS[k].col}"><i>${BUFFS[k].icon}</i>${BUFFS[k].name}<b></b><u></u></div>`).join(''); this.bmax = Object.fromEntries(bk.map((k) => [k, Math.max(P.buffs[k], (this.bmax || {})[k] || 0)])); }
    if (bk.length) { const j = $('jobs'); bx.style.top = (j.classList.contains('hidden') ? j.offsetTop || 130 : j.offsetTop + j.offsetHeight + 7) + 'px'; for (const el of bx.children) { const v = P.buffs[el.dataset.b]; if (v === undefined) continue; el.children[1].textContent = Math.ceil(v); el.children[2].style.width = Math.min(100, v / Math.max(this.bmax[el.dataset.b], 1) * 100) + '%'; el.classList.toggle('end', v < 5); } }
    // the gold streak
    const c = $('combo'), on = W.combo >= 3; c.style.opacity = on ? 1 : 0;
    if (on) { c.children[0].textContent = `×${comboMul(W.combo).toFixed(2)}`; c.children[1].textContent = `STREAK ${W.combo}`; c.children[2].style.transform = `scaleX(${Math.max(0, W.comboT / COMBO_T / ((P.perks || []).includes('longstreak') ? 2 : 1))})`; }
    // what USE would do
    const q = (!X.G.run?.auto || X.G.run.hands) && W.prompt, pr = $('prompt'), tu = $('tb-use');
    pr.classList.toggle('hidden', !q); tu.classList.toggle('hidden', !q);
    if (q) {
      const k = X.I.lastKind === 'pad' ? 'LT' : X.I.lastKind === 'touch' ? 'USE' : 'E', id = q.text + q.cost + k + (W.purse >= (q.cost || 0));
      if (id !== this.prompted) { this.prompted = id; pr.innerHTML = `<kbd>${k}</kbd>${q.text}${q.cost ? `<em>${fmt(q.cost)} GOLD</em>` : ''}`; pr.classList.toggle('poor', !!q.cost && W.purse < q.cost); pr.classList.toggle('hot', !!q.hot); tu.classList.toggle('hot', !!q.hot); }
      const [x, y] = R.toScreen(q.x, q.y + (q.k === 'ware' ? 2.95 : q.k === 'shrine' ? 3.1 : q.k === 'cups' ? 3.9 : q.k === 'cup' ? (innerHeight < 520 ? 0.95 : 1.85) : 2.45)), w = pr.offsetWidth / 2 + 8; pr.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; pr.style.top = Math.max(60, y) + 'px';
    }
    // what the miners say, who is with you, and the clock of a gold run
    for (const b of this.bubs || []) { const [x, y] = R.toScreen(...b.at()), w = b.el.offsetWidth / 2 + 8; b.el.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w * 2 + 8, x - w + 8))}px, ${Math.max(8, y - b.el.offsetHeight - 10)}px)`; }
    const mt = W.mate ? (W.things || []).find((t) => t.k === 'miner' && t.st !== 'wait') : null, mk = mt ? mt.who + mt.st : ''; if (mk !== this.mateKey) { this.mateKey = mk; const m = $('mate'); m.classList.toggle('hidden', !mt || !!W.boss); if (mt) { const F = FOLK[mt.who], T2 = TRADES[F[1]]; m.style.setProperty('--tc', T2.col); m.innerHTML = `<i>${T2.icon}</i>${F[0]}<small>${T2.desc}</small>`; } }
    const gh = this.X.ghost && this.X.ghost(), ge = $('race'); ge.classList.toggle('hidden', !gh); document.body.classList.toggle('racing', !!gh); if (gh) { const d = W.score - gh.score, tx = (d >= 0 ? '+' : '−') + Math.abs(d).toLocaleString(); if (this.raceKey !== tx + gh.who + gh.done) { this.raceKey = tx + gh.who + gh.done; ge.style.setProperty('--gc', gh.who === 'me' ? '#59d8ff' : '#ffb347'); ge.children[0].textContent = (gh.who === 'me' ? 'YOUR BEST' : 'FOREMAN') + (gh.done ? ' · DONE' : ''); ge.children[1].textContent = tx; ge.children[1].className = d >= 0 ? 'up' : 'dn'; } }
    const br = (W.things || []).find((t) => t.k === 'bell' && t.st === 'run'), be = $('bellrun'); be.classList.toggle('hidden', !br); if (br) { be.classList.toggle('end', br.t < 4); be.children[1].textContent = `${br.t.toFixed(1)} · ${br.n}/${br.run.length}`; be.children[2].firstChild.style.width = Math.max(0, br.t / br.lim * 100) + '%'; }
    // the waypoint you set on the map
    const way = X.G.way, we = $('way'); we.classList.toggle('hidden', !way);
    if (way) {
      const dx = way.x - P.x, dy = way.y - P.y - 1, d = Math.hypot(dx, dy);
      if (d < 2) { X.G.way = null; we.classList.add('hidden'); } else { const a = Math.atan2(-dy, dx), r = Math.min(innerWidth, innerHeight) * 0.3, [px, py] = R.toScreen(P.x, P.y + 1); we.style.transform = `translate(${px + Math.cos(a) * r - 20}px, ${py + Math.sin(a) * r - 18}px)`; we.children[0].style.transform = `rotate(${a}rad)`; we.children[1].textContent = Math.round(d) + ' M'; }
    }
  }
  // a speech bubble over somebody's head
  bubble(who, text, at, dur = 4200) {
    for (const b of this.bubs || []) b.el.remove(); const el = document.createElement('div'); el.className = 'bub'; el.innerHTML = `<b>${who}</b>${text}`; el.style.transform = 'translate(-999px,0)'; $('popups').append(el); const b = { el, at }; this.bubs = [b];
    setTimeout(() => { el.style.opacity = 0; setTimeout(() => { el.remove(); this.bubs = (this.bubs || []).filter((q) => q !== b); }, 320); }, dur);
  }
  toast(kind, id, name, text, tag, dur = 4200) {
    const t = document.createElement('div'); t.className = 'tst'; t.innerHTML = `${this.pic(kind, id)}<div><div class="k">${tag}</div><div class="n">${name}</div><div class="t">${text}</div></div>`;
    const box = $('toast'); while (box.children.length > 2) box.firstChild.remove(); box.append(t); this.fill();
    setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 420); }, dur);
  }

  // ------------------------------------------------------------------ between levels
  haul(W, news) {
    const h = []; const name = { critter: (i) => CRITTERS[i][0], mineral: (i) => MINERALS[i][0], fish: (i) => FISH[i][0], miner: (i) => FOLK[i][0] };
    const seen = new Map(); for (const f of W.found) { const k = f.kind + ':' + (f.id ?? ''); seen.set(k, { ...f, c: (seen.get(k)?.c || 0) + 1 }); }
    for (const [k, f] of seen) {
      if (f.kind === 'secret') continue;
      if (['relic', 'fossil', 'wonder'].includes(f.kind)) f.name = (this.X.findName(f.kind, f.id) || [])[0];
      const isNew = news.has(k), tag = isNew ? '<span class="new">NEW</span>' : '', x = f.c > 1 ? ` ×${f.c}` : '';
      if (name[f.kind]) h.push(`<div class="hl2">${this.pic(f.kind, f.id)}${name[f.kind](f.id)}${x}${tag}</div>`);
      else if (f.kind === 'relic') h.push(`<div class="hl2">${this.pic('relic', f.id)}${f.name || (RELICS[f.id] || ['RELIC'])[0]}${tag}</div>`);
      else if (f.kind !== 'creature' && f.kind !== 'map') h.push(`<div class="hl2"><div style="font-size:34px;line-height:62px;color:var(--gold)">${{ fossil: '❂', wonder: '✧', note: '✎', cache: '✕' }[f.kind] || '◆'}</div>${f.name || f.kind.toUpperCase()}${tag}</div>`);
    }
    return h.join('') || '<p style="margin:0">Nothing for the journal this time. Look for sealed vaults, geodes and small things that run away.</p>';
  }
  tally(W) { const t = W.tally || {}; return [['CRITTERS', t.critter], ['LANTERNS', t.lamps], ['SMASHED', t.smash], ['GEODES', t.geode], ['MINERS LED HOME', t.rescue], ['GOLD RUNS', t.bell], ['GILDED', t.gilt], ['CHESTS WITH TEETH', t.mimic], ['ROCK BORED', t.bore], ['DUG UP BY THE DOG', t.dog], ['GIFTS', t.gift], ['HOOK HAULS', t.hook], ['ZIP LINES', t.zip], ['RIGHT CUPS', t.cups], ['SNOWMEN', t.snowman], ['IDOLS TAKEN', t.idol], ['VEINS DUG', t.veins], ['CREATURES', W.stats.kills], ['SECRETS', W.stats.secrets], ['FISH', t.fish]].filter(([, v]) => v); }
  report(o) {
    const { W, stars, best, news, next } = o, boss = W.isBoss, n = W.jobs.length || 3;
    $('rp-k').textContent = o.label; $('rp-t').textContent = o.name;
    $('rp-stars').innerHTML = Array.from({ length: n }, (_, i) => i < stars ? `<span style="animation-delay:${0.25 + i * 0.28}s">★</span>` : '<i>★</i>').join('');
    $('rp-jobs').innerHTML = W.jobs.map((j) => `<div class="jrow${j.done ? ' done' : ' miss'}"><span>${j.done ? '★' : '✕'}</span><span>${jobText(j)}</span><span>${j.done ? '+' + fmt(j.g) : ''}</span></div>`).join('') + (o.bet ? `<div class="jrow ${o.bet.won ? 'done' : 'miss'}"><span>${o.bet.won ? '✔' : '✕'}</span><span>The foreman's bet: ${o.bet.text.toLowerCase()}</span><span>${o.bet.won ? '+' + fmt(o.bet.pay) : 'lost'}</span></div>` : '') + (o.sent ? `<div class="jrow done"><span>⌂</span><span>Sent home to your camp</span><span>+${fmt(o.sent)}</span></div>` : '') + (W.sweep ? '<div class="jrow done"><span>★</span><span>CLEAN SWEEP, all contracts done</span><span>+800</span></div>' : '');
    $('rp-haul').innerHTML = this.haul(W, news) + (o.medals || []).map((k) => { const m = MEDALS.find((x) => x[0] === k); return m ? `<span class="medal on">★ ${m[1]}</span>` : ''; }).join('');
    const pct = W.openCells ? Math.round(W.stats.seen / W.openCells * 100) : 0;
    $('rp-stats').innerHTML = [[fmtT(W.t), best && best.t && W.t <= best.t ? 'BEST TIME' : 'TIME', best && W.t <= best.t], [fmt(W.stats.gold), 'GOLD'], [pct + '%', 'EXPLORED'], ['×' + comboMul(W.comboBest).toFixed(2), 'TOP STREAK'], ...this.tally(W).map(([a, b]) => [b, a])].map(([a, b, c]) => `<div class="${c ? 'best' : ''}"><b>${a}</b><small>${b}</small></div>`).join('');
    $('rp-next-sub').textContent = next; this.goods('rp-goods', ['dyn', 'flare', 'heart', 'oil']); this.fill();
  }
  goods(id, keys) {
    const X = this.X, run = X.G.run, c = run.carry, el = $(id); el.innerHTML = '';
    for (const k of keys) {
      const g = X.supply(k), b = document.createElement('button'); b.className = 'good'; if (g.full || run.purse < g.cost) b.disabled = true;
      b.innerHTML = `${g.pic ? this.pic(...g.pic) : `<div style="font-size:32px;line-height:52px;color:#ff6a5a">${g.icon}</div>`}<b>${g.name}</b><small>${g.have}</small><em>${g.full ? 'FULL' : fmt(g.cost)}</em>`;
      b.onclick = () => X.buySupply(k); el.append(b);
    }
    if (id === 'rp-goods') $('rp-purse').textContent = fmt(run.purse) + ' GOLD';
    this.fill();
  }

  // ------------------------------------------------------------------ the store's extras
  shop() {
    const X = this.X, run = X.G.run; this.goods('sup', ['dyn', 'flare', 'heart', 'hat', 'life', 'tonic', 'map']);
    const s = run.stone, st = $('stone'), t = $('bench-t'), cost = X.stoneCost();
    if (!s) { st.innerHTML = this.pic('ware', 'geode'); st.style.opacity = 0.55; t.innerHTML = `<p style="margin-top:0">An uncut geode from the depth you just left. Nobody knows what is inside until you hit it.</p><button class="mini" data-act="stone" ${run.purse < cost ? 'disabled' : ''}>BUY A GEODE · ${fmt(cost)}</button>`; }
    else if (s.hp > 0) { st.innerHTML = this.pic('ware', 'geode') + `<svg viewBox="0 0 124 124">${s.cr.map((c) => `<path d="${c}" fill="none" stroke="#fff2c8" stroke-width="2.4" style="filter:drop-shadow(0 0 5px #ffb040)"/>`).join('')}</svg>`; st.style.opacity = 1; t.innerHTML = `<p style="margin-top:0"><b>${s.hp === 4 ? 'Strike the stone to open it.' : s.hp === 1 ? 'One more.' : 'It is giving way.'}</b></p><span class="pbar" style="width:150px"><s style="width:${(4 - s.hp) * 25}%"></s></span>`; }
    else { const m = MINERALS[s.id]; st.innerHTML = this.pic('mineral', s.id); st.style.opacity = 1; t.innerHTML = `<div class="lbl" style="color:var(--gold)">${s.isNew ? 'NEW SPECIMEN' : 'ANOTHER ONE'}</div><div class="big2" style="font-family:Rye,serif;font-size:20px">${m[0]}</div><p>${m[1]}</p><p style="color:var(--green)">Sold a spare piece for ${fmt(s.v)}</p><button class="mini" data-act="stone" ${run.purse < cost ? 'disabled' : ''}>ANOTHER · ${fmt(cost)}</button>`; }
    const bets = X.betList();
    $('bets').innerHTML = run.bet ? `<div class="bet"><div>${run.bet.text}<small>Settled when you reach the next lift. Pays ${fmt(run.bet.pay)}.</small></div><span class="tick">✔ ON</span></div>` : bets.map((b, i) => `<div class="bet"><div>${b.text}<small>Next level only. Pays ${fmt(b.pay)}</small></div><button class="mini" data-bet="${i}" ${run.purse < b.stake ? 'disabled' : ''}>STAKE ${fmt(b.stake)}</button></div>`).join('');
    this.fill();
  }

  // ------------------------------------------------------------------ results
  results(o) {
    const { W, run, best } = o, disc = this.X.discoveries(), next = RANKS.find(([n]) => n > disc), life = run.tally || {};
    const row = [['MINERS LED HOME', life.rescue], ['SENT TO CAMP', run.sent], ['CRITTERS', life.critter], ['LANTERNS', life.lamps], ['SMASHED', life.smash], ['GEODES', life.geode], ['CONTRACTS', run.jobs], ['STARS', run.stars], ['VEINS DUG', life.veins], ['CREATURES', run.kills], ['FISH', life.fish], ['RATS ROBBED', life.rat]].filter(([, v]) => v);
    $('res-more').innerHTML = (run.route && run.route.length ? `<h3>YOUR WAY DOWN</h3><div class="route">${run.route.map((r) => `<span style="--ac:${ACC[r.b]}">${r.n}<small>${r.s ? '★'.repeat(r.s) : '·'}</small></span>`).join('')}</div>` : '')
      + (row.length ? `<h3>ALONG THE WAY</h3><div class="tgrid">${row.map(([a, b]) => `<div><b>${fmt(b)}</b><small>${a}</small></div>`).join('')}</div>` : '')
      + (run.items && run.items.length ? `<h3>NEW FOR THE JOURNAL</h3><div class="haul">${run.items.slice(0, 10).map(([k, i, n]) => `<div class="hl2">${this.pic(k, i)}${n}</div>`).join('')}</div>` : '')
      + (best ? `<div class="goal" style="margin-top:14px"><span>${W.score >= best ? 'YOUR BEST YET' : 'TOWARD YOUR BEST'}</span><small>${fmt(W.score)} / ${fmt(best)}</small><span class="pbar"><s style="width:${Math.min(100, W.score / best * 100)}%"></s></span></div>` : '')
      + (next ? `<div class="goal"><span>NEXT RANK · ${next[1]}</span><small>${disc} / ${next[0]}</small><span class="pbar"><s style="width:${disc / next[0] * 100}%"></s></span></div>` : '');
    this.fill();
  }

  // ------------------------------------------------------------------ journal
  journalTabs(tab) {
    const J = this.X.journal, tot = { relic: [J.relic.length, RELICS.length], fossil: [J.fossil.length, FOSSILS.length], wonder: [J.wonder.length, WONDERS.length], note: [J.note.length, NOTES.length], creature: [J.creature.length, Object.keys(CREATURES).length], endless: [J.endless.length, 0], critter: [J.critter.length, CRITTERS.length], mineral: [J.mineral.length, MINERALS.length], folk: [J.folk.length, FOLK.length], fish: [J.fish.length, FISH.length] };
    let h = 0, n = 0; for (const k in tot) if (tot[k][1]) { h += tot[k][0]; n += tot[k][1]; }
    document.querySelectorAll('#jtabs button').forEach((b) => { const t = tot[b.dataset.jt]; b.classList.toggle('on', b.dataset.jt === tab); b.classList.toggle('full', !!(t && t[1] && t[0] >= t[1])); let s = b.querySelector('small'); if (!s) { s = document.createElement('small'); b.append(s); } s.textContent = !t ? '' : t[1] ? `${t[0]}/${t[1]}` : t[0]; });
    $('jextra').innerHTML = `<div class="jhead"><span class="pbar" style="height:8px"><s style="width:${h / n * 100}%"></s></span><small class="dimx">${Math.round(h / n * 100)}% COMPLETE</small></div>`;
  }
  journal(tab) {
    const J = this.X.journal, g = $('jgrid'), seen = J.counts || {}; let h = '';
    const pic = (kind, i, on, name, text, tag, n) => `<div class="jent pic${on ? '' : ' locked'}">${this.pic(kind, i, !on)}<div><em>${tag}</em><b>${on ? name : '? ? ?'}</b><small>${on ? text : 'Not found yet.'}</small>${n ? `<small style="color:var(--gold)">Found ${n} time${n > 1 ? 's' : ''}</small>` : ''}</div></div>`;
    if (tab === 'relic') RELICS.forEach(([n, t], i) => { h += pic('relic', i, J.relic.includes(i), n, t, `DEPTH ${Math.floor(i / 3) + 1}`); });
    else if (tab === 'critter') CRITTERS.forEach(([n, t], i) => { h += pic('critter', i, J.critter.includes(i), n, t, `DEPTH ${Math.floor(i / 3) + 1}`, seen['critter' + i]); });
    else if (tab === 'folk') FOLK.forEach((f, i) => { h += pic('miner', i, J.folk.includes(i), f[0], f[3], `${TRADES[f[1]].name} · DEPTH ${Math.floor(i / 3) + 1}`, seen['miner' + i]); });
    else if (tab === 'mineral') MINERALS.forEach(([n, t], i) => { h += pic('mineral', i, J.mineral.includes(i), n, t, `DEPTH ${Math.floor(i / 3) + 1}${i % 3 === 2 ? ' · RARE' : ''}`, seen['mineral' + i]); });
    else if (tab === 'fish') FISH.forEach(([n, t], i) => { h += pic('fish', i, J.fish.includes(i), n, t, 'CAUGHT WITH THE OLD ROD', seen['fish' + i]); });
    else if (tab === 'life') {
      const L = J.life || {}, S = (t, rows) => `<div class="jent" style="grid-column:span 1"><em>${t}</em>${rows.map(([a, b]) => `<div class="stat"><span>${a}</span><b style="display:inline">${typeof b === 'string' ? b : fmt(b)}</b></div>`).join('')}</div>`;
      h = S('EXPEDITIONS', [['Set out', L.runs], ['Levels cleared', L.levels], ['Guardians beaten', L.bosses], ['Time underground', `${Math.floor((L.time || 0) / 3600)} h ${Math.floor((L.time || 0) / 60) % 60} min`], ['Lives lost', L.deaths]])
        + S('CONTRACTS', [['Finished', J.jobs], ['Stars', J.stars], ['Clean sweeps', L.sweeps], ['Longest gold streak', L.streak], ['Gold gathered', L.gold]])
        + S('AT WORK', [['Crates and urns smashed', L.smash], ['Gold veins dug', L.veins], ['Lanterns lit', J.lamps], ['Geodes cracked', L.geode], ['Chutes emptied', L.chute], ['Carts sent rolling', L.cart], ['Blocks bored by steam', L.bore]])
        + S('COMPANY', [['Critters caught', L.critter], ['Pack rats robbed', L.rat], ['Creatures seen off', L.kills], ['Lost miners led home', L.rescue], ['Gold runs won', L.bell], ['Gilded creatures', L.gilt], ['Chests with teeth', L.mimic], ['Cave spiders', L.spider], ['Dug up by the dog', L.dog], ['Idols taken', L.idol], ['Boulders outrun', L.outrun], ['Ghosts beaten', L.ghost], ['Gifts unwrapped', L.gift], ['Hauls on the hook', L.hook], ['Zip lines ridden', L.zip], ['Right cups picked', L.cups], ['Snowmen flattened', L.snowman], ['Great trees lit', L.tree], ['Fish landed', L.fish], ['Crystal songs solved', L.chime], ['Wisps followed', L.wisp]])
        + S('COMFORTS', [['Offerings at shrines', L.shrine], ['Bought from the mole', L.wares], ['Stews cooked', L.stew], ['Bounces', L.bounce], ['Power-ups', L.buff], ['Gold panned', L.panned]]);
    } else return false;
    g.innerHTML = h; this.fill(); return true;
  }

  // ------------------------------------------------------------------ medals, scores, pause
  medals() {
    const X = this.X, J = X.journal, L = J.life || {}, have = X.medals(), P = { relics3: [J.relic.length, 3], relics15: [J.relic.length, 15], wonders: [J.wonder.length, 5], secrets10: [J.secret, 10], fossils: [J.fossil.length, 5], caches5: [J.cache.length, 5], critters5: [J.critter.length, 5], critters15: [J.critter.length, 15], minerals5: [J.mineral.length, 5], minerals15: [J.mineral.length, 15], jobs25: [J.jobs, 25], stars45: [J.stars, 45], streak25: [L.streak, 25], ratking: [L.rat, 5], maestro: [L.chime, 5], angler: [J.fish.length, 5], daily3: [X.store.get('daily', {}).streak, 3], lamps50: [J.lamps, 50], smash200: [L.smash, 200], rescue1: [J.folk.length, 1], rescue8: [J.folk.length, 8], rescue15: [J.folk.length, 15], bell3: [L.bell, 3], gilt3: [L.gilt, 3], mimic1: [L.mimic, 1], bore250: [L.bore, 250], dog10: [L.dog, 10], outrun1: [L.outrun, 1], hook50: [L.hook, 50], zip10: [L.zip, 10], cups12: [L.cups, 12], foreman1: [L.ghost, 1], spider15: [L.spider, 15], camp6: [BUILDINGS.filter((b) => X.camp().lv[b.key]).length, 6], camp18: [X.campBuilt(), 18] };
    const ico = (on, i) => `<svg viewBox="0 0 42 46"><path d="M10 2l8 18M32 2l-8 18" stroke="${on ? ACC[i % 5] : '#4a4238'}" stroke-width="7"/><circle cx="21" cy="29" r="14" fill="${on ? '#e8a42c' : '#332c24'}" stroke="${on ? '#ffe08a' : '#5a5044'}" stroke-width="2.4"/><path d="M21 20l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2-5.5-3-5.5 3 1.2-6.2-4.6-4.3 6.2-.8z" fill="${on ? '#fff3c8' : '#5a5044'}"/></svg>`;
    $('medlist').innerHTML = MEDALS.map(([k, n, d], i) => ({ k, n, d, i, on: have.includes(k) })).sort((a, b) => b.on - a.on || (P[b.k] ? (P[b.k][0] || 0) / P[b.k][1] : 0) - (P[a.k] ? (P[a.k][0] || 0) / P[a.k][1] : 0)).map((m) => { const p = P[m.k]; return `<div class="mdl${m.on ? ' on' : ''}">${ico(m.on, m.i)}<b>${m.n}</b><small>${m.d}</small>${!m.on && p ? `<span class="pbar"><s style="width:${Math.min(100, (p[0] || 0) / p[1] * 100)}%"></s></span>` : '<i></i>'}</div>`; }).join('');
  }
  scores() {
    const X = this.X, runs = X.store.get('runs', []), days = X.store.get('daily', {}).days || {};
    $('hs-runs').innerHTML = runs.map((r) => `<tr><td></td><td class="ex">${r.d}</td><td class="ex">${r.w}</td><td>${fmt(r.s)}</td></tr>`).join('') || '<tr><td class="ex" style="text-align:left">Your next expedition is recorded here.</td></tr>';
    $('hs-daily').innerHTML = Object.keys(days).sort().reverse().slice(0, 7).map((k) => `<tr><td></td><td class="ex">${k}</td><td class="ex">${'★'.repeat(days[k].j || 0)}</td><td>${fmt(days[k].s)}</td></tr>`).join('') || '<tr><td class="ex" style="text-align:left">None yet. The Daily Dig is on the title screen.</td></tr>';
  }
  // the bar while the AI plays (on touch it goes away while you drive: the pause menu hands the pick back)
  aiBar(run, touch) {
    const b = $('aibar'), on = !!(run && run.watch); b.classList.toggle('hidden', !on || !!(run.hands && touch)); if (!on) return;
    b.classList.toggle('me', !!run.hands); b.lastElementChild.innerHTML = (run.hands ? 'LET THE AI PLAY' : 'TAKE OVER') + '<kbd>T</kbd>';
  }
  pause(W) {
    const P = W.players[0], E = W.levelEvent && EVENTS[W.levelEvent], pct = W.openCells ? Math.round(W.stats.seen / W.openCells * 100) : 0;
    $('pause-more').innerHTML = (E ? `<div class="chips" style="margin-bottom:8px"><span class="chip good"><b>${E.name}</b> ${E.text}</span></div>` : '') + (W.mods || []).map((m) => `<span class="chip ${MODS[m].good ? 'good' : 'bad'}">${MODS[m].name}</span> `).join('')
      + W.jobs.map((j) => `<div class="jrow${j.done ? ' done' : j.lost ? ' miss' : ''}"><span>${j.done ? '★' : j.lost ? '✕' : '◇'}</span><span>${jobText(j)}</span><span>${j.n > 1 && !JOBS[j.k].end ? `${fmt(Math.min(j.have, j.n))}/${fmt(j.n)}` : '+' + fmt(j.g)}</span></div>`).join('')
      + `<div class="tgrid" style="margin-top:9px">${[[fmt(W.purse), 'TO SPEND'], [pct + '%', 'EXPLORED'], [fmtT(W.t), 'TIME'], ...this.tally(W).slice(0, 5).map(([a, b]) => [b, a])].map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>`
      + (Object.keys(P.up).filter((k) => P.up[k]).length ? `<div class="chips" style="margin-top:9px">${UPGRADES.filter((u) => P.up[u.key]).map((u) => `<span class="chip"><b style="color:${u.col}">${u.icon}</b> ${u.name}${u.max > 1 ? ' ' + 'I'.repeat(P.up[u.key]) : ''}</span>`).join('')}</div>` : '');
  }
  // ------------------------------------------------------------------ map: symbols for everything you have seen
  mapMarks(W) {
    const M = W.M, seen = (x, y) => W.mapAll || M.seen[Math.floor(y) * M.w + Math.floor(x)], out = [];
    const S = { lamp: ['✹', '#ffb84a', 'LANTERN'], chimes: ['♫', '#ff9ad8', 'CRYSTALS'], chute: ['▼', '#ffd24a', 'ORE CHUTE'], shrine: ['⌂', '#6ff0d8', 'SHRINE'], trader: ['$', '#9dff8a', 'MOLE TRADER'], cart: ['▣', '#d8b07a', 'CART'], rod: ['⚲', '#8ad8ff', 'FISHING ROD'], geode: ['⬢', '#c9a2ff', 'GEODE'], critter: ['•', '#c8ff7a', 'CRITTER'], rat: ['♦', '#ff8a6a', 'PACK RAT'], buff: ['✪', '#ffe08a', 'POWER-UP'], tnt: ['!', '#ff5a4a', 'POWDER'], miner: ['☺', '#ffb0d0', 'LOST MINER'], bell: ['♪', '#ffc040', 'GOLD RUN BELL'] };
    for (const t of W.things || []) { if (!S[t.k] || t.st === 'gone' || !seen(t.x, t.y)) continue; const dead = (t.k === 'lamp' && t.lit) || (t.k === 'chimes' && t.st === 'done') || (t.k === 'chute' && t.st !== 'idle') || (t.k === 'cart' && t.st !== 'idle') || (t.k === 'rod' && !t.left) || (t.k === 'miner' && t.st !== 'wait') || (t.k === 'bell' && t.st !== 'idle'); out.push({ x: t.x, y: t.y, s: S[t.k][0], c: S[t.k][1], n: S[t.k][2], dead, k: t.k }); }
    return out;
  }
  mapSide(W, marks) {
    const g = new Map(); for (const m of marks) { const e = g.get(m.k) || { ...m, n0: 0, left: 0 }; e.n0++; if (!m.dead) e.left++; g.set(m.k, e); }
    $('map-side').innerHTML = `<h3 style="margin-top:0">CONTRACTS</h3>${W.jobs.map((j) => this.jobRow(j, 'jrow')).join('').replace(/<em>/g, '<span>').replace(/<\/em>/g, '</span>')}<h3>SEEN SO FAR</h3>${[...g.values()].map((e) => `<div style="display:flex;justify-content:space-between;padding:2px 0"><span><b style="color:${e.c};display:inline-block;width:18px">${e.s}</b>${e.n}</span><span class="dimx">${e.left ? e.left + ' left' : 'done'}</span></div>`).join('') || '<p>Nothing yet. Your lamp fills this in as you go.</p>'}<p class="dimx" style="font-size:12px">Tap the map to set a waypoint. Light every lantern to reveal it all.</p>`;
  }

  // ------------------------------------------------------------------ panning for gold
  panOpen() { this.panNew(true); }
  panNew(first) {
    const X = this.X, cv = $('pancv'), c = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H * 0.54, RX = 330, RY = 215;
    if (this.panG && this.panG.st === 'wash' && !first) return;
    const can = X.pansLeft() > 0, r = Math.random; if (can) X.usePan();
    const g = this.panG = { st: can ? 'wash' : 'none', wash: 0, a: 0, sp: 0, t: 0, got: 0, tilt: [0, 0], rocks: [], flakes: [], fx: [], last: null };
    for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.9; g.rocks.push({ a, d, r: 6 + r() * 13, k: r(), c: `hsl(${22 + r() * 18} ${12 + r() * 18}% ${20 + r() * 26}%)`, s: r() * 6 }); }
    const n = 7 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const big = r() < 0.14; g.flakes.push({ a: r() * 6.28, d: Math.sqrt(r()) * 0.72, r: big ? 17 : 8 + r() * 5, v: big ? 60 + Math.round(r() * 8) * 5 : 15 + Math.round(r() * 5) * 5, got: 0 }); }
    if (!cv.dataset.on) {
      cv.dataset.on = 1; const at = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
      cv.addEventListener('pointerdown', (e) => { const q = this.panG; if (!q) return; const [x, y] = at(e); q.last = [x, y]; try { cv.setPointerCapture(e.pointerId); } catch { /* gone */ } if (q.st === 'pick') this.panPick(x, y); });
      cv.addEventListener('pointermove', (e) => { const q = this.panG; if (!q || !q.last || q.st !== 'wash') return; const [x, y] = at(e), a0 = Math.atan2(q.last[1] - cy, q.last[0] - cx), a1 = Math.atan2(y - cy, x - cx); let da = a1 - a0; if (da > 3.14) da -= 6.28; if (da < -3.14) da += 6.28; q.sp += da * 2.2; q.last = [x, y]; });
      for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { if (this.panG) this.panG.last = null; });
    }
    this.panDim = { W, H, cx, cy, RX, RY }; this.panText(); this.X.A.play('swim', { vol: 0.5 });
    if (!this.panRaf) { let last = performance.now(); const loop = (now) => { if (X.G.screen !== 'pan') { this.panRaf = 0; return; } this.panFrame(Math.min(0.05, (now - last) / 1000)); last = now; this.panRaf = requestAnimationFrame(loop); }; this.panRaf = requestAnimationFrame(loop); }
  }
  panKey(d) { if (this.panG && this.panG.st === 'wash') this.panG.sp += d * 1.6; }
  panGrab() { const g = this.panG; if (!g || g.st !== 'pick') return false; const f = g.flakes.find((q) => !q.got); if (f) this.panPick(...this.panAt(f, this.panDim)); return true; }
  panText() {
    const g = this.panG, X = this.X; $('pan-left').textContent = X.pansLeft() ? `${X.pansLeft()} left today` : 'Come back tomorrow'; document.querySelector('[data-act="pan-new"]').toggleAttribute('disabled', !X.pansLeft() || g.st === 'wash' || g.st === 'pick');
    $('pan-sum').innerHTML = `THIS PAN <b style="color:var(--gold)">${fmt(g.got)}</b> · JAR <b style="color:var(--gold)">${fmt(X.jar())}</b>`;
    $('pan-msg').textContent = g.st === 'none' ? 'The creek is panned out for today. It refills overnight.' : g.st === 'wash' ? 'Drag round and round to swirl the pan (or hold ← →)' : g.st === 'pick' ? 'Gold! Tap every glint before the sand settles' : g.got ? `${fmt(g.got)} gold in the jar` : 'The sand took it back. Try another pan';
  }
  panPick(x, y) {
    const g = this.panG, D = this.panDim; let b = null, bd = 48;
    for (const f of g.flakes) if (!f.got) { const [fx, fy] = this.panAt(f, D), d = Math.hypot(fx - x, fy - y); if (d < bd) { bd = d; b = f; } }
    if (!b) { this.X.A.play('pebble', { vol: 0.4 }); return; }
    b.got = 1; g.got += b.v; const [fx, fy] = this.panAt(b, D); g.fx.push({ x: fx, y: fy, t: 0, v: b.v }); this.X.addJar(b.v); this.X.A.play('gold', { vol: 0.7, rate: 1 + g.flakes.filter((f) => f.got).length * 0.06, gap: 0 });
    if (g.flakes.every((f) => f.got)) { g.st = 'done'; g.got += 50; this.X.addJar(50); this.X.A.play('bigloot', { vol: 0.7 }); }
    this.panText();
  }
  panAt(f, D) { const g = this.panG, a = f.a + g.a * 0.6; return [D.cx + Math.cos(a) * f.d * D.RX * 0.86 + g.tilt[0], D.cy + Math.sin(a) * f.d * D.RY * 0.86 + g.tilt[1] + 10]; }
  panFrame(dt) {
    const g = this.panG, D = this.panDim, c = $('pancv').getContext('2d'), { W, H, cx, cy, RX, RY } = D; if (!g) return;
    g.t += dt; g.sp *= Math.exp(-dt * 2.6); g.sp = Math.max(-9, Math.min(9, g.sp)); g.a += g.sp * dt;
    const sp = Math.abs(g.sp);
    if (g.st === 'wash') { g.wash = Math.min(1, g.wash + sp * dt * 0.045); if (sp > 2 && Math.random() < dt * 5) this.X.A.play('swim', { vol: 0.25, gap: 0.3 }); if (g.wash >= 0.92) { g.st = 'pick'; g.pickT = 11; this.X.A.play('discover', { vol: 0.5 }); this.panText(); } }
    else if (g.st === 'pick') { g.pickT -= dt; if (g.pickT <= 0) { g.st = 'done'; this.panText(); } }
    g.tilt = [Math.cos(g.t * 5) * sp * 1.6, Math.sin(g.t * 5) * sp];
    // the creek
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f2a30'); bg.addColorStop(1, '#0a1a1e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const y = (i * 97.3) % H, x = ((i * 211.7 + g.t * (30 + i % 5 * 14)) % (W + 160)) - 80; c.strokeStyle = `rgba(150,220,235,${0.05 + (i % 4) * 0.025})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 35, y - 6 + Math.sin(g.t + i) * 3, x + 70 + i % 40, y); c.stroke(); }
    for (let i = 0; i < 26; i++) { const x = (i * 137) % W, y = i % 2 ? H - 6 - (i * 7) % 26 : 4 + (i * 11) % 22; c.fillStyle = i % 3 ? '#26343a' : '#1b272c'; c.beginPath(); c.ellipse(x, y, 34 + i % 4 * 9, 17 + i % 3 * 5, 0, 0, 7); c.fill(); }
    // the pan
    const px = cx + g.tilt[0], py = cy + g.tilt[1], el = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); };
    c.fillStyle = 'rgba(0,0,0,.45)'; el(px + 8, py + 30, RX + 36, RY + 34); c.fill();
    const rim = c.createLinearGradient(px - RX, py - RY, px + RX, py + RY); rim.addColorStop(0, '#a8a49a'); rim.addColorStop(0.5, '#5d5b56'); rim.addColorStop(1, '#8b877e'); c.fillStyle = rim; el(px, py, RX + 38, RY + 34); c.fill(); c.strokeStyle = '#d2cdc0'; c.lineWidth = 3; c.stroke();
    const inn = c.createRadialGradient(px - 60, py - 60, 30, px, py, RX); inn.addColorStop(0, '#55524c'); inn.addColorStop(0.7, '#36342f'); inn.addColorStop(1, '#211f1c'); c.fillStyle = inn; el(px, py, RX + 14, RY + 12); c.fill();
    c.strokeStyle = 'rgba(220,210,190,.12)'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { el(px, py + 4, RX - 14 - k * 24, RY - 10 - k * 17); c.stroke(); }
    c.save(); el(px, py, RX + 12, RY + 10); c.clip();
    for (const f of g.flakes) if (!f.got) { const [x, y] = this.panAt(f, D), s = g.st === 'pick' ? 1 : 0.8; c.save(); c.translate(x, y); c.rotate(f.a * 3); const q = c.createRadialGradient(-f.r * 0.3, -f.r * 0.3, 1, 0, 0, f.r); q.addColorStop(0, '#fff6cc'); q.addColorStop(0.45, '#ffc53a'); q.addColorStop(1, '#a8650c'); c.fillStyle = q; c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, e = f.r * s * (0.75 + 0.35 * Math.abs(Math.sin(k * 2.3 + f.a * 9))); c.lineTo(Math.cos(a) * e, Math.sin(a) * e * 0.8); } c.fill(); c.restore(); if (g.st === 'pick' && Math.sin(g.t * 5 + f.a * 7) > 0.6) { c.strokeStyle = 'rgba(255,250,215,.95)'; c.lineWidth = 2; const L = f.r * 1.7; c.beginPath(); c.moveTo(x - L, y); c.lineTo(x + L, y); c.moveTo(x, y - L); c.lineTo(x, y + L); c.stroke(); } }
    const sand = g.st === 'wash' ? 1 - g.wash : g.st === 'pick' ? Math.max(0, 0.75 - g.pickT / 11) : g.st === 'none' ? 0 : 0.8;
    if (g.st !== 'none') { const vis = Math.floor(g.rocks.length * Math.min(1, sand * 1.05)); for (let i = 0; i < vis; i++) { const q = g.rocks[i], a = q.a + g.a * (0.7 + q.k * 0.6), d = Math.min(1, q.d + sp * 0.012 * q.k), x = px + Math.cos(a) * d * RX, y = py + Math.sin(a) * d * RY; c.fillStyle = q.c; c.beginPath(); c.ellipse(x, y, q.r, q.r * 0.74, q.s, 0, 7); c.fill(); c.fillStyle = 'rgba(255,240,215,.13)'; c.beginPath(); c.ellipse(x - q.r * 0.25, y - q.r * 0.25, q.r * 0.5, q.r * 0.28, q.s, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(90,170,190,.13)'; el(px, py, RX + 12, RY + 10); c.fill(); c.strokeStyle = 'rgba(220,245,255,.3)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(px, py, RX * (0.3 + k * 0.2), RY * (0.3 + k * 0.2), 0, g.a + k, g.a + k + 1 + sp * 0.15); c.stroke(); }
    c.restore();
    g.fx = g.fx.filter((f) => (f.t += dt) < 1); c.textAlign = 'center'; for (const f of g.fx) { c.globalAlpha = 1 - f.t; c.fillStyle = '#ffe9a8'; c.font = '700 34px Barlow Condensed, sans-serif'; c.fillText('+' + f.v, f.x, f.y - 20 - f.t * 60); c.globalAlpha = 1; }
    const w = g.st === 'wash' ? g.wash / 0.92 : g.st === 'pick' ? g.pickT / 11 : 0; if (w > 0) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(W * 0.3, 16, W * 0.4, 10); c.fillStyle = g.st === 'wash' ? '#7ad8f0' : '#ffc65a'; c.fillRect(W * 0.3, 16, W * 0.4 * w, 10); }
  }
}
export const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase();
