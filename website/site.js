{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), n = x => x.toLocaleString('en-US');
document.querySelectorAll('[data-app]').forEach(a => { const h = a.getAttribute('href').split('#')[1]; a.href = SITE.app + (h ? '#' + h : ''); });
const inView = (el, f) => { const io = new IntersectionObserver(e => f(e[0].isIntersecting)); io.observe(el); };

/* ---------- The colour field: slow folds of warm light, drawn on the graphics card ---------- */
document.querySelectorAll('.silk').forEach((cv, k) => {
  const g = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!g) { cv.remove(); return; } // the CSS gradient behind it stays
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec2 u=gl_FragCoord.xy/r;float asp=r.x/r.y;vec2 q=vec2(u.x*asp,u.y)*.95;
      float a=q.x*.9-q.y*1.25;
      a+=.38*sin(q.y*1.9+t*.31+q.x*.7);a+=.22*sin(q.x*2.3-t*.23+q.y*1.6);a+=.10*sin(q.x*4.1+q.y*3.2+t*.41);
      float fold=sin(a*4.6+t*.16);float ridge=pow(.5+.5*fold,3.);float deep=.5+.5*sin(a*2.3+1.1);
      float m=clamp(u.x*.72+(1.-u.y)*.12+fold*.13+(deep-.5)*.28,0.,1.);
      vec3 c0=vec3(.085,.03,.095),c1=vec3(.50,.045,.27),c2=vec3(.93,.20,.25),c3=vec3(1.,.56,.36),c4=vec3(1.,.84,.68);
      vec3 c=mix(c0,c1,smoothstep(.02,.32,m));c=mix(c,c2,smoothstep(.28,.56,m));c=mix(c,c3,smoothstep(.52,.78,m));c=mix(c,c4,smoothstep(.76,1.,m));
      c+=ridge*vec3(.16,.07,.06)*(.35+m);c*=.86+.2*deep;
      c+=(hash(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1.);}`));
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { cv.remove(); return; }
  g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const R = g.getUniformLocation(p, 'r'), T = g.getUniformLocation(p, 't'); let on = true, t = 8 + k * 9, last = 0;
  const draw = () => { g.uniform2f(R, cv.width, cv.height); g.uniform1f(T, t); g.drawArrays(g.TRIANGLES, 0, 3); };
  const size = () => { cv.width = Math.max(1, cv.clientWidth * .6); cv.height = Math.max(1, cv.clientHeight * .6); g.viewport(0, 0, cv.width, cv.height); draw(); };
  const ro = new ResizeObserver(size); ro.observe(cv); inView(cv, v => { on = v; });
  const step = now => { requestAnimationFrame(step); if (!on || now - last < 32) return; t += Math.min(.1, (now - last) / 1000); last = now; draw(); };
  if (!still) requestAnimationFrame(step);
});

/* ---------- The product window: a sample list being checked ---------- */
const LABEL = { send: 'Send', caution: 'Send with caution', stop: 'Do not send' };
const rows = [
  ['maya.torres@northfield.example', 'send', 4, [['Name pattern', 'first.last, as used at this company'], ['Public trace', 'Listed on the company website'], ['Past delivery', 'No bounce in the last 90 days']]],
  ['jonas47k@oakmere.example', 'stop', 88, [['Name pattern', 'Does not match any used here'], ['Public trace', 'None found'], ['Past delivery', 'Bounced for another sender']]],
  ['priya.raman@harborline.example', 'send', 1, [['Mail server', '250 2.1.5 OK'], ['Random address test', 'Refused, so the yes is real'], ['Provider', 'Google Workspace']]],
  ['elena.fischer@tidewell.example', 'caution', 16, [['Name pattern', 'Matches this company'], ['Public trace', 'None found'], ['Cost', 'Free, because we could not decide']]],
  ['omar.haddad@copperleaf.example', 'send', 3, [['Name pattern', 'first.last, as used at this company'], ['Public trace', 'Conference speaker page'], ['Past delivery', 'No bounce in the last 90 days']]],
  ['old.account@pinegate.example', 'stop', 98, [['Mail server', '550 5.1.1 No such mailbox'], ['Domain', 'Working mail servers'], ['Provider', 'Microsoft 365']]],
  ['sofia.rossi@brightloom.example', 'send', 2, [['Mail server', '250 2.1.5 OK'], ['Random address test', 'Refused, so the yes is real'], ['Provider', 'Google Workspace']]],
];
const goal = { send: 714, caution: 192, stop: 334 }, total = 1240;
const evidence = i => { const [who, act, risk, ev] = rows[i], w = $('wev'); w.innerHTML = `<h4>${who}</h4><span class="pill ${act}">${LABEL[act]}</span><p class="big">${risk}%</p><small>bounce risk</small><div class="meter" style="--c:var(--${act})"><i style="width:${risk}%"></i></div><ul>${ev.map(([k, v]) => `<li><b>${k}</b>${v}</li>`).join('')}</ul>`; w.classList.remove('swap'); void w.offsetWidth; w.classList.add('swap'); };
const table = (done, sel) => { $('wrows').innerHTML = rows.map(([who, act, risk], i) => `<div class="${i === sel ? 'sel' : ''} ${i === done - 1 && i === sel ? 'new' : ''}"><span>${who}</span>${i < done ? `<span class="pill ${act}">${LABEL[act]}</span><em>${risk}%</em>` : '<span class="pill wait">Checking</span><em></em>'}</div>`).join(''); };
const progress = k => { for (const a in goal) $('n-' + a).textContent = n(Math.round(goal[a] * k)); $('wfill').style.transform = `scaleX(${k})`; $('wprog').textContent = k < 1 ? `Checked ${n(Math.round(total * k))} of ${n(total)}` : `${n(total)} addresses, done`; };
table(rows.length, 0); evidence(0); progress(1);
if (!still) {
  let on = true; inView($('scene'), v => { on = v; });
  (async () => {
    await wait(1600);
    for (;;) {
      while (!on || document.hidden) await wait(300);
      const t0 = performance.now(), ms = rows.length * 950; let run = true;
      const tick = now => { const k = Math.min(1, (now - t0) / ms); progress(k); if (k < 1 && run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      table(0, -1);
      for (let i = 0; i < rows.length; i++) { await wait(950); table(i + 1, i); evidence(i); }
      run = false; progress(1); await wait(1800);
      for (const i of [0, 3, 1]) { table(rows.length, i); evidence(i); await wait(2600); }
    }
  })();
}

/* ---------- Test chart: undecided answers out of addresses checked ---------- */
$('bars').innerHTML = [['A', 59, 76], ['B', 59, 80], ['C', 47, 80], ['D', 46, 80], ['E', 45, 80], ['F', 43, 80]].map(([t, u, of]) => { const v = Math.round(u * 100 / of); return `<div title="${u} of ${of} addresses"><span>Tool ${t}</span><i><i style="width:${v}%"></i></i><b>${v}%</b></div>`; }).join('');

/* ---------- Risk limit against reach, on a sample list ---------- */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const risks = Array.from({ length: 906 }, (_, i) => Math.round(i < 714 ? 1 + rnd() * 4 : 5 + 22 * rnd() ** 1.4)).sort((a, b) => a - b);
const reach = lim => risks.filter(r => r <= lim).length, bounces = lim => risks.reduce((s, r) => r <= lim ? s + r / 100 : s, 0);
const svg = $('curve'), slider = $('limit');
const plot = () => {
  const W = svg.clientWidth, H = svg.clientHeight, L = 44, B = 28, lim = +slider.value, x = v => L + (v - 1) / 29 * (W - L - 10), y = v => 12 + (H - B - 12) * (1 - v / 1000);
  const pts = Array.from({ length: 30 }, (_, i) => [x(i + 1), y(reach(i + 1))]), path = p => p.map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(1) + ' ' + b.toFixed(1)).join('');
  const on = pts.slice(0, lim), [cx, cy] = on[on.length - 1], right = cx > W - 130;
  svg.innerHTML = [0, 250, 500, 750, 1000].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#e0d9de"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${n(v)}</text>`).join('') +
    [1, 10, 20, 30].map(v => `<text x="${x(v)}" y="${H - 4}" text-anchor="${v === 30 ? 'end' : 'middle'}">${v}%</text>`).join('') +
    `<path d="${path(on)}L${cx} ${y(0)}L${L} ${y(0)}z" fill="#d81e5b" opacity=".12"/><path d="${path(pts)}" fill="none" stroke="#bfb5bc" stroke-width="2"/><path d="${path(on)}" fill="none" stroke="#d81e5b" stroke-width="3" stroke-linejoin="round"/>
     <line x1="${cx}" x2="${cx}" y1="${cy}" y2="${y(0)}" stroke="#d81e5b" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="8" fill="#d81e5b" stroke="#f6f4f5" stroke-width="3"/><text x="${cx + (right ? -14 : 14)}" y="${cy + 30}" text-anchor="${right ? 'end' : 'start'}" style="font-size:15px;font-weight:600;fill:#141014">${n(reach(lim))} addresses</text>`;
  $('rv').textContent = lim + '%'; $('ln').textContent = n(reach(lim)); $('lb').textContent = n(Math.round(bounces(lim))); slider.style.setProperty('--at', (lim - 1) / 29 * 100 + '%');
};
slider.oninput = plot; const po = new ResizeObserver(plot); po.observe(svg);

