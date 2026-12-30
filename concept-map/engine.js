// Shared helpers: data store, small maths typesetter, canvas drawing and the simulation runner.
const TOPICS = {
  a1:{code:'A.1',name:'Kinematics',cols:2,grid:[['a1-motion',null],['a1-graphs','a1-suvat'],['a1-drag','a1-projectile']],
    intro:'How do we describe motion, and predict where something will be next?'},
  a2:{code:'A.2',name:'Forces and momentum',cols:3,grid:[[null,'a2-newton',null],['a2-impulse','a2-fbd','a2-circular'],['a2-momentum','a2-friction','a2-spring'],['a2-collisions',null,'a2-fluid']],
    intro:'Forces are interactions. They change motion, and momentum keeps the accounts.'},
  a3:{code:'A.3',name:'Work, energy and power',cols:2,grid:[['a3-work','a3-energy'],['a3-power','a3-conservation'],['a3-efficiency',null]],
    intro:'Work moves energy between stores. The total never changes, which makes hard problems short.'},
  b1:{code:'B.1',name:'Thermal energy transfers',cols:3,grid:[['b1-heat','b1-particles',null],['b1-conduction','b1-temperature','b1-blackbody'],[null,null,'b1-brightness']],
    intro:'Temperature is the motion of particles. Energy flows from hot to cold by conduction, convection and radiation.'},
  b2:{code:'B.2',name:'Greenhouse effect',cols:2,grid:[['b2-albedo','b2-balance'],['b2-gases','b2-enhanced']],
    intro:'A planet settles at the temperature where it radiates as much as it absorbs. Its atmosphere changes that temperature.'},
  b3:{code:'B.3',name:'Gas laws',cols:2,grid:[['b3-pressure','b3-gaslaws'],['b3-internal','b3-real']],
    intro:'A simple picture, tiny particles that bounce, explains pressure, volume and temperature together.'},
  b4:{code:'B.4',name:'Thermodynamics',cols:3,grid:[['b4-firstlaw','b4-processes','b4-engine'],['b4-entropy',null,'b4-carnot']],
    intro:'Energy is conserved, and entropy never falls in an isolated system. Together they limit every engine.'},
  b5:{code:'B.5',name:'Current and circuits',cols:3,grid:[['b5-current','b5-resistance','b5-ohm'],['b5-cell','b5-circuits','b5-divider']],
    intro:'Charge flows around, energy is handed out. Two conservation laws explain every circuit.'},
  c1:{code:'C.1',name:'Simple harmonic motion',cols:3,grid:[['c1-spring','c1-shm','c1-pendulum'],['c1-energy',null,'c1-phase']],
    intro:'One rule, acceleration proportional to displacement and pointing back, produces every simple oscillation.'},
  d1:{code:'D.1',name:'Gravitational fields',cols:3,grid:[['d1-kepler','d1-gravity','d1-field'],['d1-orbit',null,'d1-potential'],['d1-escape',null,'d1-gradient']],
    intro:'The same inverse square force holds you to the floor and the Moon in its orbit.'},
  e1:{code:'E.1',name:'Structure of the atom',cols:2,grid:[['e1-rutherford','e1-spectra'],['e1-closest','e1-bohr'],['e1-radius',null]],
    intro:'Nobody can look inside an atom. Scattering and light tell us what is there.'},
  e2:{code:'E.2',name:'Quantum physics',cols:2,grid:[['e2-photoelectric','e2-einstein'],['e2-compton','e2-debroglie']],
    intro:'Light arrives in packets and particles travel as waves. Four pieces of evidence show it.'}
};
const NODES = {}, SIMS = {};
let LINKS = [], FUTURE = [];
const node = (id, d) => { NODES[id] = Object.assign({id, topic:id.slice(0,2)}, d); };
const sim = (id, d) => { SIMS[id] = d; };

/* ---------- maths: a tiny syntax to MathML, so it works offline ----------
   $v^2 = u^2 + 2as$   frac{a}{b}   sqrt{x}   text{m}   theta, Delta, ... */
