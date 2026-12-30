// Nine simulations, one for each problem except the crash (sim-crash.js). SI units inside.
const g0 = 9.8, clamp = (x,a,b) => Math.max(a,Math.min(b,x));
// a standing person: x = middle, y = feet, h = height in pixels
const person = (g,x,y,h,c = 'qx') => { const u = h/100; g.dot(x,y-88*u,12*u,'#8a5a3c'); g.poly([[x-17*u,y-72*u],[x+17*u,y-72*u],[x+20*u,y-34*u],[x+12*u,y-34*u],[x+12*u,y],[x+2*u,y],[x,y-30*u],[x-2*u,y],[x-12*u,y],[x-12*u,y-34*u],[x-20*u,y-34*u]],c); };
const head = (g,s) => g.text(s,12,20,{b:1,s:16});

/* ---------- lift ---------- */
sim('a2-lift',{h:500,hn:760,
 ctl:[['m','Mass of the student, m',40,100,1,60,'kg'],['a','Acceleration at the start, a',-2,2,.1,1.2,'m/s²',1],['t1','Time to speed up, and to slow down, t<sub>1</sub>',1,4,.1,2.5,'s'],['t2','Time at steady speed, t<sub>2</sub>',0,8,.1,5.5,'s']],
 init(s){ s.dir = Math.sign(s.a); s.A = Math.abs(s.a); s.vm = s.A*s.t1; s.end = 2*s.t1+s.t2; },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt); return s.t >= s.end; },
 acc:(s,t) => t >= s.end || t <= 0 ? 0 : t < s.t1 ? s.a : t < s.t1+s.t2 ? 0 : -s.a,
 vel:(s,t) => s.dir*(t < s.t1 ? s.A*t : t < s.t1+s.t2 ? s.vm : Math.max(0,s.A*(s.end-t))),
 pos:(s,t) => s.dir*(t < s.t1 ? s.A*t*t/2 : t < s.t1+s.t2 ? s.vm*(s.t1/2+t-s.t1) : s.vm*(s.t1+s.t2)-s.A*(s.end-t)**2/2),
 draw(g,s){ const t = s.t, a = this.acc(s,t), y = this.pos(s,t), v = this.vel(s,t), W = s.m*g0, N = s.m*(g0+a), [,,w,h] = g.L, k = 42, cx = w*.36, cy = h*.56, X = cx-62;
  for (let f = Math.ceil((y-7)/3); f <= (y+7)/3; f++) { const fy = cy+63-(f*3-y)*k; if (fy > 34 && fy < h) { g.line([[X-34,fy],[X,fy]],'soft',2); g.line([[X+124,fy],[X+148,fy]],'soft',2); g.text(f ? (f > 0 ? '+' : '−')+Math.abs(f) : 'start',X-38,fy,{a:'right',s:14,c:'soft'}); } }
  g.line([[X-2,34],[X-2,h]],'ink',3); g.line([[X+126,34],[X+126,h]],'ink',3); g.line([[cx,34],[cx,cy-63]],'soft',3);
  g.rect(X+3,cy-63,118,126,'ink'); g.rect(X+9,cy-57,106,114,'map'); g.rect(cx-24,cy+49,48,8,'ink'); person(g,cx,cy+49,84);
  const ax = Math.min(w-84,cx+w*.36-14); colsV(g,ax,cy,[[-lim(v*11,100),'qv','v'],[-a*38,'qa','a'],[-lim(s.m*a*.52,100),'qp','F_{net}']],34);
  g.rect(cx-52,cy+72,104,32,'#161616'); g.text(Math.round(N)+' N',cx,cy+89,{a:'center',b:1,s:19,h:0,c:'#ffd43b'});
  head(g,t <= 0 ? 'At rest' : t >= s.end ? 'At rest again' : t < s.t1 ? 'Speeding up' : t < s.t1+s.t2 ? 'Steady speed' : 'Slowing down');
  const [rx,ry,rw,rh] = g.R, E = s.end; const p = g.plot([rx,ry,rw,rh/2],{title:'Velocity, up is positive',x:[0,E,'time / s'],y:s.dir < 0 ? [-Math.max(1,s.vm*1.4),0,'velocity / m s⁻¹'] : [0,Math.max(1,s.vm*1.4),'velocity / m s⁻¹'],s:[{f:x => this.vel(s,x),to:t,c:'qv',w:3,fill:1}],dot:[[t,v,'qv']]}); eqs(g,p,[['v = u + at','qv']],{low:s.dir < 0});
  const hi = W+Math.max(12,s.m*s.A), F = x => s.m*(g0+this.acc(s,Math.max(1e-6,x))); const p2 = g.plot([rx,ry+rh/2,rw,rh/2],{title:'Reading of the scales',x:[0,E,'time / s'],y:[W-(hi-W)*1.7,W+(hi-W)*1.7,'force / N'],s:[{f:() => W,c:'qt',dash:[5,5],w:2},{f:F,to:t,c:'qp',w:3}],dot:[[t,N,'qp']]}); eqs(g,p2,[['N = m(g + a)','qp']]); eqs(g,p2,[['W = mg','qt']],{low:1}); },
 fbd(s){ const a = this.acc(s,s.t), W = s.m*g0; return {b:[{f:[[0,W+s.m*a,'N = m(g + a)','qp'],[0,-W,'W = mg','qt']]}],n:['F_{net} = N − W = '+pm(s.m*a)+' N']}; },
 forms:() => [['weight','W = mg'],['net force, up is +','F_{text{net}} = N - W'],['second law','F_{text{net}} = ma'],['so','N = m(g + a)'],['velocity','v = u + at'],['height','h = text{area under } v–t']],
 read(s){ const a = this.acc(s,s.t); return [['Scales show',Math.round(s.m*(g0+a))+' N','N = m(g + a)'],['Weight',Math.round(s.m*g0)+' N','W = mg'],['Net force',pm(s.m*a)+' N','F_{text{net}} = N - W'],['Acceleration',pm(a)+' m/s²','a = F_{text{net}} / m'],['Velocity',pm(this.vel(s,s.t))+' m/s','v = u + at'],['Height change',pm(this.pos(s,s.t))+' m','h = text{area under } v–t']]; }
});

