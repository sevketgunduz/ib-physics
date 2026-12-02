/* =====================================================================
   Dynamics course — shared left-side contents panel
   AP/IB Physics Series · Motion Under Net Force (Dynamics)

   HOW TO ADD A NEW LESSON: set `file` on its entry in UNITS below
   (e.g. file:'CFP-DN02_Tension.html'). Every page that loads this
   script shows the updated contents automatically.
   ===================================================================== */
(function () {
  const COURSE = {
    title: 'Dynamics — Motion Under Net Force',
    subtitle: 'IB DP Physics (first assessment 2025) · Theme A',
  };

  // Textbook references (PDF pages; Oxford printed page = PDF page − 8)
  // Source: IB_Guide_vs_Tsokos_Oxford_Alignment.docx
  const UNITS = [
    {
      id: 'u1', name: 'Unit 1 · Newton\'s laws for a single body',
      ib: 'A.2 Forces and momentum', level: 'SL',
      syllabus: [
        'Newton\'s three laws of motion',
        'Free-body diagrams → resultant force',
        'Normal force, weight F<sub>g</sub> = mg',
        'Friction F<sub>f</sub> ≤ μ<sub>s</sub>F<sub>N</sub>, F<sub>f</sub> = μ<sub>d</sub>F<sub>N</sub>',
      ],
      books: 'Tsokos §2.1–2.2 (pp. 89–149) · Oxford A.2 "Describing forces", "Types of forces" (pp. 49–75)',
      problems: [
        { code: 'CFP-DN01', title: 'Basic dynamics — pulling a block with friction', tags: ['A.1', 'A.2', 'A.3'], file: 'CFP-DN01_Basic_Dynamics.html', store: 'cfp-dn01-progress' },
        { code: 'CFP-DN06', title: 'Vertical pull — lifting a body', tags: ['A.2', 'A.3'] },
        { code: 'CFP-DN04', title: 'Inclined plane', tags: ['A.1', 'A.2', 'A.3'] },
      ],
    },
    {
      id: 'u2', name: 'Unit 2 · Connected bodies: tension and contact forces',
      ib: 'A.2 Forces and momentum', level: 'SL',
      syllabus: [
        'Tension; forces as interactions between bodies',
        'Newton\'s third-law force pairs',
        'Friction between bodies (static and dynamic)',
      ],
      books: 'Tsokos §2.1 Tension (pp. 90–92), §2.2 3rd law (pp. 116–120) · Oxford "Newton\'s third law" (pp. 55–58), "Friction" (pp. 71–75)',
      problems: [
        { code: 'CFP-DN02', title: 'Tension in the string', tags: ['A.2', 'A.3'] },
        { code: 'CFP-DN03', title: 'Contact (reaction) force between bodies', tags: ['A.2'] },
        { code: 'CFP-DN05', title: 'Stacked blocks — slipping or not?', tags: ['A.2'] },
      ],
    },
    {
      id: 'u3', name: 'Unit 3 · Pulley systems',
      ib: 'A.2 Forces and momentum · A.3 Work, energy and power', level: 'SL',
      syllabus: [
        'System vs. single-body Newton\'s 2nd law',
        'Tension in an ideal rope over a pulley',
        'Work–energy theorem; ΔE<sub>p</sub> = mgΔh; ΔE = W<sub>non-conservative</sub>',
      ],
      books: 'Tsokos §2.1–2.2, §3.1–3.2 (pp. 178–213) · Oxford A.2 (pp. 49–75), A.3 "Doing work" (pp. 118–127)',
      problems: [
        { code: 'CFP-DN07', title: 'Atwood machine', tags: ['A.1', 'A.2', 'A.3'], file: 'CFP-DN07_Atwood_Machine.html', store: 'cfp-dn07-progress' },
        { code: 'CFP-DN08', title: 'Block on a table pulled by a hanging mass', tags: ['A.1', 'A.2', 'A.3'], file: 'CFP-DN08_Table_Pulley.html', store: 'cfp-dn08-progress' },
        { code: 'CFP-DN09', title: 'Three bodies — stacked block and hanging mass', tags: ['A.2'] },
        { code: 'CFP-DN10', title: 'Inclined plane and hanging mass', tags: ['A.2', 'A.3'] },
        { code: 'CFP-DN11', title: 'Movable pulley (a₂ = a₁/2)', tags: ['A.2', 'A.3'] },
      ],
    },
    {
      id: 'u4', name: 'Unit 4 · Accelerating reference frames',
      ib: 'A.2 Newton\'s laws · link to A.5 reference frames (AHL)', level: 'SL / AHL',
      syllabus: [
        'Newton\'s 2nd law applied in an inertial (ground) frame',
        'Apparent weight; free fall (weightlessness)',
        'Reference frames — inertial = non-accelerating (A.5)',
        '<i>Inertial (fictitious) forces: beyond the IB guide — enrichment</i>',
      ],
      books: 'Tsokos §2.2 (pp. 114–149), §6.1 Reference frames (pp. 346–348) · Oxford A.2 (pp. 49–62), A.5 "Reference frames" (pp. 169–170)',
      problems: [
        { code: 'CFP-DN12', title: 'Elevator — scale and hanging lamp', tags: ['A.2'] },
        { code: 'CFP-DN13', title: 'Atwood machine in an elevator', tags: ['A.2'] },
        { code: 'CFP-DN14', title: 'Pendulum in an accelerating wagon — 3D · Three.js (WASD, data log, graphs)', tags: ['A.1', 'A.2', 'A.5'], file: 'CFP-DN14_Wagon_Pendulum_ThreeJS.html', store: 'cfp-dn14t-progress' },
        { code: 'CFP-DN14', title: 'Pendulum in an accelerating wagon — 3D · Babylon.js (pilot, for comparison)', tags: ['A.2', 'A.5'], file: 'CFP-DN14_Wagon_Pendulum_3D.html', store: 'cfp-dn14-progress' },
        { code: 'CFP-DN15', title: 'Pulley system on an accelerating car', tags: ['A.2'] },
      ],
    },
    {
      id: 'u5', name: 'Conceptual problems',
      ib: 'A.2 Newton\'s laws (3rd-law pairs, inertia)', level: 'SL',
      syllabus: ['Identify Newton\'s third-law force pairs', 'First law: inertia'],
      books: 'Tsokos §2.2 (pp. 114–120) · Oxford "Newton\'s laws of motion", "Newton\'s third law" (pp. 49–58)',
      problems: [
        { code: 'CP-01', title: 'The pushed car', tags: ['A.2'] },
        { code: 'CP-02', title: 'The tow truck', tags: ['A.2'] },
        { code: 'CP-03', title: 'Horse and cart', tags: ['A.2'] },
        { code: 'CP-04–07', title: 'Inertia activities and further questions', tags: ['A.2'] },
      ],
    },
  ];

  // expose the course map so the chapter home page (index.html) can list it
  window.DYNAMICS_COURSE = { COURSE, UNITS };

  /* ---------- helpers ---------- */
  const here = decodeURIComponent((location.pathname.split('/').pop() || '').toLowerCase());
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  function progressOf(p) {
    if (!p.store) return 0;
    let o = {}; try { o = JSON.parse(store.get(p.store) || '{}'); } catch (e) {}
    const keys = Object.keys(o).filter(k => /^done/.test(k) && o[k]);
    return keys.length;
  }
  const isHere = p => p.file && p.file.toLowerCase() === here;

  /* ---------- styles ---------- */
  const W = 300;
  const css = `
  #cn-aside{position:fixed;top:0;left:0;bottom:0;width:${W}px;background:#fff;border-right:1px solid #dde2ec;
    overflow-y:auto;z-index:30;font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:13.5px;color:#1d2433;
    transition:transform .2s ease;box-shadow:2px 0 8px rgba(0,0,0,.04)}
  body.cn-on{padding-left:${W}px}
  body.cn-off #cn-aside{transform:translateX(-${W + 4}px)}
  #cn-aside .cn-head{background:#1f4e79;color:#fff;padding:12px 14px 10px;position:sticky;top:0;z-index:2}
  #cn-aside .cn-head b{display:block;font-size:15px}
  #cn-aside .cn-head span{font-size:11.5px;opacity:.85}
  #cn-aside .cn-close{position:absolute;right:8px;top:8px;background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer}
  #cn-aside .cn-legend{font-size:11px;color:#5b6478;padding:6px 14px;border-bottom:1px solid #eef0f5;display:flex;gap:10px;flex-wrap:wrap}
  #cn-aside details{border-bottom:1px solid #eef0f5}
  #cn-aside summary{cursor:pointer;padding:9px 14px 7px;font-weight:600;color:#1f4e79;list-style:none}
  #cn-aside summary::-webkit-details-marker{display:none}
  #cn-aside summary:before{content:"▸";display:inline-block;width:14px;transition:transform .15s}
  #cn-aside details[open] summary:before{transform:rotate(90deg)}
  #cn-aside .cn-ib{display:block;font-weight:400;font-size:11.5px;color:#5b6478;margin-left:14px}
  #cn-aside .cn-syl{margin:0 14px 6px 28px;padding:0;font-size:11.8px;color:#5b6478}
  #cn-aside .cn-syl li{margin:1px 0}
  #cn-aside .cn-books{margin:0 14px 6px 28px;font-size:11px;color:#7a8296;font-style:italic}
  #cn-aside ul.cn-list{list-style:none;margin:0 0 8px;padding:0}
  #cn-aside .cn-item{display:flex;gap:8px;align-items:flex-start;padding:6px 14px 6px 24px;text-decoration:none;color:#1d2433;border-left:3px solid transparent}
  #cn-aside a.cn-item:hover{background:#f3f6fb}
  #cn-aside .cn-item.cur{background:#e8eef7;border-left-color:#1f4e79}
  #cn-aside .cn-item.soon{color:#9aa1b1;cursor:default}
  #cn-aside .cn-dot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:#2e75b6}
  #cn-aside .cn-item.soon .cn-dot{background:transparent;border:1.5px solid #c3c9d6}
  #cn-aside .cn-item.done .cn-dot{background:#1e8e3e}
  #cn-aside .cn-code{font-weight:600;font-size:12px}
  #cn-aside .cn-t{display:block;font-size:12.8px;line-height:1.3}
  #cn-aside .cn-tags{display:block;margin-top:2px}
  #cn-aside .cn-tag{display:inline-block;font-size:10px;padding:0 5px;border-radius:8px;background:#e8eef7;color:#1f4e79;margin-right:3px;font-weight:600}
  #cn-aside .cn-soon{font-size:10px;color:#b06000;margin-left:4px;font-weight:600}
  #cn-aside .cn-foot{padding:10px 14px 18px;font-size:11px;color:#7a8296}
  #cn-toggle{position:fixed;left:8px;top:8px;z-index:31;background:#1f4e79;color:#fff;border:0;border-radius:6px;
    padding:6px 10px;font-size:13px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.2);display:none}
  body.cn-off #cn-toggle{display:block}
  body.cn-off header{padding-left:120px}
  body.cn-off nav{padding-left:120px}
  @media (max-width:980px){
    body.cn-on{padding-left:0}
    body.cn-on #cn-aside{box-shadow:4px 0 20px rgba(0,0,0,.25)}
  }
  @media print{#cn-aside,#cn-toggle{display:none}body.cn-on{padding-left:0}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- build panel ---------- */
  const aside = document.createElement('aside');
  aside.id = 'cn-aside';
  aside.setAttribute('aria-label', 'Course contents');
  let html = `<div class="cn-head"><a href="index.html" style="color:#fff;text-decoration:none" title="Chapter home"><b>${COURSE.title}</b></a><span>${COURSE.subtitle}</span>
    <button class="cn-close" title="Hide contents" aria-label="Hide contents">«</button></div>
    <div class="cn-legend"><span><span class="cn-tag" style="background:#2e75b6;color:#fff">●</span>available</span>
    <span><span class="cn-tag" style="background:#1e8e3e;color:#fff">●</span>in progress / done</span><span>○ coming soon</span></div>
    <a class="cn-item ${here === 'index.html' || here === '' ? 'cur' : ''}" href="index.html" style="padding-left:14px;font-weight:600;color:#1f4e79">⌂ Chapter home — how to use these lessons</a>`;
  const openUnits = JSON.parse(store.get('cn-open') || 'null');
  UNITS.forEach(u => {
    const hasHere = u.problems.some(isHere);
    const open = hasHere || (openUnits ? openUnits.includes(u.id) : true);
    html += `<details data-id="${u.id}" ${open ? 'open' : ''}><summary>${u.name}<span class="cn-ib">IB ${u.ib} · ${u.level}</span></summary>
      <ul class="cn-syl">${u.syllabus.map(s => `<li>${s}</li>`).join('')}</ul>
      <div class="cn-books">${u.books}</div><ul class="cn-list">`;
    u.problems.forEach(p => {
      const tags = `<span class="cn-tags">${p.tags.map(t => `<span class="cn-tag">${t}</span>`).join('')}</span>`;
      const prog = progressOf(p);
      if (p.file) {
        html += `<li><a class="cn-item ${isHere(p) ? 'cur' : ''} ${prog ? 'done' : ''}" href="${p.file}" ${isHere(p) ? 'aria-current="page"' : ''}>
          <span class="cn-dot"></span><span><span class="cn-code">${p.code}</span><span class="cn-t">${p.title}</span>${tags}</span></a></li>`;
      } else {
        html += `<li><span class="cn-item soon" title="Coming soon"><span class="cn-dot"></span><span><span class="cn-code">${p.code}</span><span class="cn-soon">soon</span><span class="cn-t">${p.title}</span>${tags}</span></span></li>`;
      }
    });
    html += `</ul></details>`;
  });
  const nAvail = UNITS.flatMap(u => u.problems).filter(p => p.file).length;
  const nAll = UNITS.flatMap(u => u.problems).length;
  html += `<div class="cn-foot">${nAvail} of ${nAll} lessons available. Tags: A.1 Kinematics · A.2 Forces and momentum · A.3 Work, energy and power · A.5 Galilean and special relativity.<br>
    Textbooks: Tsokos, <i>Physics for the IB Diploma</i>, 7th ed., Cambridge 2023 · Homer, Piętka &amp; Heathcote, <i>Physics Course Companion</i>, 5th ed., Oxford 2023. Page numbers are PDF pages (Oxford printed = PDF − 8).</div>`;
  aside.innerHTML = html;
  document.body.insertBefore(aside, document.body.firstChild);

  const tog = document.createElement('button');
  tog.id = 'cn-toggle'; tog.textContent = '☰ Contents'; tog.setAttribute('aria-label', 'Show contents');
  document.body.insertBefore(tog, aside.nextSibling);

  /* ---------- behaviour ---------- */
  const narrow = () => window.innerWidth <= 980;
  const saved = store.get('cn-state');
  function setOn(on, remember) {
    document.body.classList.toggle('cn-on', on);
    document.body.classList.toggle('cn-off', !on);
    if (remember) store.set('cn-state', on ? 'on' : 'off');
    window.dispatchEvent(new Event('resize')); // let canvases re-layout
  }
  setOn(narrow() ? false : saved !== 'off', false);
  aside.querySelector('.cn-close').onclick = () => setOn(false, !narrow());
  tog.onclick = () => setOn(true, !narrow());
  aside.querySelectorAll('a.cn-item').forEach(a => a.addEventListener('click', () => { if (narrow()) setOn(false, false); }));
  aside.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
    store.set('cn-open', JSON.stringify([...aside.querySelectorAll('details[open]')].map(x => x.dataset.id)));
  }));
  const cur = aside.querySelector('.cn-item.cur');
  if (cur) cur.scrollIntoView({ block: 'center' });
})();
