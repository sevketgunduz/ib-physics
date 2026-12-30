// Simulations for A.1, A.2 and A.3.  ctl: [key, label, min, max, step, start, unit]
const g0 = 9.8, rad = d => d*Math.PI/180, clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const ground = (g,r,y) => { g.line([[r[0]+14,y],[r[0]+r[2]-14,y]],'soft',2); };
const box = (g,x,y,w,h,ang = 0,lab) => { const c = Math.cos(ang), s = Math.sin(ang), P = (a,b) => [x+a*c-b*s, y+a*s+b*c]; g.poly([P(-w/2,0),P(w/2,0),P(w/2,-h),P(-w/2,-h)],'soft'); g.line([P(-w/2,0),P(w/2,0),P(w/2,-h),P(-w/2,-h),P(-w/2,0)],'ink',2); if (lab) g.text(lab,...P(0,-h/2),{a:'center',c:'bg',h:0}); return P; };
const cart = (g,x,y,w,lab) => { box(g,x,y-9,w,30,0,lab); g.dot(x-w*.3,y-5,6,'ink'); g.dot(x+w*.3,y-5,6,'ink'); };
const person = (g,x,y,dir = 1) => { g.dot(x,y-44,7,'ink'); g.line([[x,y-37],[x,y-18],[x-8,y]],'ink',4); g.line([[x,y-18],[x+8,y]],'ink',4); g.line([[x,y-32],[x+11*dir,y-24]],'ink',3); };
const bars = (g,r,max,items,title) => { const n = items.length, l = r[0]+20, w = (r[2]-40)/n, B = r[1]+r[3]-46, t = r[1]+58; if (title) g.text(title,l,r[1]+16,{b:1,s:15}); g.line([[l,B],[l+w*n,B]],'soft',1.5);
  items.forEach(([lab,v,c,txt],i) => { const h = clamp(Math.abs(v)/max,0,1)*(B-t), bw = Math.min(56,w*.6), x = l+w*i+w/2; g.rect(x-bw/2,B-h,bw,h,c); g.text(txt ?? sf(v),x,B-h-13,{a:'center',b:1}); lab.split('|').forEach((q,j) => g.text(q,x,B+15+j*17,{a:'center',s:14})); }); };

sim('a1-motion',{ctl:[['v1','Velocity for the first 5 s',-5,5,.5,4,'m/s'],['v2','Velocity for the next 5 s',-5,5,.5,-2.5,'m/s']],
 step(s,dt){ s.t = Math.min(10,s.t+dt*1.6); return s.t >= 10; },
 draw(g,s){ const X = t => s.v1*Math.min(t,5)+s.v2*Math.max(0,t-5), D = t => Math.abs(s.v1)*Math.min(t,5)+Math.abs(s.v2)*Math.max(0,t-5), r = g.L, y = r[1]+r[3]*.55, cx = r[0]+r[2]/2, k = (r[2]/2-34)/50, x = X(s.t), px = cx+x*k;
  g.text('Position / m',r[0]+20,r[1]+22,{b:1,s:15}); g.line([[r[0]+20,y],[r[0]+r[2]-20,y]],'ink',2); for (let i = -40; i <= 40; i += 20) { g.line([[cx+i*k,y],[cx+i*k,y+7]],'soft',1.5); g.text(String(i).replace('-','−'),cx+i*k,y+20,{a:'center',s:13,c:'soft'}); }
  g.dot(cx,y,5,'ink'); g.text('start',cx,y+38,{a:'center',s:13}); person(g,px,y-2,(s.t < 5 ? s.v1 : s.v2) < 0 ? -1 : 1);
  if (Math.abs(x*k) > 4) { g.arrow(cx,y+62,x*k,0,'qx'); g.text('displacement',cx+x*k/2,y+80,{a:'center',b:1}); }
  g.plot(g.R,{x:[0,10,'time / s'],y:[Math.min(0,-10*Math.ceil(-Math.min(X(5),X(10))/10)),Math.max(10,10*Math.ceil(D(10)/10)),'metres'],s:[{f:D,to:Math.max(s.t,.001),c:'soft',n:s.t > 5.8 ? 'distance' : '',dx:-60,at:.8},{f:X,to:Math.max(s.t,.001),c:'qx',n:'displacement',dy:14,dx:-30,at:.95}],dot:[[s.t,D(s.t),'soft'],[s.t,X(s.t),'qx']]}); s.X = X; s.D = D; },
 init(s){ s.t = 0; }, read:s => [['Distance',sf(s.D(s.t))+' m'],['Displacement',sf(s.X(s.t))+' m'],['Average speed',s.t ? sf(s.D(s.t)/s.t)+' m/s' : '–'],['Average velocity',s.t ? sf(s.X(s.t)/s.t)+' m/s' : '–']]});

sim('a1-graphs',{h:430,hn:900,ctl:[['u','Start velocity u',-10,10,1,8,'m/s'],['a','Acceleration a',-4,4,.5,-2,'m/s²']],init(s){ s.t = 3; delete s.go; },
 step(s,dt){ if (s.go === undefined) { s.go = 1; s.t = 0; } s.t = Math.min(8,s.t+dt*1.3); if (s.t >= 8) { delete s.go; return true; } },
 draw(g,s){ const S = t => s.u*t+s.a*t*t/2, V = t => s.u+s.a*t, W = g.wide ? g.W/3 : g.W, H = g.wide ? g.H-90 : (g.H-90)/3, rr = i => g.wide ? [i*W,90,W,H] : [0,90+i*H,W,H];
  const v = [S(0),S(8),s.a ? S(clamp(-s.u/s.a,0,8)) : 0], lo = Math.min(...v,0), hi = Math.max(...v,1), pd = (hi-lo)*.12, y = 58, k = (g.W-80)/(hi-lo);
  g.line([[30,y],[g.W-30,y]],'soft',2); g.text('Motion along a line',30,16,{b:1,s:15}); cart(g,40+(S(s.t)-lo)*k,y,34); g.dot(40-lo*k,y,4,'ink'); g.text('0',40-lo*k,y+14,{a:'center',s:13});
  const m = V(s.t), q = 1.4; g.plot(rr(0),{title:'Gradient here = velocity',x:[0,8,'t / s'],y:[lo-pd,hi+pd,'s / m'],s:[{f:S,c:'qx'},{p:[[s.t-q,S(s.t)-m*q],[s.t+q,S(s.t)+m*q]],c:'ink',dash:[6,4],w:2.5}],dot:[[s.t,S(s.t),'qx']]});
  const vm = Math.max(4,Math.abs(s.u),Math.abs(V(8)))*1.15; g.plot(rr(1),{title:'Area = displacement',x:[0,8,'t / s'],y:[-vm,vm,'v / m s⁻¹'],s:[{f:V,to:s.t || .001,c:'qv',fill:1,w:.1},{f:V,c:'qv'}],dot:[[s.t,V(s.t),'qv']]});
  g.plot(rr(2),{title:'Gradient of v–t',x:[0,8,'t / s'],y:[-5,5,'a / m s⁻²'],s:[{f:()=>s.a,c:'qa'}],dot:[[s.t,s.a,'qa']]}); },
 read:s => [['Time',sf(s.t)+' s'],['Displacement',sf(s.u*s.t+s.a*s.t*s.t/2)+' m'],['Velocity',sf(s.u+s.a*s.t)+' m/s'],['Acceleration',sf(s.a)+' m/s²']]});