/* ---------- sled ---------- */
sim('a2-sled',{h:500,hn:796,
 ctl:[['m1','Sled and rider, m<sub>1</sub>',20,150,1,80,'kg'],['m2','Hanging mass, m<sub>2</sub>',1,60,.1,20,'kg'],['mu','Dynamic friction, μ<sub>d</sub>',0,.2,.01,0,'']],
 init(s){ const f = s.mu*s.m1*g0, W = s.m2*g0; s.a = Math.max(0,(W-f)/(s.m1+s.m2)); s.f = Math.min(f,W); s.T = s.a ? s.m1*s.a+f : W; s.end = s.a ? Math.sqrt(18/s.a) : 2; },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt); return s.t >= s.end; },
 draw(g,s){ const w = g.wide ? g.W*.54 : g.W, h = g.wide ? g.H : 436, k = Math.min(w/14.6,(h-156)/11.6), x = s.a*s.t*s.t/2, v = s.a*s.t, ex = 12.2*k, y = 130, W = s.m2*g0, u = 74/W, hy = y+(1+x)*k+6;
  g.rect(0,y,ex,h-y,'rule'); g.rect(0,y,ex,7,'qx',.35);
  const sx = (2.7+x)*k; g.line([[sx,y-12],[ex+4,y-12]],'ink',2.5); g.line([[ex+15,y],[ex+15,hy]],'ink',2.5); g.dot(ex+4,y,11,'ink'); g.dot(ex+4,y,4,'bg');
  g.line([[sx-2.2*k,y-2],[sx,y-2]],'qf',4); g.line([[sx-2.1*k,y-13],[sx-.1*k,y-13]],'qf',5); person(g,sx-1.1*k,y-14,Math.max(30,1.25*k)); 
  const b = 13+s.m2*.18; g.rect(ex+15-b,hy,2*b,2*b,'ink');
  const F1 = s.T-s.f, F2 = W-s.T, kf = 74/Math.max(F1,F2,1), va = [lim(v*9,74),'qv','v'], aa = [lim(s.a*16,74),'qa','a'];
  rowsH(g,sx+8,y-28,[va,aa,[s.a ? F1*kf : 0,'qp','F_{net 1}']]); if (s.a) colsV(g,ex+15-b-92,hy+b,[[F2*kf,'qp','F_{net 2}'],aa,va],34);
  g.line([[2.7*k,y+40],[2.7*k,y+54]],'soft',1.5); g.line([[2.7*k,y+47],[ex-8,y+47]],'soft',1.5); g.line([[ex-8,y+40],[ex-8,y+54]],'soft',1.5); g.text('9.0 m',(2.7*k+ex-8)/2,y+47,{a:'center',b:1});
  head(g,!s.a ? 'The pull is too small: the sled stays at rest' : s.t >= s.end ? 'At the edge: '+sf(v)+' m/s' : s.t ? 'The two bodies speed up together' : 'Held at rest');
  const p = g.plot(g.wide ? [w,24,g.W-w,g.H-34] : [0,h+8,g.W,g.H-h-14],{title:'Speed of the sled and of the hanging mass',x:[0,s.end,'time / s'],y:[0,Math.max(4,s.a*s.end*1.3),'speed / m s⁻¹'],s:[{f:() => 3,c:'qf',dash:[6,5],w:2,n:'greatest safe speed',at:.12},{f:q => s.a*q,to:s.t,c:'qv',w:3.5}],dot:[[s.t,v,'qv']]}); eqs(g,p,[['v = at','qv']],{low:1}); },
 fbd(s){ const N = s.m1*g0, W = s.m2*g0; return {b:[{t:'Sled and rider',f:[[0,N,'N = m_1g','qp'],[0,-N,'W_1 = m_1g','qt'],[s.T,0,'T','qp'],[-s.f,0,s.a ? 'f = μ_dN' : 'f = T','qf']]},{t:'Hanging mass',f:[[0,s.T,'T','qp'],[0,-W,'W_2 = m_2g','qt']]}],n:['F_{net 1} = T − f = '+sf(s.T-s.f)+' N','F_{net 2} = W_2 − T = '+sf(W-s.T)+' N']}; },
 forms:s => s.a ? [['whole system','m_2g - f = (m_1 + m_2)a'],['friction','f = μ_d N = μ_d m_1 g'],['so','a = frac{m_2g - f}{m_1 + m_2}'],['sled alone','T - f = m_1a'],['so','T = m_1a + f'],['speed','v = at text{  and  }v^2 = 2as']] : [['at rest','a = 0'],['hanging mass','T = m_2g'],['sled','f = T'],['condition','m_2g ≤ μ_d m_1g']],
 read(s){ return [['Friction',sf(s.f)+' N',s.a ? 'f = μ_d m_1 g' : 'f = T'],['Acceleration',sf(s.a)+' m/s²','a = (m_2g - f) / (m_1 + m_2)'],['Tension',sf(s.T)+' N',s.a ? 'T = m_1a + f' : 'T = m_2g'],['Velocity',sf(s.a*s.t)+' m/s','v = at'],['To the edge',sf(9-s.a*s.t*s.t/2)+' m','9.0 - ½at^2']]; }
});