const GREEK = {theta:'θ',Delta:'Δ',mu:'μ',eta:'η',rho:'ρ',omega:'ω',pi:'π',phi:'φ',lambda:'λ',Sigma:'Σ'};
const OPS = {times:'×',approx:'≈',le:'≤',ge:'≥',propto:'∝',to:'→',pm:'±'};
const FN = ['sin','cos','tan'];
function mathml(src) {
  const tk = src.match(/[A-Za-z]+|\d[\d.,]*(?:\u2009\d+)*|\s+|./gu) || [];
  let i = 0;
  const raw = () => { let d = 0, o = ''; i++; while (i < tk.length) { if (tk[i] === '{') d++; if (tk[i] === '}') { if (!d) break; d--; } o += tk[i++]; } i++; return o; };
  const group = () => { while (/^\s+$/.test(tk[i])) i++; if (tk[i] === '{') { i++; const r = row('}'); i++; return r; } return atom(true); };
  const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function atom(single) {
    let t = tk[i++];
    if (t === '{') { const r = row('}'); i++; return r; }
    if (t === 'frac') { const a = group(), b = group(); return `<mfrac>${a}${b}</mfrac>`; }
    if (t === 'sqrt') return `<msqrt>${group()}</msqrt>`;
    if (t === 'text') return `<mtext>${esc(raw()).replace(/^ | $/g,'\u00a0')}</mtext>`;
    if (GREEK[t]) return `<mi>${GREEK[t]}</mi>`;
    if (OPS[t]) return `<mo>${OPS[t]}</mo>`;
    if (FN.includes(t)) return `<mi>${t}</mi><mspace width="0.17em"/>`;
    if (/^[A-Za-z]+$/.test(t)) {
      if (t.length > 1) { tk.splice(i, 0, t.slice(1)); }
      return `<mi>${t[0]}</mi>`;
    }
    if (/^\d/.test(t)) return `<mn>${t}</mn>`;
    if (/[½¼¾]/.test(t)) return `<mn>${t}</mn>`;
    if (/[α-ωΔΦΩ]/.test(t)) return `<mi>${t}</mi>`;
    return `<mo${/[()|]/.test(t) ? ' stretchy="false"' : ''}>${t === '-' ? '−' : esc(t)}</mo>`;
  }
  function row(end) {
    let o = '';
    while (i < tk.length && tk[i] !== end) {
      if (/^\s+$/.test(tk[i])) { i++; continue; }
      let a = /[_^]/.test(tk[i]) ? '' : atom(), sub = '', sup = '';
      while (tk[i] === '_' || tk[i] === '^') { const w = tk[i++]; if (w === '_') sub = group(); else sup = group(); }
      if (sub && sup) a = `<msubsup><mrow>${a}</mrow>${sub}${sup}</msubsup>`;
      else if (sub) a = `<msub><mrow>${a}</mrow>${sub}</msub>`;
      else if (sup) a = `<msup><mrow>${a}</mrow>${sup}</msup>`;
      o += a;
    }
    return `<mrow>${o}</mrow>`;
  }
  return `<math>${row(null)}</math>`;
}
const T = s => String(s).replace(/\$([^$]+)\$/g, (_, m) => mathml(m));

