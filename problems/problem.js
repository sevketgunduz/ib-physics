// The index of problems, and the page of one problem: situation, prediction, simulation, parts, stepped solutions, self-marking.
{
const page = document.getElementById('page'), blank = () => ({txt:{},pick:{},open:{},fill:{},tick:{}});
let GAME = null, P = null, KEY = '', S = blank(), R = null, total = 0;
const stored = p => { let o = {}; try { o = JSON.parse(localStorage.getItem('ibp-'+p.id)) || {}; } catch (e) {} return Object.assign(blank(),o); };
const marks = p => p.parts.reduce((n,q) => n+q.pts.length,0);
const save = () => { try { localStorage.setItem(KEY,JSON.stringify(S)); } catch (e) {} };
const name = p => p.n || p.k, by = k => P.parts.find(p => p.k === k);
const el = q => page.querySelector(q);
const near = (x,a,t = .02) => Math.abs(x-a) <= Math.abs(a)*t+1e-9;
// an answer rounded to two figures counts as well, unless it is a known mistake
const right = (x,B) => near(x,B.a,B.tol) || B.alt && near(x,B.alt) || near(x,+B.a.toPrecision(2),.001) && !(B.traps || []).some(q => near(x,q[0],.001));
// numbers such as 1,5  1.5e5  1.5 × 10^5  1.5 × 10⁵
const parse = v => parseFloat(String(v).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g,m => '^'+[...m].map(c => '0123456789-'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c)]).join('')).replace(/[−–]/g,'-').replace(/\s/g,'').replace(',','.').replace(/[×x*·]10\^?/i,'e'));