/* ---------- box in a truck ---------- */
sim('a2-truck',{h:560,hn:800,
 ctl:[['b','Deceleration of the truck, a<sub>truck</sub>',1,8,.1,3,'m/s²'],['mus','Static friction, μ<sub>s</sub>',.1,.9,.01,.4,''],['mud','Dynamic friction, μ<sub>d</sub>',.05,.8,.01,.3,''],['u','Starting velocity, u',5,30,1,20,'m/s'],['m','Mass of the box, m',5,200,5,50,'kg']],
 init(s){ s.md = Math.min(s.mud,s.mus); s.slip = s.b > s.mus*g0+1e-9; const c = s.md*g0; s.ts = s.u/s.b; s.tb = s.slip ? s.u/c : s.ts; s.hit = 0;
  const gap = t => this.pos(s,s.tb,c,t)-this.pos(s,s.ts,s.b,t); s.c = s.slip ? c : s.b;
  if (s.slip && gap(s.tb) > 2) { let a = 0, z = s.tb; for (let i = 0; i < 50; i++) { const m = (a+z)/2; gap(m) > 2 ? z = m : a = m; } s.hit = z; s.vh = Math.max(0,s.u-c*z)-Math.max(0,s.u-s.b*z); }
  s.end = Math.max(s.ts,s.hit || s.tb); },
 pos:(s,T,a,t) => { t = Math.min(t,T); return s.u*t-a*t*t/2; },
 vt:(s,t) => Math.max(0,s.u-s.b*t), vb(s,t){ return s.hit && t >= s.hit ? this.vt(s,t) : Math.max(0,s.u-s.c*t); },
 rel(s,t){ return !s.slip ? 0 : s.hit && t >= s.hit ? 2 : this.pos(s,s.tb,s.c,t)-this.pos(s,s.ts,s.b,t); },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt); return s.t >= s.end; },
 draw(g,s){ const t = s.t, W = g.W, r = this.rel(s,t), vt = this.vt(s,t), vb = this.vb(s,t), x = this.pos(s,s.ts,s.b,t), stop = this.pos(s,s.ts,s.b,s.ts), tl = g.wide ? 120 : 84, span = W-tl-30, y = 118;
  // truck: left end a, floor y, length L pixels, box moved by r of 2 m
  const truck = (a,y,L,H) => { const bed = L*.7, p = L*.1; g.rect(a,y,bed,H*.1,'ink'); g.line([[a+2,y],[a+2,y-H*.75],[a+bed,y-H*.75],[a+bed,y]],'ink',Math.max(2,L/90)); g.poly([[a+bed+L*.015,y+H*.1],[a+bed+L*.015,y-H*.7],[a+bed+L*.15,y-H*.7],[a+L*.91,y-H*.32],[a+L,y-H*.25],[a+L,y+H*.1]],'qf'); g.poly([[a+bed+L*.06,y-H*.6],[a+bed+L*.14,y-H*.6],[a+L*.875,y-H*.32],[a+bed+L*.06,y-H*.32]],'bg',.8);
    const R = H*.17; for (const f of [.13,.27,.84]) { g.dot(a+L*f,y+H*.16,R,'ink'); g.dot(a+L*f,y+H*.16,R*.4,'rule'); } const bw = L*.19, m = (bed-bw-p)/2; const bx = a+p+(bed-bw-p)*r/2; g.rect(bx,y-bw*.9,bw,bw*.9,'#c98a4b'); return [bx,bw,a+p,bed]; };
  g.text('Seen from the road',12,20,{b:1,s:16}); g.rect(0,y+12,W,16,'rule'); const [b1,w1] = truck(12+span*x/stop,y-6,tl,tl*.46); g.arrow(12+span*x/stop+tl*.5,46,vt*2.2,0,'qx',''); rich(g,vt > .3 ? 'v_{truck}' : 'v_{truck} = 0',12+span*x/stop+tl*.5+vt*2.2+8,46,{b:1,s:14,c:'qx'}); g.arrow(b1+w1/2,64,vb*2.2,0,'qv',''); rich(g,vb > .3 ? 'v_{box}' : 'v_{box} = 0',b1+w1/2+vb*2.2+8,64,{b:1,s:14,c:'qv'});
  const w = g.wide ? W*.5 : W, y0 = 172, yy = y0+(g.wide ? 232 : 186), L = w-40; g.text('Seen inside the truck',12,y0,{b:1,s:16});
  const [bx,bw,b0] = truck(16,yy,L,L*.42); if (r > .02) { g.line([[b0,yy-6],[bx,yy-6]],'soft',2,[4,4]); g.text(sf(r,2)+' m',Math.max(40,(b0+bx)/2),yy-20,{a:'center',b:1}); }
  const F = t >= s.end || vb <= 0 ? 0 : s.hit && t >= s.hit ? 0 : s.c; { const q = g.wide ? 8 : 4.5, yb = yy-bw*.9-13; rowsH(g,bx+bw/2,yb,[[-F*q,'qa','a_{box}'],[-F*q,'qp','F_{net}']],18); }
  g.text(!t ? 'Press Play: the driver brakes' : !s.slip ? 'The box does not slide' : s.hit && t >= s.hit ? 'The box hit the wall at '+sf(s.vh,2)+' m/s' : 'The box slides',16,yy+L*.42*.4+16,{b:1,s:16});
  const p = g.plot(g.wide ? [W*.5,y0-14,W*.5,g.H-y0+6] : [0,yy+100,W,g.H-yy-104],{title:'Velocities seen from the road',x:[0,s.end,'time / s'],y:[0,s.u*1.35,'velocity / m s⁻¹'],s:[{f:q => this.vt(s,q),to:t,c:'qx',w:4},{f:q => this.vb(s,q),to:t,c:'qv',w:2.5}],dot:[[t,vt,'qx'],[t,vb,'qv']]}); eqs(g,p,[['v_{truck} = u − a_{truck}t','qx'],['v_{box} = u − a_{box}t','qv']]); },
 fbt:'Free-body diagram of the box',
 fbd(s){ const W = s.m*g0, on = s.t < s.end && !(s.hit && s.t >= s.hit) && this.vb(s,s.t) > 0, f = on ? s.m*s.c : 0; return {b:[{f:[[0,W,'N = mg','qp'],[0,-W,'W = mg','qt'],[-f,0,s.slip ? 'f = μ_dN' : 'f = ma_{truck}','qf']]}],n:[f ? 'F_{net} = f = '+sf(f)+' N, backwards' : 'F_{net} = 0']}; },
 forms:s => [['level floor','N = mg'],['largest friction','f = μ_s N = μ_s mg'],['it holds up to','a = μ_s g'],...(s.slip ? [['sliding','f = μ_d N = ma_{text{box}}'],['so','a_{text{box}} = μ_d g'],['seen in the truck','a_{text{rel}} = a_{text{truck}} - a_{text{box}}'],['distance slid','s = ½a_{text{rel}}t^2']] : [['no sliding','a_{text{box}} = a_{text{truck}}'],['so','f = ma_{text{truck}} ≤ μ_s mg']])],
 read(s){ const t = s.t; return [['Limit without sliding',sf(s.mus*g0)+' m/s²','a = μ_s g'],['Deceleration of the box',sf(s.c)+' m/s²',s.slip ? 'a_{text{box}} = μ_d g' : 'a_{text{box}} = a_{text{truck}}'],['Friction on the box',sf(s.m*s.c)+' N',s.slip ? 'f = μ_d mg' : 'f = ma_{text{truck}}'],['Velocity of truck',sf(this.vt(s,t))+' m/s','u - a_{text{truck}}t'],['Velocity of box',sf(this.vb(s,t))+' m/s',s.hit && t >= s.hit ? 'v_{text{box}} = v_{text{truck}}' : 'u - a_{text{box}}t'],['Box slid',sf(this.rel(s,t))+' m',s.slip ? 's = ½a_{text{rel}}t^2' : 's = 0'],['Time of the hit',s.hit && t >= s.hit ? sf(s.hit)+' s' : 'no hit yet','t = sqrt{2s / a_{text{rel}}}']]; }
});

