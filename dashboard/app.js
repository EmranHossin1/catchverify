{
const $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = x => x.toLocaleString('en-US'), pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '0%';
const date = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const ACTIONS = { send: 'Send', caution: 'Send with caution', stop: 'Do not send', pending: 'Waiting for server' };
const shapes = { // shape as well as colour, so the action never relies on colour alone
  send: '<circle cx="9" cy="9" r="8" fill="var(--c)"/><path d="m5.2 9.2 2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="2"/>',
  caution: '<path d="M9 1.2 17.4 16H.6z" fill="var(--c)"/><path d="M9 6.4v4.8M9 13v1.4" stroke="#141014" stroke-width="2"/>',
  stop: '<path d="M5.5 1h7L17 5.500v7L12.500 17h-7L1 12.500v-7z" fill="var(--c)"/><path d="m6 6 6 6m0-6-6 6" stroke="#fff" stroke-width="2"/>',
  pending: '<circle cx="9" cy="9" r="7" fill="none" stroke="var(--c)" stroke-width="2"/><path d="M9 5v4l3 2" fill="none" stroke="var(--c)" stroke-width="2"/>' };
const act = a => `<span class="act a-${a}"><svg viewBox="0 0 18 18" aria-hidden="true">${shapes[a]}</svg>${ACTIONS[a]}</span>`;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Rolls a number from what it shows now to its new value. */
const roll = (el, to, show = n) => {
  const from = el._n ?? 0, t0 = performance.now(), id = el._id = (el._id || 0) + 1; el._n = to;
  if (still || from === to) { el.textContent = show(to); return; }
  const f = t => { if (el._id !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / 450)); el.textContent = show(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const count = rows => rows.reduce((c, r) => (c[r.action]++, c), { send: 0, caution: 0, stop: 0, pending: 0 });
const bar = c => `<div class="bar" role="img" aria-label="${Object.keys(c).filter(k => c[k]).map(k => `${ACTIONS[k]} ${c[k]}`).join(', ')}">${Object.keys(c).filter(k => c[k]).map(k => `<i class="a-${k}" style="flex:${c[k]}"></i>`).join('')}</div>`;
const flags = f => f.map(x => `<span class="flag">${esc(x)}</span>`).join('');
const legend = (keys = ['send', 'caution', 'stop']) => `<div class="legend">${keys.map(k => `<span class="a-${k}"><i class="dot"></i>${ACTIONS[k]}</span>`).join('')}</div>`;
const slip = r => `<div class="slip"><h2>${esc(r.email)}</h2>
  <div class="top">${act(r.action)}${r.risk == null ? '' : `<span><b class="num">${r.risk}%</b> bounce risk</span>`}</div><p>${esc(r.reason)}</p>
  <dl><div><dt>Mailbox</dt><dd>${esc(r.mailbox)}</dd></div><div><dt>Mail provider</dt><dd>${esc(r.provider)}</dd></div>
  ${r.evidence.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
  ${r.flags.length ? `<div><dt>Flags</dt><dd>${flags(r.flags)}</dd></div>` : ''}
  <div><dt>Credits</dt><dd>${r.charged ? '1 credit' : 'Free, because we did not decide this one'}</dd></div></dl></div>`;
let toastTimer;
const toast = t => { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; ($('dialog[open]') || document.body).append(e); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.remove(), 3500); };
const copy = (text, msg) => navigator.clipboard?.writeText(text).then(() => toast(msg), () => toast('Your browser blocked copying')) ?? toast('Your browser blocked copying');

const icons = { overview: '<path d="M3 10 10 3l7 7v7H3z"/>', check: '<circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/>', lists: '<path d="M3 5h14M3 10h14M3 15h9"/>', api: '<path d="m7 5-5 5 5 5m6-10 5 5-5 5"/>', billing: '<path d="M2 5h16v11H2zM2 9h16"/>', team: '<circle cx="8" cy="7" r="3"/><path d="M2 17c0-4 12-4 12 0M14 5a3 3 0 0 1 0 5m4 7c0-2-1-3-3-3.500"/>' };
const nav = { overview: 'Overview', check: 'Check', lists: 'Lists', api: 'API', billing: 'Billing', team: 'Team' };

const askForm = (value = '') => `<div class="ask"><h2><label for="email">Check one address</label></h2>
  <form id="ask"><input id="email" name="email" inputmode="email" autocomplete="off" spellcheck="false" placeholder="name@company.com" value="${esc(value)}"><button class="btn">Check</button></form>
  <div class="try"><span style="padding:6px 0">Sample addresses:</span>${API.examples.map(e => `<button class="link" data-try="${esc(e.email)}">${esc(e.email)}</button>`).join('')}</div></div>`;
const listTable = ls => `<table class="click stack"><thead><tr><th>List</th><th>Addresses</th><th style="width:30%">Result</th><th>Safe to send</th><th>Added</th></tr></thead><tbody>${ls.map(l => {
  const c = count(l.rows);
  return `<tr data-go="list-${l.id}"><td><a class="open" href="#list-${l.id}" style="text-decoration:none">${esc(l.name)}</a></td><td class="num">${n(l.rows.length)}</td><td>${bar(c)}</td><td class="num hide">${c.pending ? 'Waiting' : `${n(c.send)} (${pct(c.send, l.rows.length)})`}</td><td class="hide">${date(l.date)}</td></tr>`; }).join('')}</tbody></table>`;

let observer;
const views = {
  overview() {
    const days = API.days(), all = days.flatMap(d => d.rows), c = count(all), ca = all.filter(r => r.flags.includes('catch-all'));
    const decided = ca.filter(r => r.action !== 'caution').length, free = all.filter(r => !r.charged).length;
    main.innerHTML += `<div class="head"><div><h1>Overview</h1></div><button class="btn" data-upload>Upload a list</button></div>${askForm()}
    <div class="kpis num"><div><b>${n(all.length)}</b><span>Checked in 14 days</span></div><div><b>${pct(c.send, all.length)}</b><span>Safe to send</span></div><div><b>${pct(decided, ca.length)}</b><span>Catch-alls decided, of ${n(ca.length)}</span></div><div><b>${n(free)}</b><span>Not charged</span></div></div>
    <section class="box"><h2>Addresses checked each day</h2>${legend()}<div class="chart" id="chart"><svg role="img" aria-label="Addresses checked each day, by action. The table below has every number."></svg></div>
    <details><summary class="small mute" style="cursor:pointer;padding:10px 0">Show as a table</summary><div class="scroll"><table class="num small"><thead><tr><th>Day</th><th>Send</th><th>Caution</th><th>Do not send</th><th>Total</th></tr></thead><tbody>${days.map(d => { const k = count(d.rows); return `<tr><td>${date(d.date)}</td><td>${n(k.send)}</td><td>${n(k.caution)}</td><td>${n(k.stop)}</td><td>${n(d.rows.length)}</td></tr>`; }).join('')}</tbody></table></div></details></section>
    <section class="box"><h2>Recent lists</h2>${listTable(API.lists().slice(0, 4))}</section>`;
    drawChart(days);
  },
  check() {
    const last = API.singles()[0] || API.examples[0], rest = API.singles().slice(1, 9);
    main.innerHTML += `<div class="head"><h1>Check an address</h1></div>${askForm(last.email)}
    <section class="two"><div>${slip(last)}</div><div><h2>What each action means</h2><table><tbody>${[['send', 'The evidence supports this address. Send as normal.'], ['caution', 'Real but shared, or a catch-all we could not settle. Send in small batches.'], ['stop', 'Likely to bounce or harm your sender reputation.']].map(([a, t]) => `<tr><td style="width:44%">${act(a)}</td><td>${t}</td></tr>`).join('')}</tbody></table>
    ${rest.length ? `<h2 style="margin:28px 0 4px">Earlier checks</h2><table><tbody>${rest.map(r => `<tr><td><button class="open" data-try="${esc(r.email)}">${esc(r.email)}</button></td><td>${act(r.action)}</td></tr>`).join('')}</tbody></table>` : ''}</div></section>`;
  },
  lists() {
    main.innerHTML += `<div class="head"><div><h1>Lists</h1><p class="mute">Lists and results are deleted after 30 days.</p></div><button class="btn" data-upload>Upload a list</button></div><div class="box">${legend()}${listTable(API.lists())}</div>`;
  },
  list(id) {
    const l = API.list(id);
    if (!l) { location.hash = 'lists'; return; }
    const c = count(l.rows), st = { a: '', q: '', f: '', p: 0, sort: false }, waiting = c.pending > 0;
    const all = [...new Set(l.rows.flatMap(r => r.flags))].sort();
    main.innerHTML += `<div class="head"><div><a class="mute" href="#lists">All lists</a><h1>${esc(l.name)}</h1><p class="mute">${n(l.rows.length)} addresses checked ${date(l.date)}. ${n(l.duplicates)} ${l.duplicates === 1 ? "duplicate" : "duplicates"} removed, free of charge.</p></div></div>
    ${bar(c)}<div style="height:22px"></div>
    <div class="plan">${waiting ? `<div style="grid-column:1/-1"><h2>${n(c.pending)} addresses passed the first checks</h2><p style="margin-top:6px">They need a mailbox check before you can send. That starts when the server is connected. ${n(c.stop)} were stopped here already.</p><div class="row" style="margin-top:14px"><button class="btn" data-export="all">Copy results</button>${dl('all')}</div></div>` : `<div><h2><label for="risk">Include addresses with a bounce risk up to <span class="num" id="riskv">5%</span></label></h2><input type="range" id="risk" min="1" max="30" value="5"><p class="mute small" style="margin-top:8px">Raise it to reach more catch-all addresses. Role addresses are included when their risk fits. Full mailboxes and mailboxes that do not exist stay out.</p></div>
    <div><div class="out num"><div><b id="pn"></b>addresses to send</div><div><b id="pb"></b>bounces expected, <span id="pr"></span></div></div><div class="row" style="margin-top:18px"><button class="btn" data-export="plan">Copy these addresses</button>${dl('plan')}</div></div>`}</div>
    <section class="box"><h2>Every result</h2><div class="chips" id="chips"></div><div class="tools"><input id="q" type="search" placeholder="Search address or reason" aria-label="Search address or reason"><select id="flag" aria-label="Flag"><option value="">All flags</option>${all.map(f => `<option>${esc(f)}</option>`).join('')}</select></div>
    <table class="click stack"><thead><tr><th style="width:44%">Address and reason</th><th>Action</th><th><button class="link" id="sort" style="font-weight:600">Bounce risk</button></th><th>Provider</th><th>Flags</th></tr></thead><tbody id="rows"></tbody></table><div class="pager" id="pager"></div></section>`;
    const plan = () => l.rows.filter(r => ['send', 'caution'].includes(r.action) && r.risk <= +$('#risk').value);
    const drawPlan = () => { if (waiting) return; const p = plan(), b = p.reduce((s, r) => s + r.risk / 100, 0); $('#riskv').textContent = $('#risk').value + '%'; $('#risk').style.setProperty('--at', ($('#risk').value - 1) / 29 * 100 + '%'); roll($('#pn'), p.length); roll($('#pb'), Math.round(b)); $('#pr').textContent = (p.length ? b / p.length * 100 : 0).toFixed(1) + '% of the send'; };
    const pick = () => { const q = st.q.toLowerCase(), r = l.rows.filter(x => (!st.a || x.action === st.a) && (!st.f || x.flags.includes(st.f)) && (!q || (x.email + ' ' + x.reason).toLowerCase().includes(q))); return st.sort ? r.sort((a, b) => (b.risk ?? -1) - (a.risk ?? -1)) : r; };
    const size = 25;
    const draw = () => {
      const r = pick(), pages = Math.max(1, Math.ceil(r.length / size)); st.p = Math.min(st.p, pages - 1);
      $('#chips').innerHTML = [['', 'All', l.rows.length], ...Object.keys(c).filter(k => c[k]).map(k => [k, ACTIONS[k], c[k]])].map(([k, t, x]) => `<button data-a="${k}" aria-pressed="${st.a === k}">${t} <span class="num">${n(x)}</span></button>`).join('');
      $('#rows').innerHTML = r.slice(st.p * size, (st.p + 1) * size).map(x => `<tr data-row="${l.rows.indexOf(x)}"><td><button class="open">${esc(x.email)}</button><div class="small mute">${esc(x.action === 'pending' ? 'Passed the first checks' : x.reason)}</div></td><td>${act(x.action)}</td><td>${x.risk == null ? '<span class="mute">Not known</span>' : `<div class="risk num">${x.risk}%<i><i style="width:${x.risk}%"></i></i></div>`}</td><td class="hide">${esc(x.provider)}</td><td class="hide">${flags(x.flags)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No address matches. Clear the search or pick another filter.</td></tr>';
      $('#pager').innerHTML = `<button class="btn alt" data-p="-1" ${st.p ? '' : 'disabled'}>Previous</button><span class="num small">Page ${st.p + 1} of ${n(pages)}, ${n(r.length)} addresses</span><button class="btn alt" data-p="1" ${st.p < pages - 1 ? '' : 'disabled'}>Next</button>`;
    };
    draw(); drawPlan();
    $('#risk')?.addEventListener('input', drawPlan);
    $('#q').oninput = e => { st.q = e.target.value; st.p = 0; draw(); };
    $('#flag').onchange = e => { st.f = e.target.value; st.p = 0; draw(); };
    $('#sort').onclick = () => { st.sort = !st.sort; st.p = 0; draw(); };
    $('#chips').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { st.a = b.dataset.a; st.p = 0; draw(); $(`[data-a="${st.a}"]`).focus(); } };
    $('#pager').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { st.p += +b.dataset.p; draw(); $('#chips').scrollIntoView(); } };
    $('#rows').onclick = e => { const t = e.target.closest('[data-row]'); if (t) showSlip(l.rows[t.dataset.row]); };
    main.querySelectorAll('[data-export],[data-dl]').forEach(b => b.onclick = () => {
      const rows = (b.dataset.export || b.dataset.dl) === 'plan' ? plan() : l.rows;
      const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }; // the quote stops spreadsheets running a cell as a formula
      const csv = ['email,action,mailbox,bounce_risk,flags,reason', ...rows.map(r => [r.email, ACTIONS[r.action], r.mailbox, r.risk, r.flags.join(' '), r.reason].map(cell).join(','))].join('\n');
      if (b.dataset.export) return copy(csv, `${n(rows.length)} rows copied as CSV`);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = l.name.replace(/\.\w+$/, '') + ' verified.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  },
  api() {
    main.innerHTML += `<div class="head"><div><h1>API</h1><p class="mute">The same answer and evidence, from your own code.</p></div><button class="btn" id="newkey">Create a key</button></div>
    <div id="made"></div><div class="box"><table class="stack"><thead><tr><th>Key</th><th>Ends in</th><th>Created</th><th>Last used</th></tr></thead><tbody>${API.keys.map(k => `<tr><td><b>${esc(k.name)}</b></td><td class="num">${esc(k.tail)}</td><td>${date(k.made)}</td><td class="hide">${esc(k.used)}</td></tr>`).join('')}</tbody></table></div>
    <section class="two"><div><h2 style="margin-bottom:12px">Ask about one address</h2><pre>curl https://api.catchverify.com/v1/check \\
  -H "Authorization: Bearer YOUR_KEY" \\
  -d email=maya.torres@northfield.example</pre></div><div><h2 style="margin-bottom:12px">Get a decision with reasons</h2><pre>${esc(JSON.stringify({ action: 'send', mailbox: 'exists', bounce_risk: 4, flags: ['catch-all'], evidence: Object.fromEntries(API.examples[0].evidence.map(([k, v]) => [k.toLowerCase().replace(/ /g, '_'), v])) }, null, 2))}</pre></div></section>
    <section><h2>Webhooks</h2><p class="mute">We call your address when a list finishes, so you do not need to keep asking.</p><form id="hook" class="row" style="margin-top:12px"><input id="hookurl" type="url" required placeholder="https://your-app.com/hooks/verify" aria-label="Webhook address" style="flex:1 1 260px;width:auto"><button class="btn alt">Save webhook</button></form></section>`;
    $('#newkey').onclick = () => { const k = 'cv_sample_' + [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); $('#made').innerHTML = `<div class="plan" style="margin-bottom:20px;grid-template-columns:minmax(0,1fr)"><div><h2>Copy your new key now</h2><p class="mute" style="margin:4px 0 12px">It is shown once. In this draft it is a sample and does not open anything.</p><div class="row"><code style="overflow-wrap:anywhere">${k}</code><button class="btn alt" id="ck">Copy key</button></div></div></div>`; $('#ck').onclick = () => copy(k, 'Key copied'); };
    $('#hook').onsubmit = e => { e.preventDefault(); toast('Nothing saved. Webhooks start when the server is connected.'); };
  },
  billing() {
    const c = API.credits(), all = API.days().flatMap(d => d.rows), packs = [[10000, 29], [100000, 199], [1000000, 990]];
    const free = all.filter(r => !r.charged).length, dup = API.lists().filter(l => !l.uploaded).reduce((s, l) => s + l.duplicates, 0);
    main.innerHTML += `<div class="head"><div><h1>Billing</h1><p class="mute">Credits never expire. You pay only when we decide.</p></div></div>
    <div class="kpis num" style="margin-top:0"><div><b>${n(c.left)}</b><span>Credits left of ${n(c.bought)}</span></div><div><b>${n(c.used)}</b><span>Used in 14 days</span></div><div><b>${n(free)}</b><span>Not provable, free</span></div><div><b>${n(dup)}</b><span>Duplicates, free</span></div></div>
    <section><h2>Add credits</h2><div class="packs">${packs.map(([q, p], i) => `<label><input type="radio" name="pack" value="${i}" ${i === 1 ? 'checked' : ''}><span>${n(q)} checks</span><b class="num">$${p}</b><span class="mute num">$${(p / q * 1000).toFixed(2)} per 1,000</span></label>`).join('')}</div>
    <div class="row" style="margin-top:16px"><button class="btn" id="buy"></button><span class="mute small">Proposed prices, not final.</span></div></section>
    <section><h2>Invoices</h2><p class="mute">Invoices appear here after your first purchase.</p></section>`;
    const label = () => { $('#buy').textContent = `Buy ${n(packs[$('[name=pack]:checked').value][0])} checks`; };
    label(); main.querySelectorAll('[name=pack]').forEach(i => i.onchange = label);
    $('#buy').onclick = () => toast('Payment is not connected in this draft');
  },
  team() {
    main.innerHTML += `<div class="head"><div><h1>Team and data</h1></div><button class="btn" id="invite">Invite someone</button></div>
    <div class="box"><table class="stack"><thead><tr><th>Name</th><th>Email</th><th>Access</th></tr></thead><tbody>${API.team.map(t => `<tr><td><b>${esc(t.name)}</b></td><td>${esc(t.email)}</td><td>${esc(t.role)}</td></tr>`).join('')}</tbody></table></div>
    <section class="box"><h2>Your data</h2><div class="set"><label for="keep"><b>Delete lists and results after</b><br><span class="mute">Applies to new uploads.</span></label><select id="keep"><option>7 days</option><option selected>30 days</option></select></div>
    <div class="set"><label for="share"><b>Share bounce results to improve decisions</b><br><span class="mute">Off unless you turn it on.</span></label><select id="share"><option>Off</option><option>On</option></select></div>
    <div class="set"><div><b>Emails sent to your contacts</b><br><span class="mute">We check addresses without sending them a message.</span></div><b>Never</b></div></section>`;
    $('#invite').onclick = () => toast('Invites start when the server is connected');
  },
};

function drawChart(days) {
  const box = $('#chart'), svg = box.querySelector('svg'), keys = ['send', 'caution', 'stop'], data = days.map(d => ({ d: d.date, c: count(d.rows), t: d.rows.length }));
  const max = Math.max(...data.map(d => d.t)), step = [100, 200, 500, 1000, 2000].find(s => max / s <= 5) || 5000, top = Math.ceil(max / step) * step;
  const draw = () => {
    const W = svg.clientWidth, H = 250, L = 46, B = 26, y = v => 10 + (H - B - 10) * (1 - v / top), w = (W - L) / data.length, bw = Math.min(24, w * .62);
    let h = '';
    for (let v = 0; v <= top; v += step) h += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${n(v)}</text>`;
    data.forEach((d, i) => {
      const x = L + i * w + (w - bw) / 2; let sum = 0;
      const live = keys.filter(k => d.c[k]);
      h += `<g class="col" style="--i:${i};transform-origin:0 ${y(0)}px">`;
      live.forEach((k, j) => { const y0 = y(sum); sum += d.c[k]; const y1 = y(sum), gap = j ? 2 : 0, hh = Math.max(1, y0 - y1 - gap), r = j === live.length - 1 ? Math.min(4, hh) : 0; h += `<path class="a-${k}" fill="var(--c)" d="M${x} ${y1 + hh}V${y1 + r}q0-${r} ${r}-${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y1 + hh}z"/>`; });
      h += '</g>';
      if ((data.length - 1 - i) % (W < 620 ? 4 : 2) === 0) h += `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="${i === data.length - 1 && w < 48 ? 'end' : 'middle'}" ${i === data.length - 1 && w < 48 ? `dx="${bw / 2}"` : ''}>${date(d.d)}</text>`;
      h += `<rect data-i="${i}" x="${L + i * w}" y="0" width="${w}" height="${H - B}" fill="transparent"/>`;
    });
    svg.innerHTML = h; svg.classList.toggle('grow', first); first = false;
  };
  let first = true;
  svg.onpointermove = e => {
    const i = e.target.dataset?.i; box.querySelector('.tip')?.remove(); if (i == null) return;
    const d = data[i], t = document.createElement('div'); t.className = 'tip num';
    t.innerHTML = `<b>${date(d.d)}, ${n(d.t)}</b>${keys.map(k => `<br><span class="a-${k}"><i class="dot"></i></span>${ACTIONS[k]} ${n(d.c[k])}`).join('')}`;
    box.append(t); const x = 46 + (+i + .5) * (svg.clientWidth - 46) / data.length; t.style.left = Math.max(0, Math.min(svg.clientWidth - t.offsetWidth, x > svg.clientWidth / 2 ? x - t.offsetWidth - 16 : x + 16)) + 'px';
  };
  svg.onpointerleave = () => box.querySelector('.tip')?.remove();
  observer = new ResizeObserver(draw); observer.observe(svg);
}

const dl = k => window.self === window.top ? `<button class="btn alt" data-dl="${k}">Download CSV</button>` : ''; // previews block downloads
function showSlip(r) { const d = $('#slip'); d.innerHTML = `<button class="x" data-close aria-label="Close" autofocus>×</button>${slip(r)}`; d.showModal(); }
let shownView = '', fresh = false; // fresh: a check just ran, so its slip prints
function render() {
  observer?.disconnect();
  let h = location.hash.slice(1) || 'overview', id;
  if (h.startsWith('list-')) { id = h.slice(5); h = 'list'; }
  if (!views[h]) h = 'overview';
  main.innerHTML = `<div class="topbar"><span><span class="org">Northfield Agency <i>/</i></span> ${nav[h === 'list' ? 'lists' : h]}</span><span class="tag" title="Results in the sample lists are made up to show the screens">Draft with sample data</span></div>`;
  views[h](id);
  if (h !== shownView) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); main.querySelectorAll('.kpis b').forEach(b => { const m = b.textContent.match(/^([\d,]+)(%?)$/); if (m) roll(b, +m[1].replace(/,/g, ''), v => n(v) + m[2]); }); }
  shownView = h;
  if (fresh) { main.querySelector('.slip')?.classList.add('print'); fresh = false; }
  $('#nav').innerHTML = Object.keys(nav).map(k => `<a href="#${k}" ${k === h || (k === 'lists' && h === 'list') ? 'aria-current="page"' : ''}><svg viewBox="0 0 20 20" aria-hidden="true">${icons[k]}</svg>${nav[k]}</a>`).join('');
  { const c = API.credits(); $('#left').textContent = n(c.left); $('#useb').style.width = c.left / c.bought * 100 + '%'; }
}
const runCheck = email => { if (!email.trim()) return toast('Type an address first'); API.check(email); fresh = true; if (location.hash === '#check') render(); else location.hash = 'check'; scrollTo(0, 0); };
const addList = (name, text) => { const l = API.addList(name, text); if (!l) return toast('No email address found in that file'); $('#up').close(); $('#paste').value = ''; location.hash = 'list-' + l.id; };

document.addEventListener('submit', e => { if (e.target.id === 'ask') { e.preventDefault(); runCheck($('#email').value); } });
document.addEventListener('click', e => {
  const t = e.target, hit = s => t.closest(s);
  if (hit('[data-try]')) runCheck(hit('[data-try]').dataset.try);
  else if (hit('[data-upload]')) $('#up').showModal();
  else if (hit('[data-close]') || t.tagName === 'DIALOG') t.closest('dialog').close();
  else if (hit('[data-go]') && !hit('a')) location.hash = hit('[data-go]').dataset.go;
});
const read = async f => { if (!f) return; if (f.size > 2e7) return toast('Files over 20 MB need the server'); addList(f.name, await f.text()); };
$('#file').onchange = e => { read(e.target.files[0]); e.target.value = ''; };
const drop = $('#drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); };
drop.ondragleave = () => drop.classList.remove('on');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); read(e.dataTransfer.files[0]); };
$('#go').onclick = () => addList('Pasted addresses', $('#paste').value);
addEventListener('hashchange', () => { render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
render();
}