/* ---------- How many addresses each stage still has to settle (example) ---------- */
$('funnel').innerHTML = [['Clean up', 10000, 'Duplicates, bad formats, typos and throwaway addresses go first.'], ['Domain', 9400, 'Can it receive mail at all, and who hosts it?'], ['Mail server', 9100, 'Read by each provider’s own rules, with a random address as a control.'], ['Catch-all evidence', 3600, 'Name patterns, public traces and past bounces form one risk.'], ['Not provable', 500, 'We say so, and you do not pay.']]
  .map(([t, v, d]) => `<li><div class="col"><i style="height:${v / 100}%;--w:${v / 100}%"><b>${n(v)}</b></i></div><h3>${t}</h3><p>${d}</p></li>`).join('');

/* ---------- Code samples ---------- */
const code = {
  cURL: 'curl https://api.catchverify.com/v1/check \\\n  -H "Authorization: Bearer $KEY" \\\n  -d email=maya.torres@northfield.example',
  Node: 'const res = await fetch("https://api.catchverify.com/v1/check", {\n  method: "POST",\n  headers: { Authorization: `Bearer ${KEY}` },\n  body: new URLSearchParams({ email })\n});\nconst { action, evidence } = await res.json();',
  Python: 'import requests\n\nres = requests.post(\n    "https://api.catchverify.com/v1/check",\n    headers={"Authorization": f"Bearer {KEY}"},\n    data={"email": email})',
};
let lang = 'cURL';
const tabs = () => { $('tabs').innerHTML = Object.keys(code).map(k => `<button role="tab" aria-selected="${k === lang}" data-l="${k}">${k}</button>`).join('') + '<button class="cp" id="cp">Copy</button>'; $('src').textContent = code[lang]; };
$('tabs').onclick = e => { const l = e.target.dataset.l; if (l) { lang = l; tabs(); $('tabs').querySelector('[aria-selected=true]').focus(); } else if (e.target.id === 'cp') navigator.clipboard?.writeText(code[lang]).then(() => { e.target.textContent = 'Copied'; setTimeout(tabs, 1400); }, () => { e.target.textContent = 'Copy blocked'; }); };
tabs();
}