sim('a1-suvat',{ctl:[['u','Start velocity u',0,20,1,4,'m/s'],['a','Acceleration a',-4,6,.5,3,'m/s²'],['T','Time t',1,8,1,5,'s']],
 init(s){ s.t = s.T; delete s.go; },
 step(s,dt){ if (s.go === undefined) { s.go = 1; s.t = 0; } s.t = Math.min(s.T,s.t+dt*1.3); if (s.t >= s.T) { delete s.go; return true; } },
 draw(g,s){ const S = t => s.u*t+s.a*t*t/2, V = t => s.u+s.a*t, r = g.L, y = r[1]+r[3]*.52, c = [S(0),S(s.T),s.a < 0 ? S(clamp(-s.u/s.a,0,s.T)) : 0], lo = Math.min(...c,0), hi = Math.max(...c,10), k = (r[2]-90)/(hi-lo), X = q => r[0]+45+(q-lo)*k;
  g.text('One dot each second',r[0]+20,r[1]+22,{b:1,s:15}); ground(g,r,y+2); for (let i = 0; i <= s.t+1e-6; i++) { g.dot(X(S(i)),y+20,5,'qx'); if (i < 9) g.text(i+'',X(S(i)),y+38,{a:'center',s:13,c:'soft'}); } g.text('t / s',r[0]+20,y+58,{s:13,c:'soft'});
  cart(g,X(S(s.t)),y,44); if (V(s.t)) g.arrow(X(S(s.t)),y-56,V(s.t)*3,0,'qv','v'); if (s.a) g.arrow(X(S(s.t)),y-82,s.a*9,0,'qa','a');
  const t = Math.max(s.t,.001), vm = Math.max(5,s.u,V(s.T))*1.18, vn = Math.min(0,V(s.T))*1.15, p = g.plot(g.R,{title:'Area under v–t = displacement',x:[0,s.T,'t / s'],y:[vn,vm,'v / m s⁻¹'],s:[{f:()=>s.u,to:t,c:'qx',fill:1,w:.1},{f:V,c:'qv',to:s.T}],dot:[[s.t,V(s.t),'qv']]});
  if (s.a) g.poly([[p.X(0),p.Y(s.u)],[p.X(t),p.Y(s.u)],[p.X(t),p.Y(V(t))]],'qa',.35);
  if (s.t > .4*s.T) { if (s.u > vm*.12) g.text('ut',p.X(t/2),p.Y(s.u/2),{a:'center',b:1,s:16}); if (Math.abs(s.a*t) > vm*.2) g.text('½at²',p.X(t*.74),p.Y(s.u+s.a*t*.28),{a:'center',b:1,s:16}); } },
 read:s => [['Rectangle ut',sf(s.u*s.t)+' m'],['Triangle ½at²',sf(s.a*s.t*s.t/2)+' m'],['Displacement s',sf(s.u*s.t+s.a*s.t*s.t/2)+' m'],['Velocity v',sf(s.u+s.a*s.t)+' m/s']]});

sim('a1-projectile',{ctl:[['v','Launch speed',5,30,1,20,'m/s'],['th','Launch angle',-30,90,5,50,'°'],['h','Launch height',0,30,5,0,'m']],
 init(s){ s.ux = s.v*Math.cos(rad(s.th)); s.uy = s.v*Math.sin(rad(s.th)); s.T = Math.max(.001,(s.uy+Math.sqrt(s.uy**2+2*g0*s.h))/g0); if (s.h === 0 && s.th <= 0) s.T = .001; s.t = s.seen ? 0 : s.T*.3; s.seen = 1; },
 step(s,dt){ s.t = Math.min(s.T,s.t+dt); return s.t >= s.T; },
 draw(g,s){ const x = t => s.ux*t, y = t => s.h+s.uy*t-g0*t*t/2, top = s.uy > 0 ? s.h+s.uy**2/2/g0 : s.h, r = g.L, k = Math.min((r[2]-70)/Math.max(x(s.T),12),(r[3]-88)/Math.max(top,8)), X = q => r[0]+34+q*k, Y = q => r[1]+r[3]-34-q*k;
  ground(g,r,Y(0)); if (s.h) g.rect(X(0)-16,Y(s.h),16,s.h*k,'soft',.6); const P = t => [X(x(t)),Y(y(t))], tr = []; for (let i = 0; i <= 60; i++) tr.push(P(s.T*i/60)); g.line(tr,'rule',2,[5,5]);
  const n = []; for (let i = 0; i <= 50; i++) n.push(P(s.t*i/50)); g.line(n,'qx',3); const [px,py] = P(s.t), vy = s.uy-g0*s.t, q = 2.6; g.arrow(px,py,s.ux*q,0,'qv','vₓ'); g.arrow(px,py,0,-vy*q,'qv','v_y'.replace('_y','ᵧ')); g.dot(px,py,8,'ink');
  g.text(`height ${sf(y(s.t))} m`,r[0]+20,r[1]+18,{b:1,s:15});
  const m = Math.max(10,s.ux,Math.abs(s.uy),Math.abs(s.uy-g0*s.T))*1.15; g.plot(g.R,{title:'Velocity components',x:[0,Math.max(s.T,.5),'t / s'],y:[-m,m,'v / m s⁻¹'],s:[{f:()=>s.ux,c:'soft',n:'horizontal',at:.55},{f:t=>s.uy-g0*t,to:s.T,c:'qv',n:'vertical',at:.12,dx:16,dy:0}],dot:[[s.t,s.ux,'soft'],[s.t,vy,'qv']]}); },
 read:s => [['Time in the air',sf(s.T)+' s'],['Range',sf(s.ux*s.T)+' m'],['Greatest height',sf(s.uy > 0 ? s.h+s.uy**2/2/g0 : s.h)+' m'],['Speed now',sf(Math.hypot(s.ux,s.uy-g0*s.t))+' m/s']]});

