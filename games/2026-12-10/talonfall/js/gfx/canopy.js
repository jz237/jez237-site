// Cockpit glass and instruments sit above the 3D scene and below the shared HUD.
// Radar uses simulation coordinates so targets remain visible behind the pilot.
import * as THREE from '../../vendor/three.module.min.js?v=13';

export function createCanopy() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
  canvas.hidden = true;
  document.body.append(canvas);
  const g = canvas.getContext('2d'), v = new THREE.Vector3();
  const cyan = '#81fff2', amber = '#ffbc55', black = '#07121d';
  function line(points, color, width = 1, fill = false) {
    g.beginPath(); g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    if (fill) { g.fillStyle = color; g.fill(); }
    else { g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
  }
  function dot(x, y, r, color, fill = true) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = color; g.fill(); }
    else { g.strokeStyle = color; g.lineWidth = 1.25; g.stroke(); }
  }
  function label(text, x, y, size, color) {
    g.font = 'bold ' + size + 'px Consolas,monospace'; g.textAlign = 'center'; g.fillStyle = color; g.fillText(text, x, y);
  }
  function metal(y, h) {
    const m = g.createLinearGradient(0, y, 0, y + h);
    for (const [n, c] of [[0,'#88a7b0'],[0.04,'#344f64'],[0.12,'#172536'],[0.25,'#0a131e'],[0.5,'#263849'],[1,'#030913']]) m.addColorStop(n,c);
    return m;
  }
  return function draw(eye, st, camera, chase = 0) {
    const amount = THREE.MathUtils.smoothstep(eye + chase, 0.77, 1);
    const glass = THREE.MathUtils.smoothstep(eye, 0.77, 1);
    if (!amount || !st?.players[0]) { if (!canvas.hidden) canvas.hidden = true; return; }
    const p = st.players[0], w = innerWidth, h = innerHeight, cx = w / 2;
    const dpr = Math.min(devicePixelRatio, 1.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    if (canvas.hidden) canvas.hidden = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.globalAlpha = amount;
    g.save();
    g.globalAlpha = glass;
    const lift = (1 - glass) * h * 0.28;
    g.translate(0, lift);
    const small = w <= 860 || w / h < 1.1, r = Math.min(w * 0.121, Math.max(38, h * 0.088));
    const wide = w / h > 1.1;
    const offset = small && h > 500 ? 114 : 8;
    const dy = h - r - offset;
    // Paired canopy bows and swept side consoles.
    if (glass) for (const side of [-1,1]) {
      g.save(); g.translate(side === 1 ? 0 : w, 0); g.scale(side, 1);
      const x = w * (wide ? 0.155 : 0.08);
      const frame = new Path2D();
      frame.moveTo(x, h * 0.93);
      frame.bezierCurveTo(-w * 0.025, h * 0.55, -w * 0.085, h * 0.07, w * 0.29, -h * 0.03 - lift);
      for (const [thickness, color] of [[0.042,black],[0.036,'#445366'],[0.028,'#132333'],[0.017,'#070d14'],[0.003,'#788c99']]) {
        g.strokeStyle = color; g.lineWidth = Math.max(1, Math.min(w,h) * thickness); g.stroke(frame);
      }
      line([[0,h * 0.64],[x,h * 0.8],[cx,h - r],[cx,h],[0,h]],metal(h*0.66,h*0.32),0,true);
      line([[0,h * 0.65],[x,h * 0.81],[cx,h - r + 5]],'#668795',2);
      if (wide) {
        for (let i=0;i<8;i++) {
          const bx = x + i * w * 0.019, by = h * 0.83 + i * h * 0.007;
          line([[bx,by],[bx + w * 0.011,by + h * 0.004]],i < 3 ? amber : '#5c7985',3);
        }
      }
      g.restore();
    }
    // Coaming, recessed screws, status windows and the plan-position indicator.
    const rx = offset > 8 ? r + 20 : cx;
    g.save(); g.translate(rx,dy);
    const span = Math.min(w * 0.37, r * 3.65);
    if (glass && !small) line([[-span*1.26,r+9],[-span,-r*0.73],[-r*1.3,-r*0.94],[-r,-r*1.15],[r,-r*1.15],[r*1.3,-r*0.94],[span,-r*0.73],[span*1.26,r+9]],metal(-r*1.16,r*2.3),0,true);
    if (glass && !small) for (const s of [-1,1]) {
      const x = s * (span+r)/2;
      dot(s*(span-7),-0.6*r,3,'#849bab'); dot(s*(span-7),-0.6*r,1.5,black);
      g.fillStyle = '#020c14'; g.fillRect(x - (span-r)*0.4,-r*0.42,(span-r)*0.8,r*0.99);
      const rate = Math.max(0, st.scrollK || 0) * (1 - 0.42 * (p.morphT || 0));
      const pct = Math.round(100 * st.regionTime / st.regionDuration);
      label(s < 0 ? 'SCROLL' : 'ROUTE',x,-r*0.09,Math.max(9,r*0.17),'#8daab7');
      label(s < 0 ? (st.scrollK < 0 ? 'REV' : (rate * (st.stage === 'tunnel' ? 1.3 : 1)).toFixed(1)+'×') : pct+'%',x,r*0.34,Math.max(12,r*0.33),s < 0 ? cyan : amber);
    }
    g.restore(); g.restore();
    g.globalAlpha = amount;
    g.save();
    // Keep the chase scope clear of the tail and the touch pad.
    const left = Math.min(rx, r + 22);
    const deckLift = offset === 8 && (w <= 860 || h <= 460) ? Math.min(104, h * 0.27) : 0;
    g.translate(left + (rx - left) * glass, dy + lift * glass - deckLift * (1 - glass));
    const radarSize = 0.84 + 0.16 * glass;
    g.scale(radarSize, radarSize);
    dot(0,0,r*1.09,'#03080d'); dot(0,0,r*1.04,'#5a7685',false);
    dot(0,0,r,'#06252c'); dot(0,0,r,'#59b4c2',false);
    g.save(); g.beginPath(); g.arc(0,0,r-1,0,Math.PI*2); g.clip();
    for (const size of [0.36,0.7]) dot(0,0,r*size,'#22636a',false);
    line([[0,-r],[0,r]],'#22636a'); line([[-r,0],[r,0]],'#22636a');
    const scale = r / 33, sx = p.x * scale, sy = p.z * scale;
    for (const [items,color,size] of [[st.groundEnemies,amber,2.3],[st.airEnemies,'#ff8059',2.8],[st.enemyShots,'#ff47a6',2],[st.pickups,'#87ff85',2.5]]) {
      for (const e of items) if (!e.hidden || e.detected) dot(e.x*scale,e.z*scale,size,color);
    }
    for (const gate of st.gates) line([[-17*scale,gate.z*scale],[17*scale,gate.z*scale]],gate.kind==='beam'?amber:cyan,2);
    // Mark the exact ground impact point on the scope. From behind the
    // craft the projected deck ring would cover the fuselage.
    if (chase > 0.3 && p.form === 'air') {
      const ink = p.sightOverHidden ? cyan : p.sightLocked ? '#ff6243' : amber;
      dot(p.sightX * scale, p.sightZ * scale, p.sightLocked ? 6 : 4, ink, false);
    }
    line([[sx,sy],[sx-18,sy-33],[sx+18,sy-33]],'#80fff223',0,true);
    line([[sx,sy-6],[sx+5,sy+4],[sx,sy+2],[sx-5,sy+4]],cyan,0,true);
    g.restore();g.restore();
    // Flight path marker at the actual forward firing line. Ground ring remains
    // in 3D so its position follows the deck rather than the screen centre.
    v.set(p.x,6.5,p.z-23).project(camera);
    const x = (v.x+1)*cx, y = (1-v.y)*h/2;
    if (p.form==='air') {
      g.save(); g.translate(x,y);
      g.shadowColor = black; g.shadowBlur = 3;
      if (chase > 0.3 && (p.sightLocked || p.sightOverHidden)) {
        g.fillStyle = '#021121de'; g.fillRect(-42, 17, 84, 18);
        label('BOMB LOCK', 0, 30, 12, p.sightOverHidden ? cyan : amber);
      }
      for(const [col,width] of [[black,3.5],[cyan,1.7]]) {
        for(const s of [-1,1]) line([[s*10,0],[s*27,0],[s*32,-5]],col,width);
        line([[0,-10],[0,-17]],col,width);
      }
      dot(0,0,10,cyan,false); dot(0,0,1.6,cyan);
      g.restore();
    }
    for (const e of st.enemyShots) {
      if (Math.abs(e.z-p.z)>8 || Math.abs(e.x-p.x)>10) continue;
      v.set(e.x,6.9,e.z).project(camera);
      if (e.z < p.z - 1 && Math.abs(v.x)<0.95 && Math.abs(v.y)<0.88) continue;
      const s = Math.sign(e.x-p.x)||1, edge = cx + s * w * 0.425;
      const py = h*0.5 + (e.z-p.z)*h*0.023;
      line([[edge,py],[edge-s*12,py-7],[edge-s*12,py+7]],'#ff5d56',0,true);
    }
  };
}