/* ---------- phone ---------- */
sim('a2-phone',{h:470,hn:740,
 ctl:[['h','Height of the fall, h',.2,2,.05,1.2,'m'],['v2','Velocity after the bounce, v<sub>2</sub>',0,3,.1,1.5,'m/s'],['tc','Contact time, Δt',1,12,.1,2,'ms'],['m','Mass of the phone, m',.1,.4,.01,.2,'kg']],
 init(s){ s.v1 = Math.sqrt(2*g0*s.h); s.vr = Math.min(s.v2,s.v1); s.dp = s.m*(s.v1+s.vr); s.pk = 2*s.dp/(s.tc/1000); s.tf = s.v1/g0; s.tr = Math.max(.15,s.vr/g0); s.end = s.tf+2.4+s.tr; },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt); return s.t >= s.end; },
 frac:s => clamp((s.t-s.tf)/2.4,0,1), F:(s,q) => s.pk*(q < .5 ? 2*q : 2-2*q), area:(s,q) => s.dp*(q < .5 ? 2*q*q : 1-2*(1-q)**2),
 draw(g,s){ const q = this.frac(s), [,,w,h] = g.wide ? [0,0,g.W*.42,g.H] : [0,0,g.W,300], fl = h-46, k = (fl-110)/2, broke = s.pk > 600 && q >= .5, r = Math.max(0,s.t-s.tf-2.4);
  const y = s.t < s.tf ? s.h-g0*s.t*s.t/2 : q < 1 ? 0 : Math.max(0,s.vr*r-g0*r*r/2), x = w*.5, b = fl-y*k, F = q > 0 && q < 1 ? this.F(s,q) : 0;
  g.rect(0,fl,w,46,'rule'); g.line([[0,fl],[w,fl]],'ink',3); g.line([[x-74,fl],[x-74,fl-s.h*k]],'soft',1.5); g.text(sf(s.h,3)+' m',x-80,fl-s.h*k/2,{a:'right',b:1});
  g.rect(x-22,b-80,44,80,'ink'); g.rect(x-17,b-72,34,62,'qx',.85); if (broke) { g.line([[x-4,b-10],[x-9,b-30],[x+3,b-42],[x-5,b-56],[x+6,b-72]],'#fff',2); g.line([[x+3,b-42],[x+17,b-36]],'#fff',2); g.line([[x-9,b-30],[x-17,b-34]],'#fff',2); }
  const v = s.t < s.tf ? -g0*s.t : q < 1 ? -s.v1+this.area(s,q)/s.m : y > 0 ? s.vr-g0*r : 0, air = s.t > 0 && (s.t < s.tf || y > 0), l = F ? -Math.min(150,F*.08) : air ? 32 : 0, yb = Math.min(b-40,fl-50);
  if (s.t && (Math.abs(v) > .3 || l)) { vec(g,x-46,yb,0,-v*14,'qv','v',{a:'right'}); vec(g,x+46,yb,0,l,'qp','F_{net}'); vec(g,x+90,yb,0,l,'qa','a'); } else if (s.t) g.text('v = 0',x-30,yb,{a:'right',b:1,c:'qv'}); if (F) g.text('Not to the scale of the fall',w-8,h-14,{a:'right',s:13,c:'soft',h:0});
  head(g,!s.t ? 'Before the fall' : s.t < s.tf ? 'Falling' : q < 1 ? 'Contact, in slow motion' : 'After the contact'); if (q >= .5) g.text(broke ? 'The screen breaks' : 'The screen survives',12,42,{b:1,s:16,c:broke ? 'qf' : 'ink'});
  const top = [1500,3000,8000,1e5].find(z => z > s.pk*1.04), P = z => z > s.tc ? 0 : this.F(s,z/s.tc);
  const pp = g.plot(g.wide ? [w,20,g.W-w,g.H-30] : [0,h+8,g.W,g.H-h-14],{title:'Resultant force during the contact',x:[0,12,'time / ms'],y:[0,top,'force / N'],s:[{f:() => 600,c:'qp',dash:[6,5],w:2,n:'screen breaks above this line',at:.42},...(q > 0 ? [{f:P,to:q*s.tc,c:'qf',w:3.5,fill:1}] : [])],dot:q > 0 && q < 1 ? [[q*s.tc,F,'qf']] : []}); eqs(g,pp,[['area = ½F_{max}Δt = Δp','qf']]); },
 fbd(s){ const q = this.frac(s), W = s.m*g0, F = q > 0 && q < 1 ? this.F(s,q) : 0, rest = q >= 1 && s.vr === 0, N = F ? F+W : rest || !s.t ? W : 0; return {b:[{f:[[0,N,s.t ? 'N' : 'support','qp'],[0,-W,'W = mg','qt']]}],n:F ? ['F_{net} = N − W = '+pm(F)+' N','W is too small to draw to scale here'] : N ? ['F_{net} = 0'] : ['In the air: F_{net} = −W = '+pm(-W)+' N']}; },
 forms:() => [['fall','mgh = ½mv_1^2'],['so','v_1 = sqrt{2gh}text{, downwards}'],['up is positive','Δp = m(v_2 - v_1)'],['impulse','½F_{text{max}}Δt = Δp'],['so','F_{text{max}} = frac{2Δp}{Δt}'],['second law','a = F_{text{net}} / m']],
 read(s){ const q = this.frac(s), h = s.t >= s.tf; return [['Velocity before contact',h ? pm(-s.v1)+' m/s' : '–','v_1 = -sqrt{2gh}'],['Velocity after contact',q >= 1 ? pm(s.vr)+' m/s' : '–','v_2 = v_1 + Δp / m'],['Impulse so far',sf(this.area(s,q))+' N s','Δp = text{area under } F–t'],['Greatest net force so far',q >= .5 ? sf(s.pk)+' N' : q > 0 ? sf(this.F(s,q))+' N' : '0 N','F_{text{max}} = 2Δp / Δt'],['Greatest acceleration',q >= .5 ? sf(s.pk/s.m)+' m/s²' : '–','a = F_{text{max}} / m']]; }
});