sim('a1-drag',{sel:[['m','Mode',['Thrown at an angle','Falling from rest']]],ctl:[['k','Drag strength',0,10,1,3,''],['th','Launch angle',20,80,5,45,'°']],
 init(s){ const run = k => { let x = 0, y = s.m ? 600 : 0, vx = s.m ? 0 : 35*Math.cos(rad(s.th)), vy = s.m ? 0 : 35*Math.sin(rad(s.th)), t = 0, o = [[0,x,y,vx,vy]]; const h = .01; while (t < (s.m ? 14 : 9)) { const v = Math.hypot(vx,vy); vx -= k*v*vx*h; vy -= (g0+k*v*vy)*h; x += vx*h; y += vy*h; t += h; if (!s.m && y < 0) break; o.push([t,x,y,vx,vy]); } return o; };
  s.A = run(0); s.B = run(s.k*.0022); s.T = Math.max(s.A.at(-1)[0],s.B.at(-1)[0]); s.t = s.seen ? 0 : s.T*.45; s.seen = 1; },
 step(s,dt){ s.t = Math.min(s.T,s.t+dt*(s.m ? 2 : 1.3)); return s.t >= s.T; },
 draw(g,s){ const at = o => o[Math.min(o.length-1,Math.round(s.t/.01))], a = at(s.A), b = at(s.B), r = g.L;
  if (!s.m) { const k = Math.min((r[2]-60)/s.A.at(-1)[1],(r[3]-100)/Math.max(...s.A.map(q => q[2]))), X = q => r[0]+28+q*k, Y = q => r[1]+r[3]-34-q*k; ground(g,r,Y(0)); [[s.A,'soft',[5,5]],[s.B,'qx',[]]].forEach(([o,c,d]) => g.line(o.filter((_,i) => i%6 === 0 || i === o.length-1).map(q => [X(q[1]),Y(q[2])]),c,2.5,d)); g.dot(X(a[1]),Y(a[2]),7,'soft'); g.dot(X(b[1]),Y(b[2]),8,'qx'); g.text('no air: dashed grey',r[0]+20,r[1]+18,{b:1,s:15}); g.text('with air: solid blue',r[0]+20,r[1]+38,{b:1,s:15}); }
  else { const y = r[1]+r[3]*.42, x = r[0]+r[2]/2, w = 62, d = s.k ? s.k*.0022*b[4]**2/g0*w : 0; g.dot(x,y,17,'soft','ink'); g.arrow(x,y+17,0,w,'qf','weight'); if (d > 3) g.arrow(x,y-17,0,-d,'qf','drag'); g.text('Forces on the falling ball',r[0]+20,r[1]+20,{b:1,s:15}); g.text(d > w*.99 ? 'Balanced: terminal speed' : 'Resultant is downwards',x,r[1]+r[3]-26,{a:'center',b:1}); }
  const f = o => o.filter((q,i) => q[0] <= s.t && (i%6 === 0)).map(q => [q[0],s.m ? -q[4] : q[4]]); g.plot(g.R,{title:s.m ? 'Speed while falling' : 'Vertical velocity',x:[0,s.T,'t / s'],y:s.m ? [0,140,'v / m s⁻¹'] : [-40,40,'v / m s⁻¹'],s:[{p:f(s.A),c:'soft',n:'no air',dash:[5,5],at:.6,dx:s.m ? -60 : 8},{p:f(s.B),c:'qv',n:'with air',at:.98,dy:s.m ? 16 : 14,dx:s.m ? -50 : -60}]}); s.a = a; s.b = b; },
 read:s => s.m ? [['Speed, no air',sf(-s.a[4])+' m/s'],['Speed, with air',sf(-s.b[4])+' m/s'],['Acceleration, with air',sf(g0-s.k*.0022*s.b[4]**2)+' m/s²'],['Terminal speed',s.k ? sf(Math.sqrt(g0/(s.k*.0022)))+' m/s' : 'none']]
  : [['Range, no air',sf(s.A.at(-1)[1])+' m'],['Range, with air',sf(s.B.at(-1)[1])+' m'],['Time, no air',sf(s.A.at(-1)[0])+' s'],['Time, with air',sf(s.B.at(-1)[0])+' s']]});

/* ---------- A.2 ---------- */
sim('a2-newton',{ctl:[['F','Force',0,20,1,10,'N'],['m','Mass',1,8,.5,4,'kg']],chk:[['cut','Cut the force at 3 s',true]],init(s){ s.t = s.seen ? 0 : 2; s.seen = 1; },
 step(s,dt){ s.t = Math.min(6,s.t+dt); return s.t >= 6; },
 draw(g,s){ const a = s.F/s.m, V = t => a*(s.cut ? Math.min(t,3) : t), S = t => s.cut && t > 3 ? a*4.5+a*3*(t-3) : a*t*t/2, r = g.L, y = r[1]+r[3]*.62, L = r[2]-90, x = r[0]+45+(S(s.t)*7)%L; ground(g,r,y+2); for (let i = 0; i < 9; i++) g.line([[r[0]+45+i*L/8,y+2],[r[0]+45+i*L/8,y+9]],'soft',1.5);
  const w = 34+s.m*5; cart(g,x,y,w,s.m+' kg'); const on = s.F && !(s.cut && s.t >= 3); if (on) g.arrow(x+w/2,y-24,s.F*4,0,'qf','F'); if (V(s.t) > .1) g.arrow(x,y-64,V(s.t)*4,0,'qv','v'); g.text(on ? 'Resultant force: velocity is changing' : 'No resultant force: constant velocity',r[0]+20,r[1]+24,{b:1,s:15});
  g.plot(g.R,{title:'Velocity of the cart',x:[0,6,'t / s'],y:[0,Math.max(6,V(6)*1.15),'v / m s⁻¹'],s:[{f:V,c:'rule'},{f:V,to:Math.max(s.t,.001),c:'qv'}],dot:[[s.t,V(s.t),'qv']]}); },
 read:s => { const on = s.F && !(s.cut && s.t >= 3); return [['Resultant force',(on ? s.F : 0)+' N'],['Acceleration',sf(on ? s.F/s.m : 0)+' m/s²'],['Velocity',sf(s.F/s.m*(s.cut ? Math.min(3,s.t) : s.t))+' m/s']]; }});

sim('a2-fbd',{sweep:'th',ctl:[['th','Slope angle',0,80,1,30,'°'],['m','Mass',1,8,.5,4,'kg']],chk:[['c','Show the components of the weight',true]],
 draw(g,s){ const r = g.L, A = rad(s.th), x0 = r[0]+r[2]*.88, y0 = r[1]+r[3]*.8, L = Math.min(r[2]*.72,(r[3]*.52)/Math.max(.2,Math.sin(A))), x1 = x0-L*Math.cos(A), y1 = y0-L*Math.sin(A); g.poly([[x0,y0],[x1,y1],[x1,y0]],'panel'); g.line([[x0,y0],[x1,y1]],'ink',3); g.line([[x0,y0],[x1,y0]],'soft',2); g.text(s.th+'°',x0-52,y0-10,{a:'right'});
  const mx = (x0+x1)/2, my = (y0+y1)/2, P = box(g,mx,my,46,34,A), c = P(0,-17), k = 11/Math.sqrt(s.m)*1.0, W = s.m*g0*k*.28+18, u = [Math.cos(A),Math.sin(A)], n = [Math.sin(A),-Math.cos(A)]; g.arrow(...c,0,W,'qf','mg'); g.arrow(...c,n[0]*W*Math.cos(A),n[1]*W*Math.cos(A),'qf','normal force');
  if (s.c && s.th) { g.arrow(...c,u[0]*W*Math.sin(A),u[1]*W*Math.sin(A),'qp','mg sin θ',{dash:[5,3],w:2.5}); g.arrow(...c,-n[0]*W*Math.cos(A),-n[1]*W*Math.cos(A),'qp','mg cos θ',{dash:[5,3],w:2.5,dx:s.th < 25 ? -70 : -14}); }
  g.text('Smooth slope: forces on the block',r[0]+20,r[1]+20,{b:1,s:15}); const M = s.m*g0; g.plot(g.R,{title:'The weight, split in two',x:[0,90,'slope angle / °'],y:[0,M*1.18,'force / N'],s:[{f:q=>M*Math.cos(rad(q)),c:'qf',n:'normal force',at:.12,dx:16,dy:-10},{f:q=>M*Math.sin(rad(q)),c:'qp',n:'along the slope',at:.98,dx:-105,dy:44}],dot:[[s.th,M*Math.cos(A),'qf'],[s.th,M*Math.sin(A),'qp']]}); },
 read:s => [['Weight',sf(s.m*g0)+' N'],['Normal force',sf(s.m*g0*Math.cos(rad(s.th)))+' N'],['Along the slope',sf(s.m*g0*Math.sin(rad(s.th)))+' N'],['Acceleration',sf(g0*Math.sin(rad(s.th)))+' m/s²']]});