/* ---------- number formatting ---------- */
const SUP = {'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
function sf(x, n = 3, z = 1e-12) {
  if (!isFinite(x)) return '∞';
  if (Math.abs(x) <= z) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  if (e > 4 || e < -3) return (x / 10**e).toFixed(n-1).replace('-','−') + ' × 10' + String(e).split('').map(c => SUP[c]).join('');
  return x.toFixed(Math.max(0, n-1-e)).replace('-','−');
}

/* ---------- canvas drawing ---------- */
const COL = {};
function readColours() {
  const probe = document.createElement('i'); document.body.append(probe);
  for (const k of ['bg','ink','soft','panel','rule','map','qx','qv','qa','qf','qp','qt']) { probe.style.color = `var(--${k})`; COL[k] = getComputedStyle(probe).color; }
  probe.remove();
}
class G {
  constructor(c, W, H) { this.c = c; this.W = W; this.H = H; this.wide = W > 560; this.plots = [];
    this.L = this.wide ? [0,0,W*.5,H] : [0,0,W,H*.48]; this.R = this.wide ? [W*.5,0,W*.5,H] : [0,H*.48,W,H*.52]; }
  col(k) { return COL[k] || k; }
  line(p, c = 'ink', w = 2, dash = []) { const x = this.c; x.beginPath(); p.forEach((q,i) => i ? x.lineTo(q[0],q[1]) : x.moveTo(q[0],q[1])); x.strokeStyle = this.col(c); x.lineWidth = w; x.setLineDash(dash); x.lineJoin = 'round'; x.stroke(); x.setLineDash([]); }
  poly(p, c, al = 1) { const x = this.c; x.globalAlpha = al; x.beginPath(); p.forEach((q,i) => i ? x.lineTo(q[0],q[1]) : x.moveTo(q[0],q[1])); x.closePath(); x.fillStyle = this.col(c); x.fill(); x.globalAlpha = 1; }
  rect(a,b,w,h,c,al = 1) { this.poly([[a,b],[a+w,b],[a+w,b+h],[a,b+h]], c, al); }
  dot(a,b,r,c = 'ink',st) { const x = this.c; x.beginPath(); x.arc(a,b,Math.max(r,.1),0,7); if (c) { x.fillStyle = this.col(c); x.fill(); } if (st) { x.strokeStyle = this.col(st); x.lineWidth = 2; x.stroke(); } }
  ring(a,b,r,c = 'rule',w = 1.5,dash = []) { const x = this.c; x.beginPath(); x.arc(a,b,Math.max(r,.1),0,7); x.strokeStyle = this.col(c); x.lineWidth = w; x.setLineDash(dash); x.stroke(); x.setLineDash([]); }
  text(s,a,b,o = {}) { const x = this.c; x.font = `${o.b ? 700 : 600} ${o.s || 14}px Figtree,"Segoe UI",sans-serif`; x.textAlign = o.a || 'left'; x.textBaseline = o.v || 'middle';
    const w = x.measureText(s).width, l = o.a === 'center' ? a-w/2 : o.a === 'right' ? a-w : a; if (l < 3) a += 3-l; if (l+w > this.W-3) a -= l+w-this.W+3;
    if (o.h !== 0) { x.strokeStyle = COL.bg; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeText(s,a,b); } x.fillStyle = this.col(o.c || 'ink'); x.fillText(s,a,b); }
  arrow(a,b,dx,dy,c,label,o = {}) { const L = Math.hypot(dx,dy); if (L < 2) return; const u = dx/L, v = dy/L, h = Math.min(11, L*.6), x2 = a+dx, y2 = b+dy;
    this.line([[a,b],[x2-u*h*.8,y2-v*h*.8]], c, o.w || 3.5, o.dash); this.poly([[x2,y2],[x2-u*h-v*h*.55,y2-v*h+u*h*.55],[x2-u*h+v*h*.55,y2-v*h-u*h*.55]], c);
    if (label) this.text(label, x2+u*10+(o.dx||0), y2+v*13+(o.dy||0), {a: u > .35 ? 'left' : u < -.35 ? 'right' : 'center', b:1}); }
  spring(x1,y1,x2,y2,n = 9,w = 8) { const L = Math.hypot(x2-x1,y2-y1), u = (x2-x1)/L, v = (y2-y1)/L, p = [[x1,y1]]; for (let i = 0; i <= n*2; i++) { const f = .1+.8*i/(n*2), s = i%2 ? w : -w; p.push([x1+u*L*f-v*s, y1+v*L*f+u*s]); } p.push([x2,y2]); this.line(p,'ink',2); }
  static ticks(a,b,n) { const r = (b-a)/n, m = 10**Math.floor(Math.log10(r)), k = r/m, st = (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10)*m, o = []; for (let t = Math.ceil(a/st-1e-9)*st; t <= b+st*1e-6; t += st) o.push(Math.abs(t) < st*1e-6 ? 0 : t); return o; }
  plot(r, o) {
    const [x0,y0,w,h] = r, l = x0+56, t = y0+(o.title ? 46 : 30), R = x0+w-(o.pad ?? 26), B = y0+h-44, [xa,xb,xn] = o.x, [ya,yb,yn] = o.y;
    const X = v => l+(v-xa)/(xb-xa)*(R-l), Y = v => B-(v-ya)/(yb-ya)*(B-t), c = this.c;
    if (o.title) this.text(o.title, l, y0+14, {b:1,s:15});
    for (const v of G.ticks(ya,yb,h < 200 ? 3 : 5)) { this.line([[l,Y(v)],[R,Y(v)]],'rule',1); this.text(+v.toPrecision(3)+'', l-7, Y(v), {a:'right',s:13,c:'soft'}); }
    for (const v of G.ticks(xa,xb,Math.max(3,Math.min(7,(R-l)/60)))) { this.line([[X(v),B],[X(v),B+4]],'soft',1); this.text(+v.toPrecision(3)+'', X(v), B+14, {a:'center',s:13,c:'soft'}); }
    this.line([[l,Y(Math.max(ya,Math.min(yb,0)))],[R,Y(Math.max(ya,Math.min(yb,0)))]],'soft',1.5); this.line([[l,t],[l,B]],'soft',1.5);
    this.text(yn, l-2, t-14, {s:14}); this.text(xn, R, B+32, {a:'right',s:14});
    c.save(); c.beginPath(); c.rect(l-6,t-6,R-l+12,B-t+12); c.clip();
    for (const s of o.s) { const lo = Math.max(xa, s.from ?? xa), hi = Math.min(xb, s.to ?? xb); let p = s.p;
      if (s.f) { p = []; if (hi > lo) for (let i = 0; i <= 160; i++) { const v = lo+(hi-lo)*i/160; p.push([v,s.f(v)]); } }
      const q = p.filter(k => isFinite(k[1])).map(k => [X(k[0]),Y(k[1])]); s._ = p;
      if (s.fill && q.length > 1) this.poly([[q[0][0],Y(0)],...q,[q[q.length-1][0],Y(0)]], s.c, .2);
      if (s.pts) q.forEach(k => this.dot(k[0],k[1],4.5,s.c,'bg')); else if (q.length > 1) this.line(q, s.c, s.w || 2.5, s.dash); }
    c.restore();
    for (const s of o.s) if (s.n && s._.length) { const k = s._[Math.min(s._.length-1, Math.floor(s._.length*(s.at ?? .8)))]; if (isFinite(k[1])) { const yy = Math.max(t+4,Math.min(B-8,Y(k[1])+(s.dy ?? -13))); this.dot(X(k[0])+(s.dx||0)-9,yy,4,s.c); this.text(s.n, X(k[0])+(s.dx||0), yy, {s:14}); } }
    for (const d of o.dot || []) if (d[0] >= xa-1e-9 && d[0] <= xb*1.0001) this.dot(X(d[0]),Math.max(t,Math.min(B,Y(d[1]))),6,d[2] || 'ink','bg');
    this.plots.push({l,t,R,B,xa,xb,ya,yb,Y,s:o.s,xn});
    return {X,Y,l,t,R,B};
  }
  cross(mx,my) { const p = this.plots.find(p => mx >= p.l && mx <= p.R && my >= p.t && my <= p.B); if (!p) return; const v = p.xa+(mx-p.l)/(p.R-p.l)*(p.xb-p.xa); this.line([[mx,p.t],[mx,p.B]],'soft',1);
    const rows = [`${p.xn.split(' / ')[0]} = ${sf(v)}`]; for (const s of p.s) { let y; if (s.f && v >= (s.from ?? -1e99) && v <= (s.to ?? 1e99)) y = s.f(v); else if (s.p && s._.length > 1 && !s.pts) { const j = s._.findIndex(k => k[0] >= v); if (j > 0) y = s._[j][1]; } if (y !== undefined && isFinite(y)) { this.dot(mx,p.Y(y),4,s.c); rows.push(`${s.n || p.yn || 'y'}: ${sf(y)}`); } }
    const wd = 8+Math.max(...rows.map(r => r.length))*7.6, bx = mx+wd+14 > p.R ? mx-wd-10 : mx+10; this.rect(bx,p.t+4,wd,rows.length*18+6,'bg',.94); rows.forEach((r,i) => this.text(r,bx+6,p.t+16+i*18,{s:14,h:0})); }
}

// text with subscripts on the canvas: W_x or F_{net}
const rich = (g,s,x,y,o = {}) => { const z = o.s || 15, c = g.c, parts = s.split(/(_\{[^}]*\}|_.)/).filter(Boolean).map(p => p[0] === '_' ? [p[1] === '{' ? p.slice(2,-1) : p[1],z*.72,z*.28] : [p,z,0]); const wd = parts.map(([t,q]) => { c.font = `${o.b ? 700 : 600} ${q}px Figtree,"Segoe UI",sans-serif`; return c.measureText(t).width; }), W = wd.reduce((a,b) => a+b,0); let X = o.a === 'center' ? x-W/2 : o.a === 'right' ? x-W : x; X = Math.max(3,Math.min(g.W-W-4,X)); parts.forEach(([t,q,d],i) => { g.text(t,X,y+d,{s:q,b:o.b,c:o.c,h:o.h}); X += wd[i]; }); };
// a signed value: + means to the right
const pm = x => (x > 1e-9 ? '+' : '')+sf(Math.abs(x) < 1e-9 ? 0 : x);
// one named vector: the name stands at the tip, or “name = 0” when the vector is zero
const vec = (g,x,y,dx,dy,c,t,o = {}) => { const L = Math.hypot(dx,dy), s = o.s || 15; if (L < 4) { rich(g,t+' = 0',x,y,{a:o.a || 'left',b:1,s:s-1,c,h:o.h}); return; } g.arrow(x,y,dx,dy,c,''); const u = dx/L, v = dy/L; rich(g,t,x+dx+u*8,y+dy+v*13,{a:u > .4 ? 'left' : u < -.4 ? 'right' : 'center',b:1,s,c,h:o.h}); };
// velocity, acceleration and net force side by side. rows: [length, colour, name]; right (or down) is positive
const rowsH = (g,x,y,rows,gap = 19) => rows.forEach(([l,c,t],i) => vec(g,x,y-i*gap,l,0,c,t));
const colsV = (g,x,y,rows,gap = 32) => { const f = rows.find(r => Math.abs(r[0]) >= 4), d = f && f[0] > 0 ? -1 : 1; let z = 0; rows.forEach(([l,c,t],i) => { if (Math.abs(l) >= 4) vec(g,x+i*gap,y,0,l,c,t); else rich(g,t+' = 0',x+gap,y+(f ? d*(16+19*z++) : 19*(z++)-14),{a:'center',b:1,s:14,c}); }); };
const lim = (x,m) => Math.max(-m,Math.min(m,x));
// equations of the lines, written in a corner of the graph p
const eqs = (g,p,rows,o = {}) => rows.forEach(([t,c],i) => rich(g,t,o.left ? p.l+10 : p.R-4,o.low ? p.B-12-19*(rows.length-1-i) : p.t+(o.dy ?? 9)+19*i,{a:o.left ? 'left' : 'right',b:1,s:p.R-p.l < 300 ? 13 : 15,c}));