/* ---------- astronaut ---------- */
sim('a2-astronaut',{h:560,hn:800,
 sel:[['real','Playback speed',['10 × faster','Real time']]],
 ctl:[['m','Mass that is thrown, m',.5,10,.01,3,'kg'],['v','Speed of the throw, v',2,15,.05,8,'m/s']],
 init(s){ s.p = s.m*s.v; s.M = 120-s.m; s.va = s.p/s.M; s.ta = 15/s.va; s.end = Math.min(120,s.ta); },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt*(s.real ? 1 : 10)); return s.t >= s.end; },
 draw(g,s){ const t = s.t, W = g.W, on = t > 0, H = 210, k = W/25, d = 15-s.va*t, sh = 3.2*k, ax = sh+d*k+18, y = 120, late = t > 60;
  g.rect(0,0,W,H,'#10131c'); for (let i = 0; i < 46; i++) g.dot((i*197.3)%W,(i*83.7)%H,1+(i%3)*.4,'#fff');
  g.rect(0,y-56,sh-10,112,'#d9d9d5'); g.rect(sh-10,y-30,10,60,'#a9a9a4'); g.dot(sh*.42,y-20,12,'#338ced'); if (g.wide) g.text('ship',sh*.42,y+30,{a:'center',b:1,h:0,c:'#161616'});
  g.line([[sh,H-24],[ax-16,H-24]],'#ffd43b',2.5); g.text(sf(Math.max(0,d))+' m',Math.max(sh+34,(sh+ax-16)/2),H-40,{a:'center',b:1,h:0,c:'#ffd43b'});
  g.rect(ax-24,y-24,13,38,'#a9a9a4'); g.rect(ax-13,y-20,26,34,'#fff'); g.line([[ax-6,y+12],[ax-10,y+38]],'#fff',9); g.line([[ax+6,y+12],[ax+8,y+38]],'#fff',9); g.line([[ax+8,y-12],[ax+27,y-20]],'#fff',8); g.dot(ax,y-32,14,'#fff'); g.rect(ax-1,y-39,12,14,late ? '#d63031' : '#d99400');
  const tx0 = ax+30, tX = on ? sh+15*k+48+s.v*t*k : tx0; if (tX < W+30) { const z = 5+s.m*.9; g.rect(tX,y-24-z/2,24,z,'#f47230'); }
  if (on) { vec(g,ax-28,y-4,-Math.max(16,lim(s.va*90,80)),0,'#6db3ff','v_A',{h:0}); if (tX < W+30) vec(g,tX+26,y-24,s.v*(g.wide ? 5 : 2.5),0,'#ff9a5c','v',{h:0}); }
  rich(g,on ? 'a = 0,  F_{net} = 0' : 'v = 0,  a = 0,  F_{net} = 0',W-10,y+62,{a:'right',b:1,s:14,h:0,c:'#fff'});
  g.text(!on ? 'Before the throw: total momentum is zero' : d <= .001 ? 'Back at the ship after '+sf(s.ta)+' s' : late ? 'The oxygen has ended' : 'Constant velocity: no resultant force',12,20,{b:1,s:g.wide ? 17 : 15,h:0,c:late && d > .001 ? '#ff9c9c' : '#fff'});
  const w = g.wide ? W*.46 : W, by = H+30, c = w/2, hw = w/2-22, pm = Math.max(40,s.p*1.05), pw = on ? s.p/pm*hw : 0, sc = pm > 40.01 ? 1 : 1; g.text('Momentum',14,by,{b:1,s:15});
  g.rect(16,by+16,w-32,26,'panel'); g.rect(c-pw,by+16,pw,26,'qx'); g.rect(c,by+16,pw,26,'qf'); g.line([[c,by+10],[c,by+48]],'ink',2); rich(g,w > 470 ? 'astronaut: (M − m)v_A, to the left' : '(M − m)v_A, to the left',18,by+58,{s:g.wide ? 14 : 13}); g.text('tool: mv, to the right',w-18,by+58,{s:g.wide ? 14 : 13,a:'right'}); if (on) { const n = sf(s.p)+(g.wide ? ' kg m/s' : ''); g.text(n,c-10,by+29,{a:'right',b:1,s:14}); g.text(n,c+10,by+29,{b:1,s:14}); }
  const e1 = on ? s.M*s.va**2/2 : 0, e2 = on ? s.m*s.v**2/2 : 0, em = Math.max(150,e2*1.05), B = w-32; g.text('Kinetic energy',14,by+98,{b:1,s:15});
  [['astronaut: ½(M − m)v_A²',e1,'qx'],['tool: ½mv²',e2,'qf']].forEach(([n,e,col],i) => { const yy = by+114+i*46; g.rect(16,yy,B,20,'panel'); g.rect(16,yy,Math.max(on ? 2 : 0,B*e/em),20,col); rich(g,n+(on ? ' = '+sf(e)+' J' : ''),16,yy+32,{s:14}); });
  const pp = g.plot(g.wide ? [w,H+8,W-w,g.H-H-14] : [0,by+216,W,g.H-by-222],{title:'Distance to the ship',x:[0,Math.min(120,Math.max(90,s.end)),'time / s'],y:[0,16,'distance / m'],s:[{p:[[60,0],[60,16]],c:'qf',dash:[6,5],w:2,n:'oxygen ends',at:.9,dx:16,dy:0},{f:q => 15-s.va*q,to:t,c:'qx',w:3.5}],dot:[[t,d,'qx']]}); eqs(g,pp,[['distance = d − v_At','qx']],{dy:28}); },
 fbt:'Free-body diagram, during the throw',
 fbd(s){ return {b:[{t:'Astronaut',f:[[-1,0,'F_A = −F_T','qf']]},{t:'Tool',f:[[1,0,'F_T','qf']]}],n:['Third law: equal sizes, opposite directions',s.t > 0 ? 'After the throw no force acts: F_{net} = 0' : 'Before the throw: F_{net} = 0']}; },
 forms:() => [['before the throw','p = 0'],['after the throw','0 = mv - (M - m)v_A'],['so','v_A = frac{mv}{M - m}'],['time','t = d / v_A'],['kinetic energy','E_k = ½mv^2 + ½(M - m)v_A^2']],
 read(s){ const on = s.t > 0; return [['Momentum of the tool',on ? sf(s.p)+' kg m/s' : '0','p = mv'],['Speed of astronaut',(on ? sf(s.va) : '0')+' m/s','v_A = mv / (M - m)'],['Distance to ship',sf(Math.max(0,15-s.va*s.t))+' m','d - v_A t'],['Time to the ship',on ? sf(s.ta)+' s' : '–','t = d / v_A'],['Clock',sf(s.t)+' s'],['Oxygen left',Math.max(0,60-s.t).toFixed(1)+' s','60 - t']]; }
});