sim('a2-friction',{sweep:'P',ctl:[['P','Push',0,60,1,20,'N'],['m','Mass',2,10,1,5,'kg'],['us','Static coefficient μₛ',.2,.8,.05,.5,''],['ud','Dynamic coefficient μ (sliding)',.1,.8,.05,.3,'']],
 init(s){ s.ud2 = Math.min(s.ud,s.us); const N = s.m*g0; s.mx = s.us*N; s.sl = s.P > s.mx; s.f = s.sl ? s.ud2*N : s.P; s.a = s.sl ? (s.P-s.f)/s.m : 0; },
 draw(g,s){ const r = g.L, y = r[1]+r[3]*.62, x = r[0]+r[2]/2, w = 50+s.m*4, h = 34+s.m*3, k = 1.45; ground(g,r,y+1); for (let i = r[0]+20; i < r[0]+r[2]-20; i += 13) g.line([[i,y+2],[i-6,y+9]],'soft',1.2); box(g,x,y,w,h,0,s.m+' kg'); if (s.P) g.arrow(x+w/2,y-h*.6,s.P*k*.9,0,'qf','push'); if (s.f) g.arrow(x-w/2,y-4,-s.f*k*.9,0,'qf','friction'); g.text(s.sl ? 'Sliding: dynamic friction' : 'At rest: static friction = push',r[0]+20,r[1]+22,{b:1,s:15});
  const N = s.m*g0; g.plot(g.R,{title:'Friction responds to the push',x:[0,60,'push / N'],y:[0,Math.max(35,s.mx*1.25),'friction / N'],s:[{f:q=>q,to:Math.min(60,s.mx),c:'qf',n:'static',at:.45,dx:18,dy:8},{f:()=>s.ud2*N,from:s.mx,c:'qf',n:'dynamic',at:.6,dy:16},{p:[[s.mx,s.mx],[s.mx,s.ud2*N]],c:'soft',dash:[4,4],w:1.5}],dot:[[s.P,s.f,'ink']]}); },
 read:s => [['Normal force',sf(s.m*g0)+' N'],['Maximum static friction',sf(s.mx)+' N'],['Friction now',sf(s.f)+' N'],['Acceleration',sf(s.a)+' m/s²']]});

sim('a2-spring',{sweep:'m',ctl:[['k','Spring constant k',40,200,5,60,'N/m'],['m','Hanging mass',0,1.5,.1,.8,'kg']],
 draw(g,s){ const x = s.m*g0/s.k, r = g.L, cx = r[0]+r[2]*.42, y0 = r[1]+44, n = 62, px = Math.min(x*330,r[3]-190), y = y0+n+px; g.line([[cx-50,y0],[cx+50,y0]],'ink',4); g.spring(cx,y0,cx,y,9,11); g.line([[cx-80,y0+n],[cx+110,y0+n]],'soft',1.5,[5,4]); g.text('natural length',cx+38,y0+n-10,{s:13}); if (px > 12) { g.arrow(cx-60,y0+n,0,px,'qx','x',{dx:-14,dy:-20}); }
  const w = 26+s.m*18; if (s.m) { g.rect(cx-w/2,y,w,w*.75,'soft'); g.arrow(cx+w/2+10,y+w*.4,0,-s.m*g0*2.6-8,'qf','spring force',{dx:28}); g.arrow(cx+w/2+10,y+w*.4,0,s.m*g0*2.6+8,'qf','weight',{dx:20}); }
  const F = s.m*g0; g.plot(g.R,{title:'Gradient = k, area = stored energy',x:[0,.5,'extension / m'],y:[0,20,'force / N'],s:[{f:q=>s.k*q,c:'rule'},{f:q=>s.k*q,to:Math.max(x,1e-4),c:'qf',fill:1}],dot:[[x,F,'qf']]}); },
 read:s => { const x = s.m*g0/s.k; return [['Load',sf(s.m*g0)+' N'],['Extension',sf(x*100)+' cm'],['Energy stored',sf(s.k*x*x/2)+' J']]; }});

sim('a2-fluid',{ctl:[['r','Radius',.5,2,.1,1,'mm'],['d','Density of the sphere',1300,8000,20,7800,'kg/m³'],['n','Viscosity of the liquid',.5,2.5,.1,1.4,'Pa s']],
 init(s){ const r = s.r/1000, V = 4/3*Math.PI*r**3; s.W = s.d*V*g0; s.B = 1260*V*g0; s.vt = (s.W-s.B)/(6*Math.PI*s.n*r); s.tau = s.d*V/(6*Math.PI*s.n*r); s.t = s.seen ? 0 : s.tau*1.2; s.seen = 1; },
 step(s,dt){ s.t += dt*s.tau*1.2; return s.t >= 6*s.tau; },
 draw(g,s){ const v = s.vt*(1-Math.exp(-s.t/s.tau)), D = s.vt ? (s.W-s.B)*v/s.vt : 0, r = g.L, x = r[0]+r[2]*.45, y = r[1]+r[3]*.45, k = 85/s.W; g.rect(r[0]+18,r[1]+40,r[2]-36,r[3]-58,'qt',.16); g.dot(x,y,15,'soft','ink'); g.arrow(x,y+15,0,s.W*k,'qf','weight'); g.arrow(x-9,y-12,0,-Math.max(3,s.B*k),'qf','buoyancy',{dx:-46,dy:10}); if (D*k > 3) g.arrow(x+9,y-12,0,-D*k,'qf','drag',{dx:26,dy:10}); g.text('Forces on the sphere',r[0]+20,r[1]+20,{b:1,s:15});
  const T = s.tau*1000; g.plot(g.R,{title:'Speed as it falls (very short time)',x:[0,6*T,'t / ms'],y:[0,Math.max(s.vt*1000*1.25,.1),'v / mm s⁻¹'],s:[{f:()=>s.vt*1000,c:'soft',dash:[5,5],n:'terminal speed',at:.55},{f:q=>s.vt*1000*(1-Math.exp(-q/T)),to:Math.max(s.t*1000,1e-4),c:'qv'}],dot:[[s.t*1000,v*1000,'qv']]}); s.v = v; s.D = D; },
 read:s => [['Weight',sf(s.W*1e6)+' μN'],['Buoyancy',sf(s.B*1e6)+' μN'],['Drag now',sf(s.D*1e6)+' μN'],['Terminal speed',sf(s.vt*1000)+' mm/s']]});