const at = () => PROBLEMS.indexOf(P);
const turn = () => { const i = at(), a = PROBLEMS[i-1], b = PROBLEMS[i+1]; return `<nav class="turn" aria-label="Other problems">${a ? `<a href="#${a.slug}">Previous: ${a.t}</a>` : ''}<a href="#${key(P.theme)}">${P.theme} Problems</a><a href="#all">All problems</a>${b ? `<a href="#${b.slug}">Next: ${b.t}</a>` : ''}</nav>`; };
// the bar on every page: the switch to the concept map keeps the place, and the codes open the groups
const CODES = () => [...new Set(PROBLEMS.map(p => p.theme))], key = c => c.toLowerCase().replace('.',''), linkOf = slug => PROBLEM_LINKS.find(x => x[0] === slug);
const bar = (code,to,fix) => { const b = document.getElementById('bar'); b.className = fix ? 'fix' : ''; b.innerHTML = `<nav class="switch" aria-label="Concept map or problems"><a href="${SITE.map}${to ? '#'+to : ''}">Concept map</a><a href="#all" aria-current="true">Problems</a></nav><nav id="tabs" class="scroll" aria-label="Problem groups">${CODES().map(c => `<a href="#${key(c)}"${c === code ? ' aria-current="true"' : ''} title="${c} Problems: ${THEMES[c]}">${c}</a>`).join('')}</nav>`; const on = b.querySelector('#tabs [aria-current]'); if (on) on.parentNode.scrollLeft = on.offsetLeft-60; };
const chips = slug => { const l = linkOf(slug); return l ? `<div class="near"><span>Concepts you need</span>${l[3].map(n => `<a href="${SITE.map}#${n}">${IDEAS[n] || n}</a>`).join('')}</div>` : ''; };
PROBLEM_CHIPS = chips;
const ideas = slug => { const l = PROBLEM_LINKS.find(x => x[0] === slug); return l ? `<section class="band tone" id="ideas"><div class="in"><h2>Ideas behind this problem</h2><p class="lead">Open these pages of the concept map if a part was difficult.</p><ul class="ideas">${l[3].map(n => `<li><a href="${SITE.map}#${n}"><small>${n[0].toUpperCase()}.${n[1]}</small>${IDEAS[n] || n}</a></li>`).join('')}</ul></div></section>` : ''; };
PROBLEM_IDEAS = ideas;
const view = () => `<section class="band top"><div class="in"><div><p class="kick"><a href="#${key(P.theme)}">${P.theme} Problems</a> ${P.sub}</p><h1>${P.t}</h1>${P.situation.map(x => `<p>${T(x)}</p>`).join('')}${P.table ? `<table class="data"><thead><tr>${P.table.h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${P.table.r.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}${P.quote ? `<blockquote>${P.quote}</blockquote>` : ''}<p>${T(P.ask)}</p>${chips(P.slug)}</div><div>${P.scene}</div></div></section>
<nav class="jump scroll" aria-label="Sections"><button data-go="simulation">Simulation</button>${LEVELS.map((l,i) => !P.parts.some(p => p.L === i) ? '' : `<button data-go="level-${i+1}">${l[0]}</button>`).join('')}<button data-go="results">Results</button></nav>
<section class="band" id="simulation"><div class="in"><h2>Predict, then watch</h2><p style="margin-top:.6em">${P.predict.q}</p><div class="opts" id="pre">${P.predict.o.map((o,i) => `<button class="opt" data-pre="${i}">${o}</button>`).join('')}</div><p class="say" id="presay" aria-live="polite"></p>
<div id="simwrap" hidden><div class="simbox" id="sim"></div><h3 style="margin-top:22px">Things to try</h3><ul class="try">${P.look.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="band" style="padding-top:0"><div class="in"><h2>Solve it</h2><p style="margin-top:.6em">Work on paper first. ${total} marks in all. Use ${P.g || 'g = 9.8 m s⁻²'}. Open a solution only after you have tried the part.</p>
${LEVELS.map((l,i) => !P.parts.some(p => p.L === i) ? '' : `<section class="lev" id="level-${i+1}"><header><h2>${l[0]}</h2><p>${l[1]}</p></header>${P.parts.filter(p => p.L === i).map(p => `<article class="part" id="part-${name(p)}"><div class="k">${name(p)}</div><div><p class="q">${T(p.q)} <span class="mk">[${p.pts.length}]</span></p>
${p.pics ? `<div class="pics">${p.pics.map((s,j) => `<button class="opt" data-pic="${p.k}" data-i="${j}" aria-label="Option ${'ABC'[j]}">${s}<b>${'ABC'[j]}</b></button>`).join('')}</div>` : p.num ? `<form class="num" data-num="${p.k}"><label class="sr" for="n-${p.k}">Your answer to part ${name(p)}</label><input id="n-${p.k}" inputmode="decimal" autocomplete="off" placeholder="Answer"><span>${p.num.u}</span><button class="btn">Check</button></form>` : `<label class="sr" for="t-${p.k}">Your answer to part ${name(p)}</label><textarea id="t-${p.k}" data-txt="${p.k}" placeholder="Your answer, or a note that you did it on paper"></textarea>`}
<p class="say" id="say-${p.k}" aria-live="polite"></p><div class="acts"><button class="btn alt" data-hint="${p.k}">Hint</button><button class="btn alt" data-next="${p.k}">Show the solution</button></div><p class="say" id="hint-${p.k}" hidden>${T(p.hint)}</p><ol class="sol" id="sol-${p.k}"></ol><div id="marks-${p.k}"></div></div></article>`).join('')}</section>`).join('')}</div></section>
<section class="band top" id="results"><div class="in" style="display:block"><h2>The whole solution in one line</h2><p>${P.chainText}</p><ol class="chain n${P.chain.length}">${P.chain.map(c => `<li>${c[0]}<b>${c[1]}</b>${c[2]}</li>`).join('')}</ol></div></section>
${ideas(P.slug)}<section class="band"><div class="in"><h2>Your results</h2><div class="bars" id="bars"></div><p class="first" id="first"></p><div class="acts"><button class="btn" id="copy">Copy my results</button><button class="btn alt" id="clear">Start again</button></div><p class="say" id="copied" aria-live="polite"></p></div></section>
<section class="band tone"><div class="in"><details><summary>For the teacher: marks, skills and typical errors</summary><p>The R codes name the kind of reasoning. The other codes are micro-skills from the syllabus and skills map. Give a mark for correct work that uses a wrong value from an earlier part.</p><table class="stack"><thead><tr><th>Part</th><th>Mark point</th><th>Reasoning</th><th>Skill</th><th>Typical error</th></tr></thead><tbody>${P.parts.map(p => p.pts.map((m,i) => `<tr><td data-l="Part">${name(p)}${i+1}</td><td data-l="Mark point">${m[0]}</td><td data-l="Reasoning" style="white-space:nowrap">${m[1]} ${RS[m[1]]}</td><td data-l="Skill" style="white-space:nowrap">${m[2]}</td>${i ? '<td></td>' : `<td data-l="Typical error">${p.err}</td>`}</tr>`).join('')).join('')}</tbody></table></details>
<details><summary>Where this problem comes from</summary><ul class="src">${[P.book,...METHODS].map(x => `<li>${x}</li>`).join('')}</ul></details>${turn()}</div></section>`;

/* ---------- parts ---------- */
const say = (id,ok,html) => { const e = el('#'+id); e.className = 'say '+(ok === null ? '' : ok ? 'ok' : 'no'); e.innerHTML = html; };
function check(k) { const p = by(k), x = parse(S.txt[k]); if (!isFinite(x)) return say('say-'+k,null,'Type a number first.');
  if (right(x,p.num)) return say('say-'+k,true,'<b>Correct.</b> Open the solution to compare your steps.');
  const t = p.num.traps.find(q => Math.abs(x-q[0]) <= Math.abs(q[0])*.012); say('say-'+k,false,'<b>Not yet.</b> '+(t ? t[1] : 'Use the hint, or compare your steps with the solution.')); }
function pick(k) { const p = by(k), i = S.pick[k]; if (i === undefined) return; page.querySelectorAll(`[data-pic="${k}"]`).forEach((b,j) => b.classList.toggle('pick',j === i)); say('say-'+k,i === p.a,`<b>${i === p.a ? 'Correct.' : 'Not this one.'}</b> ${p.fbs[i]}`); }
// open[k] = steps on show. A step with a blank keeps its working hidden until fill[k+i] is set.
const shown = (p,i) => !p.steps[i].blank || S.fill[p.k+i];
function draw(k) { const p = by(k), n = S.open[k] || 0, b = el(`[data-next="${k}"]`), all = n >= p.steps.length && p.steps.every((_,i) => shown(p,i));
  el('#sol-'+k).innerHTML = p.steps.slice(0,n).map((s,i) => { const f = shown(p,i), B = s.blank; return `<li><div><div class="ask">${s.ask}</div><div class="why">${T(s.why)}</div></div><div class="wk">${f ? T(s.wk) : B.self ? `<button class="btn alt" data-fill="${k}" data-i="${i}">I have an answer: show this step</button>` : `<form class="num" style="margin:0" data-blank="${k}" data-i="${i}"><label class="sr" for="b-${k}${i}">${s.ask}</label><input id="b-${k}${i}" inputmode="decimal" autocomplete="off"><span>${B.u}</span><button class="btn">Check</button><button class="btn alt" type="button" data-fill="${k}" data-i="${i}">Show</button><span role="status"></span></form>`}</div>${s.tempt && f ? `<div class="tempt"><b>Tempting, but wrong:</b> ${s.tempt}</div>` : ''}</li>`; }).join('');
  b.hidden = n >= p.steps.length; b.textContent = n ? 'Next step' : 'Show the solution'; if (n && n < p.steps.length) b.toggleAttribute('disabled',!shown(p,n-1)); else b.disabled = false;
  el('#marks-'+k).innerHTML = all ? `<div class="marks"><h3>Mark your own work</h3>${p.pts.map((m,i) => `<label><input type="checkbox" id="m-${k}${i}" data-m="${k}${i}" ${S.tick[k+i] ? 'checked' : ''}><span>${m[0]}<small>${m[1]} ${RS[m[1]]}, skill ${m[2]}</small></span></label>`).join('')}</div>` : ''; results(); }
const done = p => (S.open[p.k] || 0) >= p.steps.length && p.steps.every((_,i) => shown(p,i));
function score() { return LEVELS.map((l,i) => { const ps = P.parts.filter(p => p.L === i); return {n:l[0],max:ps.reduce((a,p) => a+p.pts.length,0),got:ps.reduce((a,p) => a+(done(p) ? p.pts.filter((_,j) => S.tick[p.k+j]).length : 0),0)}; }).filter(x => x.max); }
function broken() { for (const p of P.parts) if (done(p)) for (let j = 0; j < p.pts.length; j++) if (!S.tick[p.k+j]) return [p,p.pts[j]]; }
function results() { const sc = score(), m = P.parts.filter(done).length, b = broken(); el('#bars').innerHTML = sc.map(x => `<div><span>${x.n}</span><i><i style="width:${x.got/x.max*100}%"></i></i><span>${x.got} / ${x.max}</span></div>`).join('');
  el('#first').innerHTML = !m ? 'Your marks appear here after you open a solution and mark your own work.' : b ? `<b>First mark you missed: part ${name(b[0])}.</b> ${b[1][0]}. This is the step “${RS[b[1][1]]}”. Ask yourself: ${RQ[b[1][1]]}` : m < P.parts.length ? `Every mark so far. ${P.parts.length-m} parts are still open.` : 'Every mark. Now explain the last part to someone else, without notes.'; }

/* ---------- prediction and simulation ---------- */
function predict() { const i = S.pre; if (i === undefined) return; page.querySelectorAll('[data-pre]').forEach((b,j) => { b.classList.toggle('pick',j === i); }); say('presay',null,'Prediction saved. Now test it in the simulation. <button class="btn alt" id="why" style="margin-left:6px">Show the reason</button>'); el('#simwrap').hidden = false; if (!R) { readColours(); R = mountSim(P.id,el('#sim')); } }

page.addEventListener('submit',e => { e.preventDefault(); const f = e.target; if (f.dataset.num) check(f.dataset.num); else if (f.dataset.blank) { const k = f.dataset.blank, i = +f.dataset.i, B = by(k).steps[i].blank; if (right(parse(f.querySelector('input').value),B)) { S.fill[k+i] = 1; save(); draw(k); } else f.querySelector('[role=status]').textContent = 'Not yet. Try again, or press Show.'; } });
page.addEventListener('input',e => { const t = e.target, k = t.dataset.txt || t.closest('[data-num]')?.dataset.num; if (k) { S.txt[k] = t.value; save(); } });
page.addEventListener('change',e => { const m = e.target.dataset.m; if (m) { S.tick[m] = e.target.checked; save(); results(); } });
page.addEventListener('click',e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) return el('#'+d.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  if (d.pre) { S.pre = +d.pre; save(); predict(); }
  else if (b.id === 'why') say('presay',S.pre === P.predict.a,`<b>${S.pre === P.predict.a ? 'Correct.' : 'The answer is: '+P.predict.o[P.predict.a].toLowerCase()+'.'}</b> ${P.predict.why}`);
  else if (d.pic) { S.pick[d.pic] = +d.i; save(); pick(d.pic); }
  else if (d.hint) { const h = el('#hint-'+d.hint); h.hidden = !h.hidden; }
  else if (d.next) { S.open[d.next] = (S.open[d.next] || 0)+1; save(); draw(d.next); }
  else if (d.fill) { S.fill[d.fill+d.i] = 1; save(); draw(d.fill); }
  else if (b.id === 'clear') { if (b.dataset.sure) { S = blank(); save(); open(P); scrollTo(0,0); } else { b.dataset.sure = 1; b.textContent = 'Press again to erase all answers'; } }
  else if (b.id === 'copy') { const w = broken(), txt = `${P.t}\n`+score().map(x => `${x.n}: ${x.got}/${x.max}`).join('\n')+(w ? `\nFirst mark missed: part ${name(w[0])}, ${w[1][1]} ${RS[w[1][1]]}, ${w[1][2]}` : ''); navigator.clipboard.writeText(txt).then(() => say('copied',null,'Copied. Paste it into a message to your teacher.'),() => say('copied',null,txt.replace(/\n/g,'<br>'))); } });

/* ---------- index and routes ---------- */
const card = p => { S = stored(p); P = p; const n = p.parts.filter(done).length, m = score().reduce((a,x) => a+x.got,0); return `<li><a href="#${p.slug}">${p.scene.replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')}<span class="sub">${p.sub}</span><b>${p.t}</b><span>${T(p.ask)}</span><span class="meta">${p.parts.length} parts, ${marks(p)} marks${n ? `. You opened ${n} and gave yourself ${m}` : ''}</span></a></li>`; };
const many = n => n+(n === 1 ? ' problem' : ' problems');
const gcard = x => `<li><a href="#${x.slug}">${PROBLEMS.find(p => p.slug === x.from).scene.replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')}<span class="sub">Challenge game: ${x.sub[0].toLowerCase()+x.sub.slice(1)}</span><b>${x.t}</b><span>${x.ask}</span><span class="meta">${x.meta}</span></a></li>`;
const toMap = k => `<a class="xlink" href="${SITE.map}#${key(k)}">${k} concept map</a>`;
const group = k => { const L = PROBLEMS.filter(p => p.theme === k); return `<section class="band"><div class="in one"><div class="ghead"><div><h2><a href="#${key(k)}">${k} Problems</a></h2><p>${THEMES[k]}. ${many(L.length)}.</p></div>${toMap(k)}</div><ol class="cards">${L.map(card).join('')}</ol></div></section>`; };
// the page of one group, such as #a2
const groupPage = k => { const L = PROBLEMS.filter(p => p.theme === k), g = GAMES.filter(x => themeOf(x.slug) === k), C = [...new Set(L.flatMap(p => linkOf(p.slug)[3]))].filter(n => n.slice(0,2) === key(k)); return `<section class="band top"><div class="in one"><h1>${k} Problems</h1><p>${THEMES[k]}. ${many(L.length)}${g.length ? ' and '+(g.length === 1 ? 'one challenge game' : g.length+' challenge games') : ''}.</p><p>${toMap(k)}</p></div></section><section class="band"><div class="in one"><ol class="cards">${L.map(card).join('')}${g.map(gcard).join('')}</ol></div></section><section class="band tone"><div class="in one"><h2>Concepts in these problems</h2><div class="near">${C.map(n => `<a href="${SITE.map}#${n}">${IDEAS[n] || n}</a>`).join('')}</div></div></section>`; };
const games = () => `<section class="band"><div class="in one"><h2>Challenge games</h2><p class="lead">Calculate first, then test your numbers in the simulation.</p><ol class="cards">${GAMES.map(gcard).join('')}</ol></div></section>`;
const index = () => `<section class="band top"><div class="in one"><h1>Physics problems with simulations</h1><p>Predict, watch the simulation, solve on paper, then open the solution one step at a time. Parts go from definitions to a decision or a design.</p><ul class="groups">${CODES().map(k => `<li><a href="#${key(k)}"><b>${k}</b><span>${THEMES[k]}</span><small>${many(PROBLEMS.filter(p => p.theme === k).length)}</small></a></li>`).join('')}</ul></div></section>${CODES().map(group).join('')}${games()}`;
function open(p) { live && live.kill(); R = null; P = p; bar(p.theme,linkOf(p.slug)[3][0],1); KEY = 'ibp-'+p.id; S = stored(p); total = marks(p); page.innerHTML = view(); document.title = p.t+', Physics problems with simulations';
for (const p of P.parts) { const i = el(`#t-${p.k}`) || el(`#n-${p.k}`); if (i && S.txt[p.k]) i.value = S.txt[p.k]; pick(p.k); draw(p.k); }
results(); predict(); }
function route() { const p = PROBLEMS.find(x => '#'+x.slug === location.hash); const G1 = GAMES.find(x => '#'+x.slug === location.hash); if (p) open(p); else if (G1) { live && live.kill(); R = null; P = null; document.title = G1.t+', Physics problems with simulations'; const box = document.createElement('div'); page.replaceChildren(box); bar(themeOf(G1.slug),linkOf(G1.slug)[3][0]); GAME = openSteady(box); } else { live && live.kill(); R = null; const k = CODES().find(c => '#'+key(c) === location.hash.toLowerCase()); page.innerHTML = k ? groupPage(k) : index(); P = null; bar(k,k && key(k)); document.title = (k ? k+' Problems, ' : '')+'Physics problems with simulations'; } scrollTo(0,0); }
PROBLEMS.forEach(p => { p.theme = themeOf(p.slug); }); PROBLEMS.sort((a,b) => a.theme.localeCompare(b.theme));
addEventListener('hashchange',route); route();
const recolour = () => { readColours(); live && live.paint(); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',recolour); new MutationObserver(recolour).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts && document.fonts.ready.then(recolour);
}