// distance of the letter θ from the corner of an angle: far enough out to fit between the sides
const clampR = q => Math.max(35,Math.min(62,q));

// Free-body diagrams. spec: {b:[{t:title, f:[[Fx,Fy,label,colour,{dash,off}]]}], n:[lines]}; forces in newtons, up is positive
function drawFBD(g, spec) {
  const n = spec.b.length, cw = g.W/n, top = spec.b.some(b => b.t) ? 26 : 8, H = g.H-top-(spec.n || []).length*21-6, cy0 = top+H/2, S = g.W < 420 ? 13.5 : 15, c = g.c;
  const max = Math.max(...spec.b.flatMap(b => b.f.map(f => Math.hypot(f[0],f[1]))),1e-9);
  const wd = (s,z) => { let w = 0; for (const p of s.split(/(_\{[^}]*\}|_.)/).filter(Boolean)) { const sub = p[0] === '_'; c.font = `700 ${sub ? z*.72 : z}px Figtree,"Segoe UI",sans-serif`; w += c.measureText(sub ? (p[1] === '{' ? p.slice(2,-1) : p[1]) : p).width; } return w; };
  spec.b.forEach((b,i) => { const x0 = i*cw, cx = x0+cw/2; let up = 0, dn = 0; for (const f of b.f) { up = Math.max(up,f[1]); dn = Math.max(dn,-f[1]); }
    const side = Math.max(...b.f.map(f => Math.abs(f[0])),1e-9), k = Math.min((H-46)/Math.max(up+dn,1e-9),cw*(n > 1 ? .25 : .27)/side,(b.cap || 96)/max), cy = cy0+(up-dn)*k/2;
    if (b.t) rich(g,b.t,cx,14,{a:'center',b:1,s:14}); g.rect(cx-13,cy-13,26,26,'rule');
    const A = b.f.map(f => { let dx = f[0]*k, dy = -f[1]*k; const L = Math.hypot(dx,dy), m = L < 1e-6 ? 0 : L < 14 ? 14/L : 1; return {x:cx+((f[4] || {}).off || 0),y:cy,dx:dx*m,dy:dy*m,f}; }).filter(a => Math.hypot(a.dx,a.dy) > 1);
    for (const a of A) if ((a.f[4] || {}).dash) g.arrow(a.x,a.y,a.dx,a.dy,a.f[3],'',{dash:[6,4],w:2.5}); for (const a of A) if (!(a.f[4] || {}).dash) g.arrow(a.x,a.y,a.dx,a.dy,a.f[3],''); let th = null; if (b.ang) { const x = g.c, h = b.ang/2, q = clampR(12/Math.sin(h)), tx = cx+q*Math.cos(h), ty = cy-q*Math.sin(h); g.line([[cx,cy],[cx+70,cy]],'soft',1.5,[3,4]); x.beginPath(); x.arc(cx,cy,24,-b.ang,0); x.strokeStyle = COL.ink; x.lineWidth = 2; x.stroke(); g.text('θ',tx,ty,{a:'center',b:1,s:14}); th = [tx-7,ty-9,14,18]; } g.dot(cx,cy,4,'ink');
    // each label takes the free place nearest to its arrow tip
    const used = th ? [th] : [], hit = (r,q) => Math.max(0,Math.min(r[0]+r[2],q[0]+q[2])-Math.max(r[0],q[0]))*Math.max(0,Math.min(r[1]+r[3],q[1]+q[3])-Math.max(r[1],q[1]));
    for (const a of A) { const w = wd(a.f[2],S), h = 18, X = a.x+a.dx, Y = a.y+a.dy; let best = null; for (const [ox,oy,cost] of [[9,-h/2,0],[-w-9,-h/2,0],[9,-h-3,6],[-w-9,-h-3,6],[9,4,6],[-w-9,4,6],[-w/2,-h-7,4],[-w/2,8,4],[9,14,16],[-w-9,14,16],[9,-h-14,16],[-w-9,-h-14,16]]) { const r = [X+ox,Y+oy,w,h]; let q = cost; const lo = x0+3, hi = x0+cw-3; q += 40*(Math.max(0,lo-r[0])+Math.max(0,r[0]+w-hi)+Math.max(0,top-6-r[1])+Math.max(0,r[1]+h-(top+H+6))); for (const u of used) q += 3*hit(r,u); for (const z of A) for (let m = 0; m <= 12; m++) { const px = z.x+z.dx*m/12, py = z.y+z.dy*m/12; if (px > r[0]-2 && px < r[0]+w+2 && py > r[1] && py < r[1]+h) q += 30; } if (hit(r,[cx-13,cy-13,26,26])) q += 30; if ((ox > 0) !== (a.dx >= -1)) q += 3; if (!best || q < best[0]) best = [q,r]; }
      used.push(best[1]); rich(g,a.f[2],best[1][0],best[1][1]+h/2,{b:1,s:S,c:a.f[3]}); } });
  (spec.n || []).forEach((s,i) => rich(g,s,12,g.H-8-21*(spec.n.length-1-i)-4,{b:1,s:S}));
}