sim('a2-impulse',{sweep:'T',ctl:[['m','Mass',.1,1,.1,.5,'kg'],['v','Impact speed',2,20,1,10,'m/s'],['T','Stopping time',2,50,1,10,'ms']],
 draw(g,s){ const J = s.m*s.v, pk = 2*J/(s.T/1000), r = g.L, x = r[0]+r[2]*.3, y = r[1]+r[3]*.62, soft = s.T/50*70; ground(g,r,y+30); g.rect(x+90+0,y-60,16+soft,90,'qx',.25+.5*(1-s.T/50)); g.text(s.T < 12 ? 'hard wall' : s.T < 30 ? 'padding' : 'thick, soft padding',x+90,y-76); const R = 12+s.m*14; g.dot(x+90-R,y+30-R,R,'soft','ink'); g.arrow(x+90-2*R,y+30-R,-Math.min(70,10+Math.log10(pk)*14),0,'qf','force on ball',{dy:-20,dx:46}); g.text('Stopping a ball',r[0]+20,r[1]+20,{b:1,s:15});
  g.plot(g.R,{title:'Area = impulse, the same for any time',x:[0,50,'t / ms'],y:[0,Math.max(1000,Math.min(20000,pk*1.25)),'force / N'],s:[{p:[[0,0],[s.T/2,pk],[s.T,0]],c:'qf',fill:1},{f:()=>pk/2,to:s.T,c:'soft',dash:[5,4]}]}); s.J = J; s.pk = pk; },
 read:s => [['Change in momentum',sf(s.J)+' N s'],['Average force (dashed)',sf(s.pk/2)+' N'],['Peak force',sf(s.pk)+' N']]});

sim('a2-momentum',{ctl:[['a','Mass of cart A',.5,6,.5,3,'kg'],['b','Mass of cart B',.5,6,.5,1,'kg'],['E','Energy stored in the spring',1,20,1,6,'J']],
 init(s){ s.p = Math.sqrt(2*s.E/(1/s.a+1/s.b)); s.va = s.p/s.a; s.vb = s.p/s.b; s.t = s.seen ? 0 : .5; s.seen = 1; }, step(s,dt){ s.t += dt; return s.t >= 2.2; },
 draw(g,s){ const r = g.L, y = r[1]+r[3]*.66, cx = r[0]+r[2]/2, k = (r[2]/2-60)/2.2/Math.max(s.va,s.vb), wa = 36+s.a*7, wb = 36+s.b*7, xa = cx-12-wa/2-s.va*k*s.t, xb = cx+12+wb/2+s.vb*k*s.t; ground(g,r,y+2); cart(g,xa,y,wa,'A'); cart(g,xb,y,wb,'B'); if (!s.t) g.spring(cx-12,y-24,cx+12,y-24,4,6); g.text(s.t ? 'Released: equal and opposite momenta' : 'Before: total momentum is zero',r[0]+20,r[1]+22,{b:1,s:15});
  if (s.t) { const q = s.p*7+8; g.arrow(cx-4,r[1]+66,-q,0,'soft','p of A',{dy:-14,dx:30}); g.arrow(cx+4,r[1]+66,q,0,'soft','p of B',{dy:-14,dx:-30}); }
  const M = Math.max(s.p,s.va,s.vb,s.E)*1.05, z = s.t ? 1 : 0; bars(g,g.R,M,[['A|momentum',s.p*z,'soft','−'+sf(s.p*z)],['B|momentum',s.p*z,'soft','+'+sf(s.p*z)],['A|energy / J',z*s.p**2/2/s.a,'qv'],['B|energy / J',z*s.p**2/2/s.b,'qv']],'Same size of momentum, different energy'); },
 read:s => [['Speed of A',sf(s.t ? s.va : 0)+' m/s'],['Speed of B',sf(s.t ? s.vb : 0)+' m/s'],['Total momentum','0 kg m/s']]});

sim('a2-collisions',{ctl:[['m1','Mass 1',1,5,.5,2,'kg'],['m2','Mass 2',1,5,.5,1,'kg'],['u1','Velocity u₁',1,6,.5,3,'m/s'],['u2','Velocity u₂',-6,.5,.5,0,'m/s'],['e','Bounciness (1 = elastic, 0 = stick)',0,1,.1,1,'']],
 init(s){ const M = s.m1+s.m2, P = s.m1*s.u1+s.m2*s.u2; s.v1 = (P-s.m2*s.e*(s.u1-s.u2))/M; s.v2 = (P+s.m1*s.e*(s.u1-s.u2))/M; s.t = s.seen ? -1 : .6; s.seen = 1; }, step(s,dt){ s.t += dt; return s.t >= 1.6; },
 draw(g,s){ const r = g.L, y = r[1]+r[3]*.6, w1 = 34+s.m1*9, w2 = 34+s.m2*9, k = r[2]*.38/6/1.3, cx = r[0]+r[2]*.5, a = s.t < 0, x1 = cx-w1/2+(a ? s.u1 : s.v1)*k*s.t, x2 = cx+w2/2+(a ? s.u2 : s.v2)*k*s.t; ground(g,r,y+2); cart(g,x1,y,w1,'1'); cart(g,x2,y,w2,'2'); const v1 = a ? s.u1 : s.v1, v2 = a ? s.u2 : s.v2; g.arrow(x1,y-56,v1*7,0,'qv','v₁'); g.arrow(x2,y-80,v2*7,0,'qv','v₂'); g.text(a ? 'Before the collision' : 'After the collision',r[0]+20,r[1]+22,{b:1,s:15});
  const P = s.m1*s.u1+s.m2*s.u2, E = (s.m1*s.u1**2+s.m2*s.u2**2)/2, F = (s.m1*s.v1**2+s.m2*s.v2**2)/2, M = Math.max(E,Math.abs(P))*1.05; s.E = E; s.F = F; s.P = P; bars(g,g.R,M,[['momentum|before',P,'soft'],['momentum|after',s.m1*s.v1+s.m2*s.v2,'soft'],['kinetic / J|before',E,'qv'],['kinetic / J|after',F,'qv']],'Totals for the two carts'); },
 read:s => [['v₁ after',sf(s.v1)+' m/s'],['v₂ after',sf(s.v2)+' m/s'],['Kinetic energy transferred',sf(Math.max(0,s.E-s.F))+' J'],['Type',s.e === 1 ? 'Elastic' : 'Inelastic']]});

sim('a2-circular',{ctl:[['r','Radius',.4,1.5,.1,1,'m'],['v','Speed',1,8,.5,4,'m/s'],['m','Mass',.1,1,.1,.3,'kg']],chk:[['cut','String breaks',false]],
 init(s){ s.th = .7; s.off = 0; s.was = 0; s.run = 0; }, keep(s){ if (s.cut && !s.was) s.off = 0; if (!s.cut) s.off = 0; s.was = s.cut; },
 step(s,dt){ if (s.cut) { s.off += s.v*dt*.5; return s.off > 4; } s.th += s.v/s.r*dt*.5; },
 draw(g,s){ const r = g.L, cx = r[0]+r[2]/2, cy = r[1]+r[3]*.53, k = Math.min(r[2],r[3])*.27, c = Math.cos(s.th), q = Math.sin(s.th), R = s.r*k; g.ring(cx,cy,R,'rule',2,[5,5]); g.dot(cx,cy,5,'ink'); const x = cx+R*c-q*s.off*k, y = cy-R*q-c*s.off*k; if (!s.cut) g.line([[cx,cy],[x,y]],'soft',2); const V = 14+s.v*8, a = s.v**2/s.r; g.arrow(x,y,-q*V,-c*V,'qv','v'); if (!s.cut) g.arrow(x,y,-c*Math.min(R*.85,12+a*2),q*Math.min(R*.85,12+a*2),'qa','a'); g.dot(x,y,7+s.m*8,'ink'); g.text(s.cut ? 'No force: straight along the tangent' : 'Seen from above',r[0]+20,r[1]+20,{b:1,s:15});
  const F = v => s.m*v*v/s.r; g.plot(g.R,{title:'Force needed grows with v²',x:[0,8,'speed / m s⁻¹'],y:[0,Math.max(2,F(8)*1.1),'force / N'],s:[{f:F,c:'qf'}],dot:[[s.v,F(s.v),'qf']]}); },
 read:s => [['Acceleration',(s.cut ? '0' : sf(s.v**2/s.r))+' m/s²'],['Force to the centre',(s.cut ? '0' : sf(s.m*s.v**2/s.r))+' N'],['Period',s.cut ? '–' : sf(2*Math.PI*s.r/s.v)+' s'],['Angular speed',s.cut ? '–' : sf(s.v/s.r)+' rad/s']]});

