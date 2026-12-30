// Crash, then slide. t = 0 when the cars touch. Contact lasts TC, with a constant force between the cars.

const TC = .1, CAR = 4.4, GR = 9.8;
sim('a2-collisions',{h:500,hn:640,
 sel:[['fast','Playback speed',['Slow motion','Real time']]],
 ctl:[['u','Velocity of the moving car, u',5,30,.1,15,'m/s'],['mu','Dynamic friction, μ<sub>d</sub>',.3,.9,.01,.7,''],['m1','Mass of the moving car, m<sub>1</sub>',800,2000,50,1500,'kg'],['m2','Mass of the car at rest, m<sub>2</sub>',800,2000,50,1000,'kg']],
 init(s){ s.v = s.m1*s.u/(s.m1+s.m2); s.a = s.mu*GR; s.d = s.v*s.v/2/s.a; s.end = TC+s.v/s.a; s.t0 = -8/s.u; s.t = s.t0; },
 step(s,dt){ s.t += dt*(s.fast ? 1 : .2); if (s.t >= s.end) { s.t = s.end; return true; } return false; },
 v1:(s,t) => t < 0 ? s.u : t < TC ? s.u-(s.u-s.v)*t/TC : Math.max(0,s.v-s.a*(t-TC)),
 v2:(s,t) => t < 0 ? 0 : t < TC ? s.v*t/TC : Math.max(0,s.v-s.a*(t-TC)),
 draw(g,s){ const S = this, t = s.t, c = Math.min(Math.max(t,0),TC), q = Math.max(0,t-TC), sl = s.v*q-s.a*q*q/2, crush = s.u*c-s.u*c*c/2/TC, rear = s.v*c*c/2/TC+sl, front = t < 0 ? s.u*t : rear+crush;
  const W = g.W, span = Math.max(38,s.d+24), k = W/span, X = x => (x+13)*k, y = g.wide ? 150 : 128, hgt = Math.max(16,1.45*k);
  g.rect(0,y,W,26,'rule'); for (let x = -12; x < span; x += 4) g.rect(X(x),y+12,1.8*k,2.5,'bg');
  // car: x is the position of its left end, len its length now
  const car = (x,len,col,n) => { const a = X(x), w = len*k, r = hgt*.24, b = y-r*.6; g.poly([[a,b],[a,b-hgt*.5],[a+w*.2,b-hgt*.55],[a+w*.32,b-hgt],[a+w*.68,b-hgt],[a+w*.82,b-hgt*.55],[a+w,b-hgt*.45],[a+w,b]],col); g.poly([[a+w*.27,b-hgt*.56],[a+w*.36,b-hgt*.9],[a+w*.64,b-hgt*.9],[a+w*.74,b-hgt*.56]],'bg',.75); for (const f of [.2,.8]) { g.dot(a+w*f,y-r,r,'ink'); g.dot(a+w*f,y-r,r*.45,'rule'); } if (k > 14) g.text(n,a+w/2,b-hgt*.25,{a:'center',s:14,b:1,h:0,c:'bg'}); };
  const c1 = CAR-crush*.55, c2 = CAR-crush*.45, x0 = s.v*TC/2+CAR;
  if (sl > .05) g.rect(X(rear-sl),y+3,Math.max(0,sl*k),4,'ink',.55);
  car(front-CAR,c1+crush*.0,'qx','1'); car(rear+CAR-c2,c2,'qv','2');
  // tape measure from the front of car 2 at the start of the slide
  const ty = y+44; g.line([[X(x0),ty-14],[X(x0),ty+8]],'soft',1.5,[4,3]); g.line([[X(x0+12),y-8],[X(x0+12),ty+8]],'qf',2.5); g.text(g.wide ? 'real cars stopped here, 12 m' : '12 m mark',X(x0+12)+(g.wide ? 8 : 0),ty+18,{a:g.wide ? 'left' : 'center',b:1});
  if (t > TC) { g.line([[X(x0),ty],[X(x0+sl),ty]],'ink',3); g.text('slide '+sf(sl)+' m',X(x0),ty+18,{a:g.wide ? 'right' : 'center',b:1}); }
  const V1 = S.v1(s,t), V2 = S.v2(s,t), vy = y-hgt-24; { const kv = Math.min(k*.16,(g.wide ? 90 : 46)/s.u), xa = X(front-CAR/2), xb = X(rear+CAR/2), both = t >= TC;
   if (V1 > .2) vec(g,xa,vy,V1*kv,0,'qv',both ? '' : 'v_1'); if (V2 > .2 && !(t < TC && V2*kv < 5)) vec(g,xb,vy,V2*kv,0,'qv',both ? 'v' : 'v_2');
   if (t > 0 && t < TC) { const cx = X(front), l = 58, q = Math.min(s.m1,s.m2); vec(g,cx-6,vy-18,-l,0,'qp','F_1'); vec(g,cx+6,vy-18,l,0,'qp','F_2'); vec(g,cx-6,vy-36,-l*q/s.m1,0,'qa','a_1'); vec(g,cx+6,vy-36,l*q/s.m2,0,'qa','a_2'); }
   else if (both && t < s.end) { const l = Math.min(46,X(rear)-52); vec(g,X(rear)-6,y+15,-Math.max(16,l),0,'qp','F_{net} = f',{s:14}); vec(g,xa,vy-20,-Math.max(16,Math.min(46,xa-20)),0,'qa','a',{s:14}); }
   else rich(g,both ? 'v = 0,  a = 0,  F_{net} = 0' : 'a = 0,  F_{net} = 0',both ? xa : Math.max(8,xa-40),both ? vy : vy-20,{b:1,s:14}); }
  g.text(t < 0 ? 'Before the crash' : t < TC ? 'During the crash: equal and opposite forces' : t < s.end ? 'Sliding: friction acts' : 'Stopped',12,20,{b:1,s:16});
  // totals
  const top = g.wide ? 232 : 206, bw = g.wide ? W*.44 : W, bx = 16, L = bw-44, P0 = s.m1*s.u, E0 = P0*s.u/2, p1 = s.m1*V1, p2 = s.m2*V2, e1 = s.m1*V1*V1/2, e2 = s.m2*V2*V2/2;
  const bar = (yy,title,a,b,z,rest) => { rich(g,title,bx,yy,{b:1,s:15}); g.rect(bx,yy+14,L,28,'panel'); g.rect(bx,yy+14,L*a/z,28,'qx'); g.rect(bx+L*a/z,yy+14,L*b/z,28,'qv'); g.line([[bx+L,yy+10],[bx+L,yy+46]],'ink',2); const f = (a+b)/z; g.text(Math.round(f*100)+'% of the start',bx,yy+58,{s:14}); if (f < .97) g.text(rest,bx+L,yy+58,{s:14,a:'right',c:'soft'}); };
  bar(top+(g.wide ? 14 : 0),'Total momentum, p = m_1v_1 + m_2v_2',p1,p2,P0,t >= TC ? 'the road takes it' : ''); bar(top+(g.wide ? 112 : 84),g.wide ? 'Kinetic energy, E_k = ½m_1v_1² + ½m_2v_2²' : 'E_k = ½m_1v_1² + ½m_2v_2²',e1,e2,E0,'transferred'); if (g.wide) { g.dot(bx+7,top+206,6,'qx'); g.text('car 1',bx+18,top+206); g.dot(bx+77,top+206,6,'qv'); g.text('car 2',bx+88,top+206); }
  const r = g.wide ? [W*.46,top-22,W*.54,g.H-top+18] : [0,380,W,256];
  const pp = g.plot(r,{title:'Velocity of each car',x:[s.t0,s.end*1.05,'time / s'],y:[0,s.u*1.25,'velocity / m s⁻¹'],s:[{f:x => S.v1(s,x),to:t,c:'qx',w:3.5},{f:x => S.v2(s,x),to:t,c:'qv',w:2.5}],dot:[[t,V1,'qx'],[t,V2,'qv']]}); eqs(g,pp,[['before: v_1 = u','qx'],['slide: v − μ_dgt','qv']]);
 },
 fbd(s){ const t = s.t, W1 = s.m1*g0, W2 = s.m2*g0, M = s.m1+s.m2;
  if (t < 0) return {b:[{t:'Car 1',f:[[0,W1,'N_1 = m_1g','qp'],[0,-W1,'W_1 = m_1g','qt']]},{t:'Car 2',f:[[0,W2,'N_2 = m_2g','qp'],[0,-W2,'W_2 = m_2g','qt']]}],n:['Before the crash: F_{net} = 0 for each car']};
  if (t < TC) { const F = s.m2*s.v/TC, k = Math.max(W1,W2)*1.1; return {b:[{t:'Car 1',f:[[0,W1,'N_1','qp'],[0,-W1,'W_1','qt'],[-k,0,'F_1','qf']]},{t:'Car 2',f:[[0,W2,'N_2','qp'],[0,-W2,'W_2','qt'],[k,0,'F_2','qf']]}],n:['F_2 = −F_1,  size '+sf(F/1000)+' kN','F is not to the scale of N and W']}; }
  const f = t < s.end ? s.mu*M*g0 : 0; return {b:[{t:'Both cars, locked together',f:[[0,M*g0,'N = mg','qp'],[0,-M*g0,'W = mg','qt'],[-f,0,'f = μ_dN','qf']]}],n:[f ? 'F_{net} = f = '+sf(f/1000)+' kN, backwards' : 'Stopped: F_{net} = 0']}; },
 forms:() => [['crash','m_1u = (m_1 + m_2)v'],['so','v = frac{m_1u}{m_1 + m_2}'],['slide','f = μ_d N = μ_d mg'],['second law','a = f / m = μ_d g'],['stops after','s = frac{v^2}{2a}'],['backwards in time','u = frac{m_1 + m_2}{m_1} sqrt{2μ_d gs}']],
 read(s){ const t = s.t, q = Math.max(0,t-TC), F = t < 0 ? 'u' : t < TC ? 'u - a_1t' : 'v - μ_d gt'; return [['Velocity of car 1',sf(this.v1(s,t))+' m/s',F],['Velocity of car 2',sf(this.v2(s,t))+' m/s',t < 0 ? 'v_2 = 0' : t < TC ? 'a_2t' : 'v - μ_d gt'],['Just after the crash',t >= TC ? sf(s.v)+' m/s' : '–','v = m_1u / (m_1 + m_2)'],['Deceleration in the slide',t >= TC ? sf(s.a)+' m/s²' : '–','a = μ_d g'],['Friction',t >= TC && t < s.end ? sf(s.a*(s.m1+s.m2)/1000)+' kN' : '0 N','f = μ_d(m_1 + m_2)g'],['Slide so far',sf(s.v*q-s.a*q*q/2)+' m','s = vt - ½at^2']]; }
});
