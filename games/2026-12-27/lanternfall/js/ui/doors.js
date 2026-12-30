// The side doors on the page of hollows: a third, short row under the ten. menu.js owns what they do; this is how they are built and how they look.
// The styles stand here and not in style.css, because nothing else uses them.
import { h } from './dom.js';
import { hue, slide } from './emblem.js';
const CSS = `
.shelf{display:flex;flex-direction:column;min-width:0;min-height:0} .shelf>.cards{flex:1 1 0}
.doors{flex:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(10px,2vw,30px);margin-top:clamp(2px,1vh,10px);padding-top:clamp(5px,1.2vh,12px);border-top:1px solid var(--hair2)}
.door{position:relative;display:flex;align-items:center;gap:13px;min-width:0;min-height:44px;padding:3px 8px;text-align:left;color:var(--ivory);isolation:isolate;overflow:hidden}
.door:after{content:"";position:absolute;z-index:-1;inset:-40% 30% -40% -14%;background:radial-gradient(closest-side,var(--g),transparent);opacity:.05;transition:opacity .5s} .door.sel:after,.door:focus:after{opacity:.4}
.door .pane{flex:none;width:clamp(38px,7.4vh,62px);aspect-ratio:4/5;transition:transform .8s var(--ease)} .door .slide{transition:filter .5s} .door:not(.sel):not(.shut) .slide{filter:brightness(.8) saturate(.92)} .door.sel .pane{transform:scale(1.05)} .door.sel .pane:after{box-shadow:inset 0 0 0 2px #ffe2ae}
.door>span:last-child{min-width:0} .door b{display:block;font:400 clamp(15px,1.4vw,19px)/1.15 var(--display);color:var(--soft);transition:color .3s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .door.sel b{color:#fff3d9} .door .marks{margin-top:6px} .door small{display:block;color:var(--dim);font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.door.shut{cursor:default} .door.shut .slide{filter:grayscale(1) brightness(.34)} .door.shut.sel .slide{filter:grayscale(.85) brightness(.5)} .door.shut .pane:after{box-shadow:inset 0 0 0 1px rgba(251,241,221,.16)} .door.shut b{color:rgba(251,241,221,.56)} .door.shut:after{opacity:0!important}
.detail .goes{display:flex;flex-wrap:wrap;gap:0 clamp(16px,2vw,30px);align-items:baseline;align-self:stretch} .detail .descend.verse{color:var(--soft);font-size:.92em} .detail .descend.verse:is(:hover,:focus-visible){color:#ffe2ae}
@media (max-height:640px){.door .pane{width:33px} .door{min-height:42px;padding:2px 6px} .doors{margin-top:0;padding-top:4px}}
@media (max-height:480px){.door .pane{width:26px} .door{min-height:34px;gap:9px;padding:1px 4px} .door b{font-size:14px} .door .marks{margin-top:2px} .door small{font-size:13px} .doors{padding-top:3px}}
@media (max-width:760px) and (orientation:portrait){.hollows .head .sub{display:none} .detail h3{font-size:0;margin:6px 0 0;padding-top:4px} .shelf{flex:0 0 auto} .shelf>.cards{flex:0 0 auto} .door{min-height:44px;gap:9px;padding:2px} .door .pane{width:32px} .door b{font-size:15.5px;line-height:1.05;white-space:normal} .door .marks{margin-top:3px} .door small{font-size:14px;white-space:normal}
  .detail .goes{position:sticky;bottom:0;background:linear-gradient(transparent,#07060a 30%);flex-wrap:nowrap} .detail .goes .descend{position:static;background:none;flex:1 1 auto;align-self:auto;white-space:nowrap}}
@media (max-width:760px) and (orientation:portrait) and (max-height:720px){.shelf .hollow .pane{height:42px;margin:4px 0 2px} .shelf .hollow{padding-bottom:1px} .detail .line{line-height:1.2} .detail .vows li{padding:0}}
@media (max-width:760px) and (orientation:landscape){.shelf>.cards{flex:0 0 auto} .shelf .hollow .pane{height:min(66px,12.5vh);margin:3px 0 1px} .shelf .hollow{padding-bottom:2px} .door .pane{width:24px} .door b{font-size:13.5px;line-height:1.05;white-space:normal} .door small{white-space:normal;line-height:1.05;text-wrap:balance}}
`;
let there = false;
export function doorRow(list) { if (!there) { there = true; document.head.append(h('style', {}, CSS)); } return h('div.doors', {}, list); }
// L: the spec, on: open, kept: how many of its vows, where: the short word under a shut one
export const door = (L, on, kept, note, attrs) => h('button.door' + (on ? '' : '.shut'), { type: 'button', 'data-nav': true, 'aria-label': `${L.sub}, ${on ? L.name : 'shut. ' + note}`, style: `--g:${hue(L.palette.glow)};--g2:${hue(L.palette.glow2)}`, ...attrs }, h('span.pane', { html: slide(L.id) }), h('span', {}, h('b', {}, on ? L.name : L.sub), on ? h('span.marks', { 'aria-hidden': 'true' }, [0, 1, 2].map(k => h('i' + (k < kept ? '.on' : '')))) : h('small', {}, note)));