/* ---------- A.3 ---------- */
// A crate already moves to the right at u. A pull F at angle θ and friction act on it. All forces are constant.
// Colours: pull purple, friction red, weight and normal force amber, net force ink. mg is written for the weight, because W is work here.
// fit: on a wide screen the whole panel fits in the height of the window
sim('a3-work',{fit:1,h:590,hn:890,fh:340,
 ctl:[['F','Pulling force, F',10,100,1,50,'N'],['th','Angle of the pull, θ',0,180,5,30,'°'],['mu','Dynamic friction, μ<sub>d</sub>',0,.6,.01,.16,''],['m','Mass of the crate, m',12,60,.1,15.3,'kg'],['u','Speed at the start, u',1,6,.5,2,'m/s'],['s','Distance, s',1,10,.5,8,'m']],
 init(s){ const A = rad(s.th); s.Fx = s.th === 90 ? 0 : s.F*Math.cos(A); s.Fy = s.th === 180 ? 0 : s.F*Math.sin(A); s.N = s.m*g0-s.Fy; s.f = s.mu*s.N; s.Fn = s.Fx-s.f; s.a = s.Fn/s.m; if (Math.abs(s.a) < 1e-9) s.a = s.Fn = 0;
  const q = s.u*s.u+2*s.a*s.s; s.stops = q <= 1e-9; s.d1 = s.stops ? -s.u*s.u/2/s.a : s.s; s.end = s.stops ? -s.u/s.a : 2*s.s/(s.u+Math.sqrt(q)); s.t = s.end; delete s.go; },
 step(s,dt){ if (s.go === undefined) { s.go = 1; s.t = 0; } s.t = Math.min(s.end,s.t+dt); if (s.t >= s.end) { delete s.go; return true; } },
 // everything that depends on the time; at rest the friction only balances the pull
 now(s){ const done = s.t >= s.end, d = done ? s.d1 : s.u*s.t+s.a*s.t*s.t/2, stop = done && s.stops, rest = stop && Math.abs(s.Fx) <= s.f+1e-9, v = stop ? 0 : s.u+s.a*s.t; return {done,d,stop,rest,v,a:rest ? 0 : s.a,Fn:rest ? 0 : s.Fn,f:rest ? Math.abs(s.Fx) : s.f,fx:rest ? -s.Fx : -s.f,WF:s.Fx*d,Wf:-s.f*d,E:s.Fn*d}; },
 draw(g,s){ const n = this.now(s), W = g.W, H = g.H, low = H < 560 && g.wide, SH = low ? 208 : 270, y = low ? 118 : 146, vy = low ? 17 : 20, x0 = g.wide ? 110 : 84, x1 = W-(g.wide ? 130 : 96), k = (x1-x0)/10, x = x0+n.d*k, A = rad(s.th), kf = Math.min(low ? .5 : .72,72/Math.max(s.f,1));
  g.text(!s.t ? 'Start: the crate already moves to the right' : n.rest ? 'At rest: friction stopped it after '+sf(n.d)+' m' : n.stop ? 'v = 0 after '+sf(n.d)+' m: the pull can turn it back' : (s.a > 0 ? 'Speeding up' : s.a < 0 ? 'Slowing down' : 'Steady speed')+': the net work is '+(s.a > 0 ? 'positive' : s.a < 0 ? 'negative' : 'zero'),12,20,{b:1,s:W < 400 ? 15 : 16});
  g.line([[14,y+1],[W-14,y+1]],'ink',2.5); for (let i = 20; i < W-14; i += 14) g.line([[i,y+2],[i-6,y+8]],'soft',1.2);
  g.rect(x-32,y-46,64,46,'rule'); g.line([[x-32,y],[x-32,y-46],[x+32,y-46],[x+32,y],[x-32,y]],'ink',2); const cy = y-25;
  g.line([[x,cy],[x+56,cy]],'soft',1.5,[4,4]); if (s.th) { const c = g.c; c.beginPath(); c.arc(x,cy,20,-A,0); c.strokeStyle = COL.ink; c.lineWidth = 1.8; c.stroke(); if (s.th >= 20) { const q = clampR(12/Math.sin(A/2)), flat = s.th < 50 && s.F*kf < 26; g.text('θ',flat ? x+46 : x+q*Math.cos(A/2),flat ? cy+11 : cy-q*Math.sin(A/2),{a:'center',b:1,s:14}); } }
  const L = Math.max(16,s.F*kf); vec(g,x,cy,L*Math.cos(A)+(s.th <= 90 ? 32 : -32)*Math.cos(A)**2,-L*Math.sin(A),'qp','F');
  if (n.f > .05) { const l = Math.max(14,n.f*kf), r = n.fx > 0; g.arrow(x+(r ? 32 : -32),y-5,r ? l : -l,0,'qf',''); g.text('f',x+(r ? 32+l+8 : -32-l-8),y-7,{a:r ? 'left' : 'right',b:1,s:15,c:'qf'}); } else g.text('f = 0',x-40,y-7,{a:'right',b:1,s:14,c:'qf'});
  const len = (q,z,m) => Math.abs(q) < 1e-6 ? 0 : Math.sign(q)*Math.min(m,Math.max(12,Math.abs(q)*z)); [[len(n.v,6,84),'qv','v'],[len(n.a,14,g.wide ? 84 : 62),'qa','a'],[len(n.Fn,1,g.wide ? 84 : 62),'ink','F_{net}']].forEach((r,i) => vec(g,x,y+(low ? 18 : 22)+i*vy,r[0],0,r[1],r[2]));
  const ys = y+(low ? 70 : 88); g.line([[x0,ys],[x1,ys]],'soft',1.5); for (let i = 0; i <= 10; i += 2) { g.line([[x0+i*k,ys],[x0+i*k,ys+5]],'soft',1.5); g.text(i+(i === 10 ? ' m' : ''),x0+i*k,ys+15,{a:'center',s:13,c:'soft'}); } g.arrow(x0,ys,n.d*k,0,'qx',''); g.text('s',x0-9,ys,{a:'right',b:1,s:15,c:'qx'});
  // net force against distance: the area is the net work
  const wG = g.wide ? W*.52 : W, B = g.wide ? [wG,SH+6,W-wG,H-SH-10] : [0,SH+316,W,H-SH-320], lo = Math.max(100,-s.Fn*1.15);
  const p = g.plot(g.wide ? [0,SH+6,wG,H-SH-10] : [0,SH+6,W,300],{title:'Net force against distance',x:[0,10,'distance s / m'],y:s.Fn < 0 ? [-lo,lo*.45,'net force / N'] : s.Fn > 60 ? [-30,150,'net force / N'] : [-15,75,'net force / N'],s:[{f:() => s.Fn,to:Math.max(n.d,.001),c:'ink',fill:1,w:3.5},...(n.rest ? [{p:[[n.d,s.Fn],[n.d,0]],c:'ink',dash:[5,4],w:2}] : [])],dot:[[n.d,n.Fn,'ink']]});
  const z = p.R-p.l < 290 ? 13 : 15; rich(g,'F_{net} = F cos θ − μ_dN = '+pm(s.Fn)+' N',p.l+8,p.t+6,{b:1,s:z}); rich(g,'area = F_{net}s = ΔE_k = '+pm(n.E)+' J',p.l+8,p.t+26,{b:1,s:z,c:'qv'});
  // works and change of kinetic energy, with one scale for the whole run
  const by = B[1]+B[3]-44, t = B[1]+66, V = [n.WF,n.Wf,n.E], M = [s.Fx*s.d1,-s.f*s.d1,s.Fn*s.d1], up = Math.max(0,...M), dn = Math.max(0,...M.map(q => -q)), kk = (by-t-(dn > 0 ? 24 : 4))/Math.max(up+dn,1e-9), z0 = t+up*kk, cw = (B[2]-28)/3; rich(g,'W_{pull} + W_{friction} = ΔE_k',B[0]+14,B[1]+14,{b:1,s:15}); g.line([[B[0]+14,z0],[B[0]+B[2]-14,z0]],'soft',1.5);
  [['W_{pull}','Fs cos θ','qp'],['W_{friction}','−fs','qf'],['ΔE_k','½m(v² − u²)','qv']].forEach(([a,b,c],i) => { const cx = B[0]+14+cw*(i+.5), h = V[i]*kk, bw = Math.min(54,cw*.5); g.rect(cx-bw/2,Math.min(z0,z0-h),bw,Math.abs(h),c); g.text(pm(V[i])+' J',cx,V[i] < -1e-9 ? z0-h+13 : z0-Math.max(h,0)-12,{a:'center',b:1,s:14}); rich(g,a,cx,by+14,{a:'center',b:1,s:15,c}); rich(g,b,cx,by+34,{a:'center',b:1,s:14}); }); },
 fbt:'Free-body diagram of the crate',
 fbd(s){ const n = this.now(s), Fmax = Math.max(s.m*g0,s.N,s.F,n.f), small = [[s.F],[n.f]].some(([q]) => q > .05 && q/Fmax < .16), f = [[0,s.N,'N = mg − F sin θ','qt'],[0,-s.m*g0,'mg','qt'],[s.Fx,s.Fy,'F','qp']]; if (s.th > 0 && s.th < 180 && s.th !== 90) f.push([s.Fx,0,'F cos θ','qp',{dash:1}]); if (n.f > .05) f.push([n.fx,0,n.rest ? 'f' : 'f = μ_dN','qf']);
  return {b:[{f,cap:170,ang:s.th >= 20 ? rad(s.th) : 0}],n:[n.rest ? (n.f > .05 ? 'F_{net} = 0: f balances F cos θ' : 'F_{net} = 0: no force along the floor') : 'F_{net} = F cos θ − f = '+pm(n.Fn)+' N',...(small ? ['Very small forces are drawn longer.'] : [])]}; },
 forms(s){ const n = this.now(s); return n.rest ? [['vertical balance','N = mg - F sin θ'],['at rest','v = 0text{,  }a = 0'],['f balances F',s.Fx < 0 ? 'f = -F cos θ' : 'f = F cos θ'],['while sliding','f = μ_d N'],['work by the pull','W_{text{pull}} = Fs cos θ'],['work by friction','W_{text{friction}} = -μ_d N s'],['E<sub>k</sub> all gone','ΔE_k = -½m u^2']] : [['vertical balance','N = mg - F sin θ'],['friction, sliding','f = μ_d N'],['net force','F_{text{net}} = F cos θ - f'],['acceleration','a = F_{text{net}} / m'],['work by the pull','W_{text{pull}} = Fs cos θ'],['work by friction','W_{text{friction}} = -fs'],['resultant work','W_{text{pull}} + W_{text{friction}} = ΔE_k']]; },
 read(s){ const n = this.now(s); return [['Friction',sf(n.f)+' N',n.rest ? (s.Fx < 0 ? 'f = -F cos θ' : 'f = F cos θ') : 'f = μ_d N'],['Net force',pm(n.Fn)+' N','F_{text{net}} = F cos θ '+(n.rest && s.Fx < 0 ? '+' : '-')+' f'],['Acceleration',pm(n.a)+' m/s²','a = F_{text{net}} / m'],['Velocity',sf(n.v)+' m/s','v = u + at'],['Work by the pull',pm(n.WF)+' J','Fs cos θ'],['Work by friction',pm(n.Wf)+' J','-fs'],['Change in kinetic energy',pm(n.E)+' J','½m(v^2 - u^2)']]; }});