/* ---------- spinning wall ---------- */
sim('a2-wall',{h:430,hn:700,
 ctl:[['n','Rotation, n',5,35,.1,25,'per min'],['mu','Static friction, μ<sub>s</sub>',.2,.9,.01,.5,''],['R','Radius, r',2,5,.1,4,'m'],['m','Mass of the rider, m',30,120,1,60,'kg']],
 calc(s){ s.w = 2*Math.PI*s.n/60; s.N = s.m*s.w**2*s.R; s.max = s.mu*s.N; s.W = s.m*g0; s.slip = s.max < s.W-1e-6; }, init(s){ this.calc(s); s.th = 0; s.y = 0; s.vy = 0; }, keep(s){ this.calc(s); s.y = 0; s.vy = 0; },
 step(s,dt){ s.t += dt; s.th += s.w*dt; if (s.slip) { s.vy += (g0-s.max/s.m)*dt; s.y += s.vy*dt; if (s.y >= 1.8) { s.y = 1.8; return true; } } return s.t > 60; },
 draw(g,s){ const w = g.wide ? g.W*.3 : g.W*.46, H = g.wide ? g.H : 330, u = g.wide ? 23 : 14, k = (w/2-22)/5, cx = w/2, cy = H*.52, r = s.R*k, a = -s.th;
  g.ring(cx,cy,r+5,'ink',5); g.dot(cx,cy,3,'soft'); for (let i = 0; i < 6; i++) { const f = a+i*Math.PI/3; g.line([[cx+(r+2)*Math.cos(f),cy+(r+2)*Math.sin(f)],[cx+(r+10)*Math.cos(f),cy+(r+10)*Math.sin(f)]],'ink',4); }
  const px = cx+(r-10)*Math.cos(a), py = cy+(r-10)*Math.sin(a), nl = u*s.N/s.W; g.dot(px,py,10,'qx'); g.dot(px,py,5,'#8a5a3c'); g.arrow(px-12*Math.cos(a),py-12*Math.sin(a),-nl*Math.cos(a),-nl*Math.sin(a),'qp',''); { const C = Math.cos(a), S = Math.sin(a), ty = Math.min(1,s.w*s.R/18)*46+8, al = Math.min(r*.8,s.w**2*s.R*(g.wide ? 1.1 : .7)); rich(g,'N',px-(12+nl)*C-8*C,py-(12+nl)*S-8*S,{a:'center',b:1,s:14,c:'qp'}); vec(g,px,py,S*ty,-C*ty,'qv','v',{s:14}); const ox = -S*15, oy = C*15; if (al > 4) vec(g,px-12*C+ox,py-12*S+oy,-al*C,-al*S,'qa','a',{s:14}); } g.text('From above',cx,H-14,{a:'center',s:14,b:1});
  const x0 = w, sw = g.wide ? g.W*.3 : g.W-w, mx = x0+sw/2, sr = s.R*(sw/2-20)/5, top = 70, bot = H-44, ky = (bot-top)/4.6; g.rect(mx-sr,top,2*sr,bot-top,'panel'); g.line([[mx-sr,top],[mx-sr,bot]],'ink',5); g.line([[mx+sr,top],[mx+sr,bot]],'ink',5); g.line([[mx-sr,bot],[mx+sr,bot]],'rule',4);
  const ph = 1.75*ky, fy = top+(.55+1.75+s.y)*ky, qx = mx+sr-14; g.line([[mx+sr-34,top+2.3*ky],[mx+sr,top+2.3*ky]],'soft',1.5,[4,4]); person(g,qx,fy,ph); const my = fy-ph*.5, fr = Math.min(s.W,s.max);
  g.arrow(qx-12,my,-nl,0,'qp',''); rich(g,s.slip ? 'N' : 'N = F_{net}',qx-14-Math.min(nl,sw*.5)/2,my-14,{a:'center',b:1,s:14,c:'qp'}); g.arrow(qx,my-4,0,-u*2.2*fr/s.W,'qf',''); g.arrow(qx,my+4,0,u*2.2,'qt','');
  g.text('f',qx-14,my-u*2.2*fr/s.W-4,{a:'right',s:14,b:1,c:'qf'}); g.text('W',qx-14,my+u*2.2+4,{a:'right',s:14,b:1,c:'qt'}); g.text('From the side',mx,H-14,{a:'center',s:14,b:1});
  head(g,s.slip ? 'The rider slips: friction is too small' : 'The rider stays up: f = W'); 
  const F = q => s.mu*s.m*(2*Math.PI*q/60)**2*s.R; const p = g.plot(g.wide ? [g.W*.6,30,g.W*.4,g.H-44] : [0,H+6,g.W,g.H-H-12],{title:'Largest friction the wall can give',x:[5,35,'revolutions per minute'],y:[0,s.W*3.2,'force / N'],s:[{f:() => s.W,c:'qt',w:2.5,dash:[6,5],n:'',at:.1},{f:F,c:'qf',w:3.5}],dot:[[s.n,F(s.n),'qf']]}); eqs(g,p,[['f_{max} = μ_smω²r','qf'],['W = mg','qt']],{left:1}); },
 fbd(s){ const f = Math.min(s.W,s.max); return {b:[{f:[[0,f,s.slip ? 'f = μ_sN' : 'f = W','qf'],[0,-s.W,'W = mg','qt'],[-s.N,0,'N = mω²r','qp']]}],n:['To the centre: F_{net} = N = '+sf(s.N)+' N',s.slip ? 'Vertical: W − f = '+sf(s.W-f)+' N, downwards' : 'Vertical: f − W = 0']}; },
 forms:() => [['angular velocity','ω = 2πn / text{60 s}'],['to the centre','N = mω^2r'],['vertical','f = W = mg'],['largest friction','f_{text{max}} = μ_s N'],['just not slipping','μ_s mω^2r = mg'],['so','ω = sqrt{frac{g}{μ_s r}}']],
 read(s){ return [['Angular velocity',sf(s.w)+' rad/s','ω = 2πn / 60'],['Speed',sf(s.w*s.R)+' m/s','v = ωr'],['Acceleration',sf(s.w**2*s.R)+' m/s²','a = ω^2r'],['Normal force',sf(s.N)+' N','N = mω^2r'],['Weight',sf(s.W)+' N','W = mg'],['Friction on the rider',sf(Math.min(s.W,s.max))+' N',s.slip ? 'f = μ_s N' : 'f = W'],['Largest friction',sf(s.max)+' N','f_{text{max}} = μ_s N']]; }
});