/* ---------- simulation runner ---------- */
let live = null;
const BUT = [['play','Play','M4 1L15 8L4 15z'],['pause','Pause','M4 1H8V15H4zM11 1H15V15H11z'],['back','Backward','M14 1L5 8L14 15zM2 1H5V15H2z'],['fwd','Forward','M4 1L13 8L4 15zM13 1H16V15H13z'],['reset','Reset','M9 2a6 6 0 1 0 6 6h-2.4a3.6 3.6 0 1 1-3.6-3.6V7l4.5-3.6L9 0z']];
// Time runs in fixed ticks. Each tick saves the state, so Backward can restore it exactly.
const TICK = 1/60, JUMP = 6, KEEP = 7200;
function mountSim(id, host) {
  const S = SIMS[id], n = NODES[id], s = {t:0};
  host.innerHTML = `<canvas role="img" aria-label="Simulation: ${n.t}"></canvas>${S.forms ? `<div class="phys">${S.fbd ? `<section><h4>${S.fbt || 'Free-body diagram'}</h4><canvas class="fbd" role="img" aria-label="${S.fbt || 'Free-body diagram'} with formulas"></canvas></section>` : ''}<section><h4>Formulas</h4><div class="forms${S.fbd ? '' : ' cols'}"></div></section></div>` : ''}<div class="read" aria-live="off"></div><div class="ctl">
    ${(S.sel || []).map(([k,lab,o]) => `<div class="seg" role="group" aria-label="${lab}">${o.map((x,i) => `<button data-k="${k}" data-i="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>`).join('')}
    ${(S.ctl || []).map(([k,lab,a,b,st,v,u,sg]) => `<label for="s-${k}">${lab}<output id="o-${k}"></output><input type="range" id="s-${k}" min="${a}" max="${b}" step="${st}" value="${v}">${sg ? '<span class="ends"><span>← negative</span><span>0</span><span>positive →</span></span>' : ''}</label>`).join('')}
    ${(S.chk || []).map(([k,lab,v]) => `<label class="chk"><input type="checkbox" id="s-${k}" ${v ? 'checked' : ''}>${lab}</label>`).join('')}
    <div class="run" role="group" aria-label="Simulation controls">${BUT.map(([k,t,d]) => `<button class="btn alt" data-run="${k}"><svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>${t}</button>`).join('')}</div>${S.step ? '' : `<p class="hint">Play, Forward and Backward move the “${S.ctl.find(c => c[0] === S.sweep)[1]}” slider.</p>`}</div>`;
  const cv = host.querySelector('canvas'), ctx = cv.getContext('2d'), cf = host.querySelector('.fbd'), $ = q => host.querySelector(q);
  let shown = '', on = false, last = 0, acc = 0, raf = 0, mouse = null, ended = false, fresh = true, past = [], pos = 0, hold = 0, held = false;
  for (const [k] of S.sel || []) s[k] = 0;
  const pull = () => { for (const [k,,,,st,,u,sg] of S.ctl || []) { s[k] = +$('#s-'+k).value; $('#o-'+k).textContent = (sg && s[k] > 0 ? '+' : '')+s[k].toFixed((String(st).split('.')[1] || '').length).replace('-','−')+(u ? ' '+u : ''); } for (const [k] of S.chk || []) s[k] = $('#s-'+k).checked; };
  const reset = () => { pull(); s.t = 0; ended = false; fresh = true; past = []; S.init && S.init(s); };
  const paint = () => { const fit = S.fit && getComputedStyle(host).display === 'grid', W = fit ? cv.clientWidth : host.clientWidth; if (!W) return; const wide = W > 560, H = fit ? cv.clientHeight : wide ? (S.h || 350) : (S.hn || 600), d = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W*d) || cv.height !== Math.round(H*d)) { cv.width = Math.round(W*d); cv.height = Math.round(H*d); } cv.style.height = fit ? '' : H+'px';
    ctx.setTransform(d,0,0,d,0,0); ctx.fillStyle = COL.bg; ctx.fillRect(0,0,W,H); const g = new G(ctx,W,H); S.draw(g,s); if (mouse) g.cross(...mouse);
    if (cf) { const w = cf.clientWidth, h = fit ? cf.clientHeight : S.fh || 230, x = cf.getContext('2d'); if (cf.width !== Math.round(w*d) || cf.height !== Math.round(h*d)) { cf.width = Math.round(w*d); cf.height = Math.round(h*d); } cf.style.height = fit ? '' : h+'px'; x.setTransform(d,0,0,d,0,0); x.fillStyle = COL.bg; x.fillRect(0,0,w,h); const spec = S.fbd(s); if (fit && h < 240 && spec.n) spec.n = spec.n.slice(1); drawFBD(new G(x,w,h),spec); }
    if (S.forms) { const f = S.forms(s).map(([a,b]) => `<div><span>${a}</span><span>${T('$'+b+'$')}</span></div>`).join(''); if (f !== shown) $('.forms').innerHTML = shown = f; }
    $('.read').innerHTML = S.read(s).map(([a,b,f]) => `<div>${a}${f ? `<span class="fm">${T('$'+f+'$')}</span>` : ''}<b>${b}</b></div>`).join(''); };
  const label = () => { const off = {play:on, pause:!on, back:S.step ? !past.length : sw && +sw.value <= +sw.min, fwd:S.step ? ended : sw && +sw.value >= +sw.max}; host.querySelectorAll('[data-run]').forEach(b => { b.setAttribute('aria-disabled', !!off[b.dataset.run]); b.classList.toggle('now', b.dataset.run === (on ? 'pause' : 'play')); }); };
  // simulations with no clock: the buttons sweep one slider instead
  const sw = S.step ? null : $('#s-'+S.sweep), home = sw && sw.value, slide = v => { pos = Math.max(+sw.min,Math.min(+sw.max,v)); sw.value = pos; pull(); S.init && S.init(s); };
  const begin = () => { if (fresh) { reset(); S.step(s,0); fresh = false; } };
  const tick = () => { const snap = {...s}, len = {}; for (const k in s) if (Array.isArray(s[k])) len[k] = s[k].length; past.push([snap,len]); if (past.length > KEEP) past.shift(); if (S.step(s,TICK)) ended = true; return ended; };
  const undo = () => { const p = past.pop(); if (!p) return; for (const k in s) if (!(k in p[0])) delete s[k]; Object.assign(s,p[0]); for (const k in p[1]) s[k].length = p[1][k]; ended = false; pull(); };
  const loop = now => { if (!on) return; const dt = Math.min(.1,(now-last)/1000); last = now;
    if (S.step) { acc += dt; while (acc >= TICK && on) { acc -= TICK; if (tick()) on = false; } } else { slide(pos+(sw.max-sw.min)*dt/8); if (pos >= +sw.max) on = false; }
    paint(); if (on) raf = requestAnimationFrame(loop); else label(); };
  const play = () => { if (on) return; if (S.step) { if (ended) reset(); begin(); } else pos = +sw.value >= +sw.max ? +sw.min : +sw.value; on = true; acc = 0; label(); last = performance.now(); raf = requestAnimationFrame(loop); };
  const stop = () => { on = false; cancelAnimationFrame(raf); label(); };
  const move = d => { stop(); if (S.step) { if (fresh) { begin(); if (d < 0) { label(); paint(); return; } } for (let i = 0; i < JUMP; i++) { if (d < 0) undo(); else if (!ended) tick(); } } else slide(+sw.value+d*sw.step*Math.max(1,Math.round((sw.max-sw.min)/40/sw.step))); label(); paint(); };
  const act = k => { if (k === 'play') play(); else if (k === 'pause') stop(); else if (k === 'fwd') move(1); else if (k === 'back') move(-1); else { stop(); if (S.step) { reset(); begin(); } else slide(home); label(); paint(); } };
  host.addEventListener('input', e => { if (e.target.id.startsWith('s-')) { if (sw) { if (e.target === sw) stop(); pull(); S.init && S.init(s); } else if (S.keep) { pull(); S.keep(s); } else { stop(); reset(); } label(); paint(); } });
  // hold Forward or Backward to keep moving
  const letGo = () => { clearInterval(hold); hold = 0; };
  host.addEventListener('pointerdown', e => { const b = e.target.closest('[data-run=fwd],[data-run=back]'); letGo(); held = false; if (!b) return; const t0 = Date.now(); hold = setInterval(() => { if (Date.now()-t0 > 400) { held = true; act(b.dataset.run); } },80); });
  for (const n of ['pointerup','pointercancel']) addEventListener(n,letGo);
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.run) { if (held) held = false; else act(b.dataset.run); if (S.fit && b.dataset.run === 'play' && host.offsetHeight < innerHeight-70) { const r = host.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) host.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); } } else if (b.dataset.k) { stop(); s[b.dataset.k] = +b.dataset.i; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); reset(); label(); paint(); } });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = [e.clientX-r.left, e.clientY-r.top]; if (!on) paint(); });
  cv.addEventListener('pointerleave', () => { mouse = null; if (!on) paint(); });
  const ro = new ResizeObserver(paint); ro.observe(host); if (S.fit) { ro.observe(cv); if (cf) ro.observe(cf); host.classList.add('fit'); }
  reset(); label(); paint();
  live = {act, info: () => ({on, ended, n:past.length}), play, stop, paint, s, S, reset, kill() { letGo(); for (const n of ['pointerup','pointercancel']) removeEventListener(n,letGo); stop(); ro.disconnect(); live = null; }};
  return live;
}