sim('a3-energy',{sweep:'x',ctl:[['x','Multiply speed, height and stretch by',0,3,.1,1.5,'×']],
 draw(g,s){ const n = s.x; bars(g,g.L,9,[['Kinetic|½mv²',n*n,'qv',sf(n*n)+' ×'],['Gravitational|mgh',n,'qp',sf(n)+' ×'],['Elastic|½kx²',n*n,'qp',sf(n*n)+' ×']],'Energy, compared with 1 ×');
  g.plot(g.R,{title:'Square or straight line?',x:[0,3,'multiplier'],y:[0,9.5,'energy (1 × = 1)'],s:[{f:q=>q*q,c:'qv',n:'kinetic, elastic',at:.72,dx:-126},{f:q=>q,c:'qp',n:'gravitational',at:.62,dy:16}],dot:[[n,n*n,'qv'],[n,n,'qp']]}); },
 read:s => [['1000 kg car at '+sf(10*s.x)+' m/s',sf(.5*(10*s.x)**2)+' kJ'],['1000 kg car raised '+sf(5*s.x)+' m',sf(g0*5*s.x)+' kJ'],['Spring, 800 N/m, stretched '+sf(5*s.x)+' cm',sf(400*(.05*s.x)**2)+' J']]});

sim('a3-conservation',{ctl:[['h','Starting height',1,6,.5,4,'m'],['m','Mass',20,100,5,60,'kg'],['f','Friction',0,10,1,0,'']],
 // the skater's height is h·(x/5)², solved step by step along the track; friction force ≈ μmg cos(slope)
 init(s){ s.x = -5; s.v = 0; s.th = 0; s.t = 0; s.H = 0; if (!s.seen) { for (let i = 0; i < 60; i++) s.S.step(s,.012); } s.seen = 1; },
 step(s,dt){ const Y = x => s.h*x*x/25, sl = x => 2*s.h*x/25, mu = s.f*.012, N = 8; for (let i = 0; i < N; i++) { const h = dt/N, q = sl(s.x), c = 1/Math.hypot(1,q); if (s.stop) break; let a = -g0*q*c, fr = mu*g0*c; if (Math.abs(s.v) < .02 && mu && Math.abs(a) <= fr) { s.v = 0; s.stop = 1; break; } const x0 = s.x; s.v += a*h; s.x += s.v*c*h; const ds = Math.abs(s.x-x0)/c; s.H += fr*ds; const e = g0*(s.h-Y(s.x))-s.H; const sg = Math.sign(s.v) || 1; if (e <= 0) { if (Math.abs(s.x) > .05 && Math.abs(q) > mu) { s.v = -Math.sign(s.x)*1e-3; } else { s.v = 0; s.stop = 1; } } else s.v = sg*Math.sqrt(2*e); } s.t += dt; if (s.stop) { s.stop = 0; return true; } },
 draw(g,s){ const r = g.L, k = (r[2]-60)/10, kv = Math.min(k,(r[3]-120)/6), X = x => r[0]+r[2]/2+x*k, Y = y => r[1]+r[3]-40-y*kv, p = []; for (let i = -50; i <= 50; i++) p.push([X(i/10),Y(s.h*(i/10)**2/25)]); g.poly([...p,[X(5),Y(0)+16],[X(-5),Y(0)+16]],'panel'); g.line(p,'ink',3); const y = s.h*s.x**2/25; person(g,X(s.x),Y(y)-2,s.v < 0 ? -1 : 1); g.text('Skater in a bowl',r[0]+20,r[1]+20,{b:1,s:15}); if (Math.abs(s.v) > .3) g.arrow(X(s.x),Y(y)-66,s.v*7,0,'qv','v');
  const E = s.m*g0*s.h/1000, ep = s.m*g0*y/1000, th = s.m*s.H/1000, ek = Math.max(0,E-ep-th); s.e = [ek,ep,th,E]; bars(g,g.R,E*1.05,[['kinetic',ek,'qv'],['potential',ep,'qp'],['thermal',th,'qt'],['total',E,'soft']],'Energy / kJ'); },
 read:s => [['Speed',sf(Math.sqrt(2*s.e[0]*1000/s.m))+' m/s'],['Kinetic + potential',sf(s.e[0]+s.e[1])+' kJ'],['Greatest possible speed',sf(Math.sqrt(2*g0*s.h))+' m/s']]});
