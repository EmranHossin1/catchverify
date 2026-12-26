{
const $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = x => x.toLocaleString('en-US'), pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '0%';
const date = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const ACTIONS = { send: 'Send', caution: 'Send with caution', stop: 'Do not send', pending: 'Waiting for server' };
/* Result icons: a tick, a broken ring, a ring struck out. Shape tells them apart as well as colour. */
const OPENING = 'M17.7 6.7A8 8 0 1 0 17.7 17.3';
const glyph = a => `<svg class="gl" viewBox="0 0 24 24" aria-hidden="true">${a === 'pending' ? `<path d="${OPENING}" fill="none" stroke="var(--c)" stroke-width="2.8"/>` : `<circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--c)" stroke-width="2.8" ${a === 'caution' ? 'stroke-dasharray="4.4 2.276"' : ''}/>${{ send: '<path d="m8 12.3 2.9 2.9 5.2-6.2" fill="none" stroke="var(--c)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>', caution: '<circle cx="12" cy="12" r="2.6" fill="var(--c)"/>', stop: '<path d="m6.2 17.8 11.6-11.6" stroke="var(--c)" stroke-width="2.8"/>' }[a]}`}</svg>`;
const act = a => `<span class="act a-${a}">${glyph(a)}${ACTIONS[a]}</span>`;
const loader = '<svg class="gl orb" viewBox="0 0 24 24" aria-hidden="true"><path d="' + OPENING + '" fill="none" stroke="currentColor" stroke-width="3.4" opacity=".35"/><circle cx="20" cy="12" r="2.8" fill="var(--accent)"/></svg>';
/* The evidence ring: one arc for each fact. The dot stands in the opening when we are sure. */
const SHIFT = { send: 0, caution: 15, stop: 34, pending: 34 }, OPEN = .6;
const arc = (r, a, b) => { const at = t => `${(100 + r * Math.cos(t)).toFixed(2)} ${(100 + r * Math.sin(t)).toFixed(2)}`; return `M${at(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}`; };
const ring = r => { const f = r.facts, span = (6.2832 - 2 * OPEN) / f.length; return `<svg class="ring" viewBox="0 0 200 200" role="img" aria-label="${ACTIONS[r.action]}${r.risk == null ? '' : `, ${r.risk}% bounce risk`}">${f.map((v, i) => `<path d="${arc(76, OPEN + i * span + (i ? .045 : 0), OPEN + (i + 1) * span - (i < f.length - 1 ? .045 : 0))}" fill="none" stroke-width="26" stroke="var(--${v > 0 ? 'ink' : v < 0 ? 'stop' : 'faint'})"/>`).join('')}<circle class="d a-${r.action}" cx="176" cy="100" r="19" fill="var(--c)" style="transform:translateX(${SHIFT[r.action]}px)"/><text x="96" y="${r.risk == null ? 114 : 107}" text-anchor="middle" font-size="42">${r.risk == null ? '?' : r.risk + '%'}</text>${r.risk == null ? '' : '<text class="cap" x="96" y="126" text-anchor="middle" font-size="12">bounce risk</text>'}</svg>`; };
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
const slip = r => `<div class="slip"><h2>${esc(r.email)}</h2><div class="ringbox">${ring(r)}</div>
  <div class="top">${act(r.action)}<p>${esc(r.reason)}</p></div>
  <dl>${r.evidence.map(([k, v], i) => `<div><dt><i class="sg s${r.facts[i]}"></i>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <dl class="meta"><div><dt>Mailbox</dt><dd>${esc(r.mailbox)}</dd></div><div><dt>Mail provider</dt><dd>${esc(r.provider)}</dd></div>${r.flags.length ? `<div><dt>Flags</dt><dd>${flags(r.flags)}</dd></div>` : ''}
  <div><dt>Credits</dt><dd>${r.charged ? '1 credit' : 'Free, because we did not decide this one'}</dd></div></dl></div>`;
let toastTimer;
const toast = t => { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; ($('dialog[open]') || document.body).append(e); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.remove(), 3500); };
const copy = (text, msg) => navigator.clipboard?.writeText(text).then(() => toast(msg), () => toast('Your browser blocked copying')) ?? toast('Your browser blocked copying');

const icons = { overview: '<path d="M3 10 10 3l7 7v7H3z"/>', check: '<circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/>', lists: '<path d="M3 5h14M3 10h14M3 15h9"/>', api: '<path d="m7 5-5 5 5 5m6-10 5 5-5 5"/>', billing: '<path d="M2 5h16v11H2zM2 9h16"/>', team: '<circle cx="8" cy="7" r="3"/><path d="M2 17c0-4 12-4 12 0M14 5a3 3 0 0 1 0 5m4 7c0-2-1-3-3-3.500"/>' };
const nav = { overview: 'Overview', check: 'Check', lists: 'Lists', api: 'API', billing: 'Billing', team: 'Team' };

const askForm = (value = '') => `<div class="ask"><h2><label for="email">Check one address</label></h2>
  <form id="ask"><input id="email" name="email" inputmode="email" autocomplete="off" spellcheck="false" placeholder="name@company.com" value="${esc(value)}"><button class="btn">Check</button></form>
  <div class="try"><span style="width:100%">Sample addresses:</span>${API.examples.map(e => `<button class="link" data-try="${esc(e.email)}">${esc(e.email)}</button>`).join('')}</div></div>`;
/* The first thing on the overview: one address, or a whole list. Nothing else to learn before starting. */
const startCard = () => `<section class="start" id="start"><div><h1>Who do you want to check?</h1>
  <form id="ask"><label class="vh" for="email">Email address</label><input id="email" name="email" inputmode="email" autocomplete="off" spellcheck="false" placeholder="Type one email address"><button class="btn">Check</button></form>
  <div class="try"><span>Or try a sample:</span>${API.examples.slice(0, 1).map(e => `<button class="link" data-try="${esc(e.email)}">${esc(e.email)}</button>`).join('')}</div></div>
  <button class="dropin" data-upload><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m-5 5 5-5 5 5M4 19h16"/></svg><b>Upload a whole list</b><span>Drop a CSV here, or click to choose</span></button></section>`;