/* ---------- spring scale ---------- */
sim('a2-scale',{h:480,hn:760, sweep:'f',
 sel:[['w','Springs',['One spring','Two in series','Two in parallel','Three in parallel']]],
 ctl:[['f','Fruit in the pan, m',0,7,.1,1.5,'kg'],['k','Spring constant of each spring, k',100,400,10,200,'N/m']],
 // beyond the limit a spring stretches more easily (gradient 35%); it is stopped at 25 cm
 one:(s,F) => { const L = .1*s.k; return Math.min(.25,F <= L ? F/s.k : .1+(F-L)/(.35*s.k)); },
 init(s){ s.par = [1,1,2,3][s.w]; s.ser = s.w === 1 ? 2 : 1; s.F = (s.f+.2)*g0; s.e = this.one(s,s.F/s.par); s.x = s.e*s.ser; s.ok = s.e <= .1+1e-9; },
 draw(g,s){ const w = g.wide ? g.W*.46 : g.W, h = g.wide ? g.H : 400, cx = w*.45, y0 = 52, px = g.wide ? 520 : 420, L0 = s.ser === 2 ? 34 : 60, sp = 54;
  g.rect(cx-110,y0-14,220,14,'ink'); const len = L0+s.e*px*(s.ser === 2 ? .62 : 1), zero = y0+L0*s.ser, bot = y0+len*s.ser, col = s.ok ? 'ink' : 'qf';
  const spr = (x,a,b) => { g.spring(x,a,x,b,9,10); if (!s.ok) g.dot(x,(a+b)/2,0); }; for (let i = 0; i < s.par; i++) { const x = cx+(i-(s.par-1)/2)*sp; for (let j = 0; j < s.ser; j++) spr(x,y0+j*len,y0+(j+1)*len); }
  if (s.ser === 2) g.dot(cx,y0+len,4,'ink'); if (s.par > 1) g.line([[cx-sp*(s.par-1)/2-8,bot],[cx+sp*(s.par-1)/2+8,bot]],'ink',5);
  const pt = bot+54; g.line([[cx-70,pt],[cx,bot],[cx+70,pt]],'ink',2); const cols = ['#d63031','#f47230','#0b8a4b','#d99400'], n = Math.ceil(s.f*2-1e-9); for (let i = 0; i < n; i++) { const row = i < 7 ? 0 : 1; g.dot(cx+((row ? i-7 : i)-(row ? (n-8)/2 : (Math.min(n,7)-1)/2))*17,pt-8-row*14,9,cols[i%4]); }
  g.poly([[cx-78,pt],[cx+78,pt],[cx+54,pt+24],[cx-54,pt+24]],'soft');
  const rx = cx+(g.wide ? 124 : 112); g.line([[cx+20,zero],[rx,zero]],'soft',1.5,[4,4]); g.line([[cx+20,bot],[rx,bot]],'soft',1.5,[4,4]); g.line([[rx-6,zero],[rx-6,bot]],col,3); g.text(sf(s.x*100)+' cm',rx+4,(zero+bot)/2,{b:1,s:17,c:col});
  head(g,s.ok ? 'Hooke’s law holds' : s.e >= .25 ? 'Far past the limit: the springs are damaged' : 'Past the limit: the scale is wrong now'); rich(g,'At rest: v = 0, a = 0, F_{net} = 0',12,h-12,{b:1,s:14});
  const xm = s.ser === 2 ? .5 : .25, p = []; for (let i = 0; i <= 200; i++) { const F = i*.4; if (this.one(s,F/s.par)*s.ser < xm-1e-9) p.push([this.one(s,F/s.par)*s.ser*100,F]); }
  const pp = g.plot(g.wide ? [w,14,g.W-w,g.H-24] : [0,h+4,g.W,g.H-h-10],{title:'Force and total extension',x:[0,xm*100,'extension / cm'],y:[0,80,'force / N'],s:[{p:[[10*s.ser,0],[10*s.ser,80]],c:'qf',dash:[6,5],w:2,n:'limit of Hooke’s law',at:.9,dx:16,dy:4},{p,c:'qx',w:3.5}],dot:[[s.x*100,s.F,'qx']]}); eqs(g,pp,[[['F = kx','F = ½kx','F = 2kx','F = 3kx'][s.w]+'  up to the limit','qx']],{low:1}); },
 fbt:'Free-body diagram of pan and fruit',
 fbd(s){ const n = s.par, F = s.F/n; return {b:[{f:[...Array.from({length:n},(_,i) => [0,F,i === n-1 ? (n > 1 ? n+' × ' : '')+(s.ok ? 'F = kx' : 'F') : '','qx',{off:(i-(n-1)/2)*16}]),[0,-s.F,'W = (m + m_p)g','qt']]}],n:['F_{net} = '+(n > 1 ? n+'F' : 'F')+' − W = 0']}; },
 forms:s => [['load','W = (m + m_p)g'],['each spring',s.par > 1 ? `F = W / ${s.par}` : 'F = W'],['Hooke’s law','F = kx'],['so',s.par > 1 ? `x = frac{(m + m_p)g}{${s.par}k}` : 'x = frac{(m + m_p)g}{k}'],['pan moves',s.ser > 1 ? '2xtext{ (two springs, one below the other)}' : 'x'],['limit','x ≤ x_{text{max}} = text{10 cm}']],
 read(s){ return [['Load (fruit and pan)',sf(s.F)+' N','W = (m + m_p)g'],['Force in each spring',sf(s.F/s.par)+' N',s.par > 1 ? `F = W / ${s.par}` : 'F = W'],['Stretch of each spring',sf(s.e*100)+' cm',s.ok ? 'x = F / k' : 'x > F / k'],['Pan moved down',sf(s.x*100)+' cm',s.ser > 1 ? 'x + x' : 'x']]; }
});

/* ---------- raft ---------- */
sim('a2-raft',{h:470,hn:740, sweep:'n',
 ctl:[['n','People on the raft, n',0,14,1,0,''],['rw','Density of the wood, ρ',300,1000,10,600,'kg/m³'],['rl','Density of the water, ρ<sub>w</sub>',1000,1200,10,1000,'kg/m³']],
 init(s){ s.M = s.rw*2.4+70*s.n; s.max = s.rl*2.4; s.sink = s.M > s.max+1e-6; s.d = Math.min(.2,s.M/(s.rl*12)); s.Fb = Math.min(s.M,s.max)*g0; },
 draw(g,s){ const w = g.wide ? g.W*.54 : g.W, h = g.wide ? g.H : 400, wl = h*.52, th = 84, top = s.sink ? wl+26 : wl-th+s.d/.2*th, L = Math.min(w-40,470), x0 = (w-L)/2;
  g.rect(0,wl,w,h-wl,'qx',.35); for (let i = 0; i < s.n; i++) person(g,x0+L*(i+.5)/Math.max(6,s.n),top+2,g.wide ? 74 : 62,['qf','qt','qp','#444'][i%4]);
  g.rect(x0,top,L,th,'#c98a4b'); for (let i = 1; i < 6; i++) g.line([[x0+L*i/6,top],[x0+L*i/6,top+th]],'#7a4d22',1.5); g.rect(0,wl,w,h-wl,'qx',.25); g.line([[0,wl],[w,wl]],'qx',2.5);
  const ly = top+th*.25; g.line([[x0-8,ly],[x0+L+8,ly]],s.d > .15+1e-9 ? 'qf' : 'ink',2.5,[7,4]); g.text(g.wide ? 'safety line, 5.0 cm from the top' : 'safety line',x0+L-4,ly+13,{a:'right',s:14,b:1,h:0,c:'#161616'});
  const u = 88/(s.max*g0), ax = w/2, ay = top+th/2; g.dot(ax,ay,4,'ink'); g.arrow(ax-14,ay,0,s.M*g0*u,'qt',''); g.arrow(ax+14,ay,0,-s.Fb*u,'qf',''); rich(g,'W',ax-24,Math.min(h-14,ay+s.M*g0*u-6),{a:'right',b:1,c:'qt'}); rich(g,'F_b',ax+24,ay-s.Fb*u+6,{b:1,c:'qf'}); rich(g,s.sink ? 'F_{net} = W − F_b, a = F_{net} / M, both down' : 'At rest: v = 0, a = 0, F_{net} = 0',12,42,{b:1,s:14});
  head(g,s.sink ? (g.wide ? 'The weight is larger than the largest buoyancy: it sinks' : 'Too heavy: the raft sinks') : s.d > .15+1e-9 ? 'It floats, but the safety rule is broken' : 'It floats: the two forces are equal'); g.text('Heights are drawn larger than lengths.',12,h-12,{s:13,c:'soft'});
  const p = g.plot(g.wide ? [w,14,g.W-w,g.H-24] : [0,h+4,g.W,g.H-h-10],{title:'How deep the raft sits',x:[0,14,'people'],y:[0,24,'depth / cm'],s:[{f:() => 20,c:'qf',w:2.5,n:'water covers the raft',at:.1},{f:() => 15,c:'ink',dash:[6,5],w:2,n:'safety rule',at:.1},{f:q => Math.min(20,(s.rw*2.4+70*q)/(s.rl*12)*100),c:'qx',w:3.5}],dot:[[s.n,s.d*100,'qx']]}); eqs(g,p,[['d = (ρAh + nm_p) / (ρ_wA)','qx']],{low:1}); },
 fbt:'Free-body diagram of raft and people',
 fbd(s){ const W = s.M*g0; return {b:[{f:[[0,s.Fb,'F_b = ρ_wVg','qf'],[0,-W,'W = Mg','qt']]}],n:[s.sink ? 'F_{net} = W − F_b = '+sf((W-s.Fb)/1000)+' kN, down' : 'F_{net} = F_b − W = 0']}; },
 forms:s => [['total mass','M = ρAh + nm_p'],['weight','W = Mg'],['buoyancy','F_b = ρ_w Vg = ρ_w Adg'],...(s.sink ? [['raft under water','d = h'],['it sinks when','M > ρ_w Ah']] : [['floating','F_b = W'],['so','d = frac{M}{ρ_w A}'],['most people','n = frac{ρ_w Ah - ρAh}{m_p}']])],
 read(s){ return [['Raft and people',Math.round(s.M)+' kg','M = ρAh + nm_p'],['Weight',sf(s.M*g0/1000)+' kN','W = Mg'],['Buoyancy',sf(s.Fb/1000)+' kN',s.sink ? 'F_b = ρ_w Ahg' : 'F_b = ρ_w Adg'],['Depth',(s.sink ? '20.0' : (s.d*100).toFixed(1))+' cm',s.sink ? 'd = h' : 'd = M / (ρ_w A)'],['Above the water',(s.sink ? '0' : (20-s.d*100).toFixed(1))+' cm','h - d']]; }
});