SIMS['a3-conservation'].init = (f => s => { s.S = SIMS['a3-conservation']; f(s); })(SIMS['a3-conservation'].init);

sim('a3-power',{ctl:[['P','Engine power',10,120,5,40,'kW'],['c','Air resistance',.2,1.2,.1,.5,'N s²/m²']],
 init(s){ s.v = 0; s.t = 0; s.x = 0; s.vm = Math.cbrt(s.P*1000/s.c); if (!s.seen) for (let i = 0; i < 300; i++) s.S.step(s,.01); s.seen = 1; },
 step(s,dt){ for (let i = 0; i < 10; i++) { const h = dt*.4, F = Math.min(6000,s.P*1000/Math.max(s.v,.1)); s.a = (F-s.c*s.v**2)/1200; s.v += s.a*h; s.x += s.v*h; } s.t += dt*4; return s.t > 70; },
 draw(g,s){ const r = g.L, y = r[1]+r[3]*.64, x = r[0]+r[2]/2; ground(g,r,y+2); for (let i = 0; i < 7; i++) { const q = r[0]+20+((i*r[2]/6-s.x*4)%(r[2])+r[2]*1)%r[2]*.93; g.line([[q,y+10],[q+18,y+10]],'soft',3); } g.poly([[x-52,y-10],[x-48,y-30],[x-26,y-34],[x-12,y-52],[x+20,y-52],[x+34,y-32],[x+54,y-26],[x+54,y-10]],'soft'); g.dot(x-30,y-9,10,'ink','bg'); g.dot(x+32,y-9,10,'ink','bg'); const F = Math.min(6000,s.P*1000/Math.max(s.v,.1)), R = s.c*s.v**2, k = .014; g.arrow(x+58,y-28,F*k+4,0,'qf','drive',{dy:-14,dx:-30}); if (R > 100) g.arrow(x-56,y-28,-R*k-4,0,'qf','resistance',{dy:-14,dx:40}); g.text(s.a < .02 ? 'Forces balance: top speed' : 'Speeding up',r[0]+20,r[1]+22,{b:1,s:15});
  g.plot(g.R,{title:'Drive force falls, resistance grows',x:[0,80,'speed / m s⁻¹'],y:[0,6.5,'force / kN'],s:[{f:v=>Math.min(6,s.P/Math.max(v,.1)),c:'qf',n:'drive P/v',at:.2,dx:16,dy:-8},{f:v=>s.c*v*v/1000,c:'soft',n:'resistance',at:.97,dx:-92,dy:4}],dot:[[s.v,F/1000,'qf'],[s.v,R/1000,'soft']]}); },
 read:s => [['Speed',sf(s.v)+' m/s'],['Acceleration',sf(Math.max(0,s.a))+' m/s²'],['Top speed',sf(s.vm)+' m/s']]});
SIMS['a3-power'].init = (f => s => { s.S = SIMS['a3-power']; f(s); })(SIMS['a3-power'].init);

const FUEL = [['Coal',25e6],['Petrol',46e6],['Natural gas',55e6],['Uranium-235',8.0e13]];
sim('a3-efficiency',{sweep:'a',h:400,hn:430,sel:[['fu','Fuel',FUEL.map(f => f[0])]],ctl:[['a','Boiler and turbine',.1,1,.05,.45,''],['b','Generator',.5,1,.05,.9,'']],
 draw(g,s){ const H = Math.min(150,g.H*.36), y = 74, W = g.W, x0 = 24, x1 = W*.34, x2 = W*.64, x3 = W-(g.wide ? 150 : 74), h1 = H*s.a, h2 = h1*s.b, B = g.H-52, fs = g.wide ? 15 : 13;
  const down = (x,yt,h,c) => { if (h < .5) return; const R = 20, q = g.c; q.beginPath(); q.moveTo(x,yt); q.quadraticCurveTo(x+R+h,yt,x+R+h,yt+R+h); q.lineTo(x+R+h,B-14); q.lineTo(x+R+h/2,B); q.lineTo(x+R,B-14); q.lineTo(x+R,yt+h+R); q.quadraticCurveTo(x+R,yt+h,x,yt+h); q.closePath(); q.fillStyle = COL[c]; q.fill(); };
  down(x1,y+h1,H-h1,'qt'); down(x2,y+h2,h1-h2,'qt'); g.rect(x0,y,x1-x0+1,H,'qx'); g.rect(x1,y,x2-x1+1,h1,'qx'); g.poly([[x2,y],[x3,y],[x3+18,y+h2/2],[x3,y+h2],[x2,y+h2]],'qx');
  g.text('Sankey diagram: width shows energy',24,20,{b:1,s:15}); g.text('Fuel 100%',x0,y-16,{b:1,s:fs}); g.text(`Turbine ${sf(s.a*100)}%`,x1,y-16,{b:1,s:fs}); g.text(`Electrical ${sf(s.a*s.b*100)}%`,x3+(g.wide ? 26 : 10),g.wide ? y+h2/2 : y-16,{b:1,s:fs,a:g.wide ? 'left' : 'center'}); g.text(`thermal ${sf((1-s.a)*100)}%`,x1+10,B+16,{b:1,s:fs}); if (h1-h2 > .5) g.text(`thermal ${sf((s.a-s.a*s.b)*100)}%`,x2+10,B+16,{b:1,s:fs}); },
 read:s => { const n = s.a*s.b; return [['Overall efficiency',sf(n*100)+'%'],['Energy needed for 1 GJ of electricity',sf(1/n)+' GJ'],[FUEL[s.fu][0]+' needed',(m => m > .1 ? sf(m)+' kg' : sf(m*1e6)+' mg')(1e9/n/FUEL[s.fu][1])]]; }});