const listTable = ls => `<table class="click stack lists"><thead><tr><th>List</th><th>Addresses</th><th style="width:30%">Result</th><th>Safe to send</th><th>Added</th></tr></thead><tbody>${ls.map(l => {
  const c = count(l.rows);
  return `<tr data-go="list-${l.id}"><td><a class="open" href="#list-${l.id}" style="text-decoration:none">${esc(l.name)}</a></td><td class="num">${n(l.rows.length)}</td><td>${bar(c)}</td><td class="num hide">${c.pending ? 'Waiting' : `${n(c.send)} (${pct(c.send, l.rows.length)})`}</td><td class="hide">${date(l.date)}</td></tr>`; }).join('')}</tbody></table>`;

let observer;
const views = {
  overview() {
    const days = API.days(), all = days.flatMap(d => d.rows), c = count(all), ca = all.filter(r => r.flags.includes('catch-all'));
    const decided = ca.filter(r => r.action !== 'caution').length, free = all.filter(r => !r.charged).length;
    main.innerHTML += `${startCard()}
    <div class="kpis num"><div><b>${n(all.length)}</b><span>Checked in 14 days</span></div><div><b>${pct(c.send, all.length)}</b><span>Safe to send</span></div><div><b>${pct(decided, ca.length)}</b><span>Catch-alls decided, of ${n(ca.length)}</span></div><div><b>${n(free)}</b><span>Not charged</span></div></div>
    <section class="box"><h2>Addresses checked each day</h2>${legend()}<div class="chart" id="chart"><svg role="img" aria-label="Addresses checked each day, by action. The table below has every number."></svg></div>
    <details><summary class="small mute" style="cursor:pointer;padding:10px 0">Show as a table</summary><div class="scroll"><table class="num small"><thead><tr><th>Day</th><th>Send</th><th>Caution</th><th>Do not send</th><th>Total</th></tr></thead><tbody>${days.map(d => { const k = count(d.rows); return `<tr><td>${date(d.date)}</td><td>${n(k.send)}</td><td>${n(k.caution)}</td><td>${n(k.stop)}</td><td>${n(d.rows.length)}</td></tr>`; }).join('')}</tbody></table></div></details></section>
    <section class="pair"><div class="box"><h2>Recent lists</h2>${listTable(API.lists().slice(0, 4))}</div>
    <div class="box"><h2>Catch-alls decided, by provider</h2><div class="hbars">${[...new Set(ca.map(r => r.provider))].map(p => { const x = ca.filter(r => r.provider === p), d = x.filter(r => r.action !== 'caution').length; return [p, d / x.length, d, x.length]; }).sort((a, b) => b[1] - a[1]).map(([p, k, d, t]) => `<div title="${n(d)} of ${n(t)}"><span>${esc(p)}</span><b>${Math.round(k * 100)}%</b><i><i style="width:${k * 100}%"></i></i><small>${n(d)} of ${n(t)}</small></div>`).join('')}</div></div></section>`;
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
    <div class="plan">${waiting ? `<div style="grid-column:1/-1"><h2>${n(c.pending)} addresses passed the first checks</h2><p style="margin-top:6px">They need a mailbox check before you can send. That starts when the server is connected. ${n(c.stop)} were stopped here already.</p><div class="row" style="margin-top:14px"><button class="btn" data-export="all">Copy results</button>${dl('all')}</div></div>` : `<div class="planhead"><div><h2><label for="risk">Who gets your email?</label></h2><p class="mute">Every dot is an address, placed by its bounce risk. Drag the line.</p></div><div class="row"><button class="btn" data-export="plan">Copy addresses</button>${dl('plan')}</div></div>
    <div class="swarm"><canvas id="swarm" aria-hidden="true"></canvas><input type="range" id="risk" min="1" max="30" value="5" aria-label="Highest bounce risk to include, in percent"><div class="flagline" id="line"><b id="riskv"></b></div></div>
    <div class="out"><div><b id="pn"></b>addresses to send</div><div><b id="pb"></b>bounces to expect</div><div><b id="pr"></b>average risk</div></div>`}</div>
    <section class="box"><h2>Every result</h2><div class="chips" id="chips"></div><div class="tools"><input id="q" type="search" placeholder="Search address or reason" aria-label="Search address or reason"><select id="flag" aria-label="Flag"><option value="">All flags</option>${all.map(f => `<option>${esc(f)}</option>`).join('')}</select></div>
    <table class="click stack lists"><thead><tr><th style="width:44%">Address and reason</th><th>Action</th><th><button class="link" id="sort" style="font-weight:600">Bounce risk</button></th><th>Provider</th><th>Flags</th></tr></thead><tbody id="rows"></tbody></table><div class="pager" id="pager"></div></section>`;
    const plan = () => l.rows.filter(r => ['send', 'caution'].includes(r.action) && r.risk <= +$('#risk').value);
    const crowd = l.rows.filter(r => ['send', 'caution'].includes(r.action) && r.risk <= 30), paintSwarm = waiting ? null : swarm($('#swarm'), crowd.map(r => r.risk));
    const drawPlan = () => { if (waiting) return; const p = plan(), b = p.reduce((s, r) => s + r.risk / 100, 0), v = +$('#risk').value; $('#riskv').textContent = v + '%'; $('#line').style.left = v / 30 * 100 + '%'; $('#riskv').className = v > 22 ? 'flip' : ''; roll($('#pn'), p.length); roll($('#pb'), Math.round(b)); $('#pr').textContent = (p.length ? b / p.length * 100 : 0).toFixed(1) + '%'; paintSwarm(v); };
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
    $('#rows').onclick = e => { const t = e.target.closest('[data-row]'); if (t) showSlip(l.rows[t.dataset.row], pick()); };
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
  -d email=maya.torres@northfield.example</pre></div><div><h2 style="margin-bottom:12px">Get a decision with reasons</h2><pre class="wrap">${esc(JSON.stringify({ action: 'send', mailbox: 'exists', bounce_risk: 4, flags: ['catch-all'], evidence: Object.fromEntries(API.examples[0].evidence.map(([k, v]) => [k.toLowerCase().replace(/ /g, '_'), v])) }, null, 2))}</pre></div></section>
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

/* One dot for each address, gathered around its risk. Dots up to the line are dark. */
function swarm(cv, risks) {
  const c = cv.getContext('2d'), bins = Array.from({ length: 31 }, (_, r) => risks.filter(x => x === r).length), heat = new Float32Array(31); let lim = 5, busy = 0;
  const paint = () => {
    const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, css = getComputedStyle(cv); if (!W) return;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
    const base = H - 26, bw = W / 30, most = Math.max(1, ...bins); let per = 1, s = Math.min(9, bw); while (Math.ceil(most / per) * s > base - 16) { per++; s = Math.min(9, bw / (per + .6)); }
    for (let r = 1; r <= 30; r++) for (const [col, a] of [[css.borderTopColor, 1 - heat[r]], [css.color, heat[r]]]) { if (a < .02) continue; c.globalAlpha = a; c.fillStyle = col; for (let i = 0; i < bins[r]; i++) { const row = i / per | 0, inRow = Math.min(per, bins[r] - row * per); c.beginPath(); c.arc((r - .5) * bw + (i % per - (inRow - 1) / 2) * s, (base - 6) / 2 + (row % 2 ? 1 : -1) * Math.ceil(row / 2) * s, s * .4, 0, 6.283); c.fill(); } }
    c.globalAlpha = 1; c.fillStyle = css.borderRightColor; c.fillRect(0, base, W, 1); c.fillStyle = css.borderBottomColor; c.font = '13px "Mona Sans",sans-serif'; [1, 10, 20, 30].forEach(v => { c.textAlign = v === 1 ? 'left' : v === 30 ? 'right' : 'center'; c.fillText(v + '%', v === 1 ? 0 : v === 30 ? W : (v - .5) * bw, H - 5); });
  };
  const melt = () => { let go = false; for (let r = 1; r <= 30; r++) { const to = r <= lim ? 1 : 0; heat[r] += (to - heat[r]) * (still ? 1 : .25); if (Math.abs(to - heat[r]) > .01) go = true; else heat[r] = to; } paint(); busy = go && cv.isConnected ? requestAnimationFrame(melt) : 0; };
  observer = new ResizeObserver(paint); observer.observe(cv);
  return v => { lim = v; if (!busy) melt(); };
}

const dl = k => window.self === window.top ? `<button class="btn alt" data-dl="${k}">Download CSV</button>` : ''; // previews block downloads
let around = [], here = 0;
function showSlip(r, rows = [r]) {
  around = rows; here = rows.indexOf(r); const d = $('#slip');
  d.innerHTML = `<div class="bar2"><span class="mute small">${n(here + 1)} of ${n(rows.length)}</span><button data-step="-1" aria-label="Previous address" ${here ? '' : 'disabled'}>↑</button><button data-step="1" aria-label="Next address" ${here < rows.length - 1 ? '' : 'disabled'}>↓</button><button data-close aria-label="Close" autofocus>×</button></div>${slip(r)}`;
  if (!d.open) d.showModal(); land(d);
}
/* The dot comes in from outside and stops where the evidence puts it. */
const land = box => { const d = box.querySelector('.ring .d'); if (d && !still) d.animate([{ transform: 'translateX(70px)', opacity: 0 }, { transform: d.style.transform, opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.3,1.4,.5,1)' }); };
const stepSlip = by => { const r = around[here + by]; if (r) showSlip(r, around); };
$('#slip').addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); stepSlip(e.key === 'ArrowDown' ? 1 : -1); } });

/* Search across pages, lists and addresses */
let found = [], mark = 0;
const look = () => {
  const q = $('#jq').value.trim().toLowerCase(), hit = t => t.toLowerCase().includes(q);
  found = [...Object.keys(nav).filter(k => hit(nav[k])).map(k => ['Page', nav[k], () => { location.hash = k; }]), ['Action', 'Upload a list', () => $('#up').showModal()], ...API.lists().filter(l => hit(l.name)).map(l => ['List', l.name, () => { location.hash = 'list-' + l.id; }])].filter(f => hit(f[1]));
  if (q.length > 1) for (const l of API.lists()) { for (const r of l.rows) { if (found.length > 11) break; if (r.email.includes(q)) found.push([l.name, r.email, () => showSlip(r)]); } }
  if (q.includes('@')) found.unshift(['Action', 'Check ' + q, () => runCheck(q)]);
  mark = Math.min(mark, Math.max(0, found.length - 1));
  $('#jl').innerHTML = found.map(([k, t], i) => `<button data-j="${i}" class="${i === mark ? 'on' : ''}" tabindex="-1"><span>${esc(t)}</span><small>${esc(k)}</small></button>`).join('') || '<p class="empty">Nothing found. Try part of an address or a list name.</p>';
  $('#jl .on')?.scrollIntoView({ block: 'nearest' });
};
const openJump = () => { $('#jq').value = ''; mark = 0; look(); $('#jump').showModal(); $('#jq').focus(); };
const take = i => { const f = found[i]; $('#jump').close(); f?.[2](); };
$('#find').onclick = openJump; $('#jq').oninput = () => { mark = 0; look(); };
$('#jump').addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark = (mark + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % Math.max(1, found.length); look(); } else if (e.key === 'Enter') { e.preventDefault(); take(mark); } });
$('#jl').onclick = e => { const b = e.target.closest('[data-j]'); if (b) take(+b.dataset.j); };
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openJump(); } });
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
  if (fresh) { const p = main.querySelector('.slip'); if (p) { p.classList.add('print'); land(p); } fresh = false; }
  $('#nav').innerHTML = Object.keys(nav).map(k => `<a href="#${k}" ${k === h || (k === 'lists' && h === 'list') ? 'aria-current="page"' : ''}><svg viewBox="0 0 20 20" aria-hidden="true">${icons[k]}</svg>${nav[k]}</a>`).join('');
  { const c = API.credits(); $('#left').textContent = n(c.left); $('#useb').style.width = c.left / c.bought * 100 + '%'; }
}
const runCheck = async email => { if (!email.trim()) return toast('Type an address first'); const b = $('#ask .btn'); if (b && !still) { b.innerHTML = loader + 'Checking'; b.disabled = true; await new Promise(r => setTimeout(r, 750)); } API.check(email); fresh = true; if (location.hash === '#check') render(); else location.hash = 'check'; scrollTo(0, 0); };
const addList = (name, text) => { const l = API.addList(name, text); if (!l) return toast('No email address found in that file'); $('#up').close(); $('#paste').value = ''; location.hash = 'list-' + l.id; };

document.addEventListener('submit', e => { if (e.target.id === 'ask') { e.preventDefault(); runCheck($('#email').value); } });
document.addEventListener('click', e => {
  const t = e.target, hit = s => t.closest(s);
  if (hit('[data-step]')) stepSlip(+hit('[data-step]').dataset.step);
  else if (hit('[data-try]')) runCheck(hit('[data-try]').dataset.try);
  else if (hit('[data-upload]')) $('#up').showModal();
  else if (hit('[data-close]') || t.tagName === 'DIALOG') t.closest('dialog').close();
  else if (hit('[data-go]') && !hit('a')) location.hash = hit('[data-go]').dataset.go;
});
const read = async f => { if (!f) return; if (f.size > 2e7) return toast('Files over 20 MB need the server'); addList(f.name, await f.text()); };
$('#file').onchange = e => { read(e.target.files[0]); e.target.value = ''; };
/* The sky follows the pointer and the page. Only transforms change, so it costs almost nothing. */
if (!still) {
  let x = 0, y = 0, tick = 0; const paint = () => { tick = 0; $('#sky').style.transform = `translate3d(${x * 90}px,${y * 70 - scrollY * .12}px,0)`; }, ask = () => { tick ||= requestAnimationFrame(paint); };
  addEventListener('pointermove', e => { x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; const s = $('#start'); if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--x', e.clientX - r.left + 'px'); s.style.setProperty('--y', e.clientY - r.top + 'px'); } ask(); }, { passive: true });
  addEventListener('scroll', ask, { passive: true });
}
/* A file dropped on the overview card goes straight in. */
main.addEventListener('dragover', e => { const d = e.target.closest('.dropin'); if (d) { e.preventDefault(); d.classList.add('on'); } });
main.addEventListener('dragleave', e => e.target.closest('.dropin')?.classList.remove('on'));
main.addEventListener('drop', e => { const d = e.target.closest('.dropin'); if (d) { e.preventDefault(); d.classList.remove('on'); read(e.dataTransfer.files[0]); } });
const drop = $('#drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); };
drop.ondragleave = () => drop.classList.remove('on');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); read(e.dataTransfer.files[0]); };
$('#go').onclick = () => addList('Pasted addresses', $('#paste').value);
addEventListener('hashchange', () => { render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
render();
}