/* ---------- honey ---------- */
sim('a2-honey',{h:520,hn:780,
 sel:[['real','Playback speed',['4 × faster','Real time']]],
 ctl:[['eta','Viscosity of the honey from the seller, η',2,12,.01,5,'Pa s'],['r','Radius of the ball, r',1,4,.1,2,'mm'],['rb','Density of the ball, ρ<sub>b</sub>',2000,11000,100,7800,'kg/m³']],
 init(s){ const r = s.r/1000, V = 4/3*Math.PI*r**3; s.W = s.rb*V*g0; s.B = 1420*V*g0; s.v0 = (s.W-s.B)/(6*Math.PI*10*r); s.v1 = (s.W-s.B)/(6*Math.PI*s.eta*r); s.k0 = s.rb*V/(6*Math.PI*10*r); s.k1 = s.rb*V/(6*Math.PI*s.eta*r); s.T0 = .2/s.v0; s.T1 = .2/s.v1; s.end = Math.max(s.T0,s.T1); },
 step(s,dt){ s.t = Math.min(s.end,s.t+dt*(s.real ? 1 : 4)); return s.t >= s.end; },
 draw(g,s){ const w = g.wide ? g.W*.52 : g.W, h = g.wide ? g.H : 440, y0 = 84, y1 = h-68, tw = 62, u = 50/s.W;
  const tube = (x,c,v,T,name) => { g.rect(x-tw/2,54,tw,h-72,c); g.line([[x-tw/2,48],[x-tw/2,h-18],[x+tw/2,h-18],[x+tw/2,48]],'ink',3); for (const [y,l] of [[y0,'0'],[y1,'20 cm']]) { g.line([[x-tw/2,y],[x+tw/2,y]],'ink',1.5,[4,3]); if (g.wide || c === '#d99400') g.text(l,x-tw/2-6,y,{a:'right',s:13}); }
    const y = y0+(y1-y0)*Math.min(1,v*s.t/.2), R = 4+s.r*2.4; g.dot(x,y,R,'#4a4f57'); g.dot(x-R*.3,y-R*.3,R*.3,'#d9d9d5'); const ax = x+tw/2+16; g.dot(ax,y,3,'ink'); g.arrow(ax-5,y,0,s.W*u,'qt',''); g.arrow(ax-5,y,0,-(s.W-s.B)*u,'qf',''); g.arrow(ax+7,y,0,-s.B*u,'qp','');
    rich(g,'F_d',ax+14,y-(s.W-s.B)*u*.75,{s:14,b:1}); rich(g,'F_b',ax+14,y-(s.B*u < 16 ? 4 : s.B*u*.4),{s:14,b:1}); g.text('W',ax+6,y+Math.min(s.W*u*.7,h-y-10),{s:14,b:1}); { const l = v/Math.max(s.v0,s.v1)*44, vx = x-tw/2-(w > 400 ? 40 : 12), vy = Math.min(y,h-l-34); if (s.t < T) vec(g,vx,vy,0,Math.max(6,l),'qv','v',{s:14}); } g.text(name,x,36,{a:'center',b:1,s:15}); g.text(sf(Math.min(s.t,T))+' s',x,h-6,{a:'center',b:1,s:14}); };
  tube(w*.2,'#d99400',s.v0,s.T0,'pure honey, 20 °C'); tube(w*(g.wide ? .7 : .66),'#f0bd4a',s.v1,s.T1,'honey of the seller');
  rich(g,'Steady speed: a = 0, F_{net} = 0',12,14,{b:1,s:15}); const xm = [5,12,40,150].find(z => z >= 5000*Math.max(s.k1,s.k0)) || 150, V = Math.max(s.v0,s.v1)*1000;
  const pp = g.plot(g.wide ? [w,14,g.W-w,g.H-24] : [0,h+4,g.W,g.H-h-10],{title:'The first moments after the release',x:[0,xm,'time / ms'],y:[0,V*1.35,'speed / mm s⁻¹'],s:[{f:q => s.v1*1000*(1-Math.exp(-q/1000/s.k1)),c:'qv',w:3.5,n:'honey of the seller',at:.6},{f:q => s.v0*1000*(1-Math.exp(-q/1000/s.k0)),c:'qx',w:3.5,n:'pure honey',at:.6,dy:16}]}); eqs(g,pp,[['final speed: v = F_d / (6πηr)','ink']]); },
 fbt:'Free-body diagram at steady speed',
 fbd(s){ return {b:[{f:[[0,s.B,'F_b = ρ_fVg','qx',{off:7}],[0,s.W-s.B,'F_d = 6πηrv','qf',{off:-7}],[0,-s.W,'W = ρ_bVg','qt']]}],n:['F_{net} = W − F_b − F_d = 0']}; },
 forms:() => [['volume','V = frac{4}{3}πr^3'],['balance','F_d + F_b = W'],['so','F_d = (ρ_b - ρ_f)Vg'],['Stokes’ law','F_d = 6πηrv'],['so','v = frac{F_d}{6πηr}'],['time for 20 cm','t = s / v']],
 read(s){ return [['Drag on each ball',sf((s.W-s.B)*1000)+' mN','F_d = (ρ_b - ρ_f)Vg'],['Seller: speed',sf(s.v1*1000)+' mm/s','v = F_d / (6πηr)'],['Seller: time for 20 cm',s.t >= s.T1 ? sf(s.T1)+' s' : 'still falling','t = s / v'],['Pure: speed',sf(s.v0*1000)+' mm/s','v = F_d / (6πηr)'],['Pure: time for 20 cm',s.t >= s.T0 ? sf(s.T0)+' s' : 'still falling','t = s / v'],['Clock',sf(s.t)+' s']]; }
});
