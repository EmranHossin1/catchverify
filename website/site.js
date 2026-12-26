{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms)), n = x => x.toLocaleString('en-US');
document.querySelectorAll('[data-app]').forEach(a => { const h = a.getAttribute('href').split('#')[1]; a.href = SITE.app + (h ? '#' + h : ''); });
const inView = (el, f, at = .15) => { const io = new IntersectionObserver(e => f(e[0].isIntersecting), { threshold: at }); io.observe(el); };

/* ---------- Header ---------- */
const bar = $('top'), solid = () => bar.classList.toggle('solid', scrollY > innerHeight * 3.4); addEventListener('scroll', solid, { passive: true }); solid();
const menu = open => { $('menu').classList.toggle('open', open); $('burger').setAttribute('aria-expanded', open); };
$('burger').onclick = () => menu(!$('menu').classList.contains('open')); $('menu').onclick = () => menu(false); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ---------- The evidence ring: one arc for each fact ---------- */
const polar = (r, a, c = 100) => [c + r * Math.cos(a), c + r * Math.sin(a)], OPEN = .6;
const arc = (r, a, b) => { const [x, y] = polar(r, a), [u, v] = polar(r, b); return `M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${u.toFixed(2)} ${v.toFixed(2)}`; };
const TONE = { send: '#0b8f73', caution: '#e08a00', stop: '#cf3d22' }, SHIFT = { send: 0, caution: 15, stop: 34 }; // how far the dot stands from its place
/* facts: 1 speaks for the address, 0 says nothing, -1 speaks against it */
const ring = (facts, act, risk) => { const span = (6.2832 - 2 * OPEN) / facts.length, pad = .045;
  return `<svg class="ring" viewBox="0 0 200 200" role="img" aria-label="${LABEL[act]}, ${risk}% bounce risk">${facts.map((f, i) => `<path d="${arc(76, OPEN + i * span + (i ? pad : 0), OPEN + (i + 1) * span - (i < facts.length - 1 ? pad : 0))}" fill="none" stroke-width="${f ? 26 : 26}" stroke="${f > 0 ? '#16121a' : f < 0 ? '#cf3d22' : '#dcd7de'}"/>`).join('')}<circle class="d" cx="176" cy="100" r="19" fill="${TONE[act]}" style="transform:translateX(${SHIFT[act]}px)"/><text x="96" y="107" text-anchor="middle" font-size="42">${risk}%</text><text class="cap" x="96" y="126" text-anchor="middle" font-size="12">bounce risk</text></svg>`; };
const LABEL = { send: 'Send', caution: 'Caution', stop: 'Do not send' };
/* Result icons: a tick, a broken ring, a ring struck out. Shape tells them apart as well as colour. */
const glyph = act => `<svg class="gl" viewBox="0 0 24 24" aria-hidden="true">${act === 'idle' ? '<path d="M17.7 6.7A8 8 0 1 0 17.7 17.3" fill="none" stroke="#16121a" stroke-width="3.4"/>' : act === 'wait' ? '<path d="M17.7 6.7A8 8 0 1 0 17.7 17.3" fill="none" stroke="#cdc7d0" stroke-width="3.4"/><circle class="orbg" cx="20" cy="12" r="2.7" fill="#ec1c78"/>' : act === 'stop' ? `<circle cx="12" cy="12" r="8.5" fill="none" stroke="${TONE.stop}" stroke-width="2.8"/><path d="m6.2 17.8 11.6-11.6" stroke="${TONE.stop}" stroke-width="2.8"/>` : act === 'caution' ? `<circle cx="12" cy="12" r="8.5" fill="none" stroke="${TONE.caution}" stroke-width="2.8" stroke-dasharray="4.4 2.276"/><circle cx="12" cy="12" r="2.6" fill="${TONE.caution}"/>` : `<circle cx="12" cy="12" r="8.5" fill="none" stroke="${TONE.send}" stroke-width="2.8"/><path d="m8 12.3 2.9 2.9 5.2-6.2" fill="none" stroke="${TONE.send}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;

const SAMPLES = [
  ['maya.torres@northfield.example', 'send', 4, [['Name pattern', 'first.last, as used at this company', 1], ['Public trace', 'Listed on the company website', 1], ['Past delivery', 'No bounce in the last 90 days', 1], ['Mail server', 'Accepts every address', 0]], 'The mail server says yes to everyone, but three other facts agree that this is a real person.'],
  ['jonas47k@oakmere.example', 'stop', 88, [['Name pattern', 'Does not match any used here', -1], ['Public trace', 'None found', 0], ['Past delivery', 'Bounced for another sender', -1], ['Mail server', 'Accepts every address', 0]], 'The mail server says yes to everyone. The name does not fit this company, and mail has already bounced.'],
  ['elena.fischer@tidewell.example', 'caution', 16, [['Name pattern', 'Matches this company', 1], ['Public trace', 'None found', 0], ['Past delivery', 'No history yet', 0], ['Mail server', 'Accepts every address', 0]], 'One fact is not enough. We say so, give the risk, and do not charge.'],
  ['priya.raman@harborline.example', 'send', 1, [['Mail server', '250 2.1.5 OK', 1], ['Random address test', 'Refused, so the yes is real', 1], ['Name pattern', 'Matches this company', 1], ['Past delivery', 'No bounce in the last 90 days', 1]]],
  ['old.account@pinegate.example', 'stop', 98, [['Mail server', '550 5.1.1 No such mailbox', -1], ['Random address test', 'Refused, so the no is real', -1], ['Name pattern', 'Matches this company', 1], ['Past delivery', 'No history', 0]]],
  ['omar.haddad@copperleaf.example', 'send', 3, [['Name pattern', 'first.last, as used at this company', 1], ['Public trace', 'Conference speaker page', 1], ['Past delivery', 'No bounce in the last 90 days', 1], ['Mail server', 'Accepts every address', 0]]],
  ['sofia.rossi@brightloom.example', 'send', 2, [['Mail server', '250 2.1.5 OK', 1], ['Random address test', 'Refused, so the yes is real', 1], ['Public trace', 'None found', 0], ['Name pattern', 'Matches this company', 1]]],
];

/* ---------- Try one address, right in the first screen ---------- */
/* Samples show a finished answer. Anything typed gets the checks that need no server, and says so. */
const say = (act, title, risk, why, tail = '') => { const v = $('verdict'); v.hidden = false; v.className = 'verdict t-' + act; v.innerHTML = `${glyph(act)}<b></b><em>${risk == null ? '' : risk + '% bounce risk'}</em><p></p>`; v.querySelector('b').textContent = title; v.querySelector('p').textContent = why + tail; if (!still) v.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
let asked = 0;
const ask = async email => {
  const me = ++asked, hit = SAMPLES.find(s => s[0] === email); $('verdict').hidden = false; $('verdict').className = 'verdict'; $('verdict').innerHTML = `${glyph('wait')}<b>Checking</b><em></em><p>Reading the address and its domain.</p>`;
  await wait(750); if (me !== asked) return;
  if (hit) return say(hit[1], LABEL[hit[1]], hit[2], hit[4], ' Sample address.');
  const r = CHECKS.check(email);
  if (r.action === 'stop') say('stop', 'Do not send', r.risk, r.reason + (/[?.]$/.test(r.reason) ? '' : '.')); else say('idle', 'First checks passed', null, 'The format and domain look fine. The mailbox check starts when our server is connected.');
};
$('tryit').onsubmit = e => { e.preventDefault(); const v = $('addr').value.trim().toLowerCase(); if (v) ask(v); else $('addr').focus(); };
$('samples').insertAdjacentHTML('beforeend', [['real person', 0], ['made-up name', 1], ['unsure', 2]].map(([t, i]) => `<button type="button" data-s="${i}">${t}</button>`).join(''));
$('samples').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { $('addr').value = SAMPLES[b.dataset.s][0]; ask(SAMPLES[b.dataset.s][0]); } };

/* ---------- Product window: a list that checks itself, then waits for you ---------- */
const goal = { send: 714, caution: 192, stop: 334 }, total = 1240;
const evidence = i => { const [who, act, risk, ev] = SAMPLES[i]; $('wev').innerHTML = `<h4>${who}</h4><div class="ringbox">${ring(ev.map(e => e[2]), act, risk)}</div><ul>${ev.map(([k, v, f]) => `<li><i class="sg ${f > 0 ? '' : f < 0 ? 'bad' : 'no'}"></i><b>${k}</b><span>${v}</span></li>`).join('')}</ul>`; settle($('wev').querySelector('.d'), act); };
/* The dot arrives from outside and stops where the evidence puts it. */
const settle = (d, act) => { if (!still) d.animate([{ transform: 'translateX(70px)', opacity: 0 }, { transform: `translateX(${SHIFT[act]}px)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.3,1.4,.5,1)' }); };
let done = 0, sel = 0, job = 0;
const rows = () => { $('wrows').innerHTML = SAMPLES.map(([who, act, risk], i) => `<button data-i="${i}" class="${i === sel ? 'sel' : ''}" ${i < done ? '' : 'disabled'}>${glyph(i < done ? act : 'wait')}<span class="who">${who}</span><span class="what">${i < done ? LABEL[act] : 'Checking'}</span><em>${i < done ? risk + '%' : ''}</em></button>`).join(''); };
const progress = k => { for (const a in goal) $('n-' + a).textContent = n(Math.round(goal[a] * k)); $('split').innerHTML = Object.keys(goal).map(a => `<i class="t-${a}" style="width:${goal[a] / total * k * 100}%"></i>`).join(''); $('wprog').textContent = k < 1 ? `Checking ${n(Math.round(total * k))} of ${n(total)}` : `${n(total)} addresses checked`; };
const play = async () => {
  const me = ++job; if (still) { done = SAMPLES.length; rows(); evidence(sel); progress(1); return; }
  done = 0; sel = -1; rows(); const t0 = performance.now(), ms = SAMPLES.length * 620 + 300;
  const tick = now => { if (me !== job) return; const k = Math.max(0, Math.min(1, (now - t0) / ms)); progress(1 - (1 - k) ** 2); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  for (let i = 0; i < SAMPLES.length; i++) { await wait(620); if (me !== job) return; done = i + 1; sel = i; rows(); if (i < 3) evidence(i); }
  await wait(500); if (me !== job) return; sel = 0; rows(); evidence(0);
};
done = SAMPLES.length; rows(); evidence(0); progress(1);
/* The window lies back and stands up as it scrolls in. */
const lean = () => { const r = $('win').parentElement.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 1.15 - r.top - 260) / (innerHeight * .75))); $('win').style.transform = k < 1 ? `perspective(1600px) rotateX(${(1 - k) * 22}deg) scale(${.93 + .07 * k})` : ''; };
if (!still) { addEventListener('scroll', lean, { passive: true }); lean(); }
$('wrows').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; job++; done = SAMPLES.length; progress(1); sel = +b.dataset.i; rows(); evidence(sel); $('wrows').children[sel].focus(); };
$('again').onclick = play; let played = false; inView($('wrows'), v => { if (v && !played) { played = true; play(); } }, .35);

/* ---------- Evidence ring ---------- */
let kase = 0;
const dial = i => {
  kase = i; const [, act, risk, ev] = SAMPLES[i];
  $('cases').innerHTML = SAMPLES.slice(0, 3).map(([who, a, , , why], j) => `<button data-c="${j}" aria-pressed="${i === j}">${glyph(a)}${who}<span>${why}</span></button>`).join('');
  // the arcs run clockwise from the opening on the right: bottom right, bottom left, top left, top right
  const at = [3, 2, 1, 0], show = at.map(k => ev[k]);
  $('dial').innerHTML = ring(ev.map(e => e[2]), act, risk) + [show[0], show[1], show[2], show[3]].map(([k, v]) => `<p><b>${k}</b>${v}</p>`).join('');
  settle($('dial').querySelector('.d'), act);
};
dial(0); $('cases').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { dial(+b.dataset.c); $('cases').children[kase].focus(); } };

/* ---------- Risk line over a crowd of addresses ---------- */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const risks = Array.from({ length: 906 }, (_, i) => Math.round(i < 714 ? 1 + (rnd() + rnd()) * 2.3 : 5 + 22 * rnd() ** 1.3)).sort((a, b) => a - b);
const cv = $('swarm'), c2 = cv.getContext('2d'), slider = $('limit'), heat = new Float32Array(31).fill(0); let anim = 0;
const bins = Array.from({ length: 31 }, (_, r) => risks.filter(x => x === r).length);
const paint = () => {
  const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, H); const base = H - 26, bw = W / 30, most = Math.max(...bins); let per = 1, s = bw; while (Math.ceil(most / per) * s > base - 16) { per++; s = bw / (per + .6); }
  for (let r = 1; r <= 30; r++) { const h = heat[r], k = bins[r]; c2.fillStyle = `rgb(${200 - 178 * h},${194 - 176 * h},${203 - 177 * h})`; for (let i = 0; i < k; i++) { const row = i / per | 0, mid = (base - 6) / 2, inRow = Math.min(per, k - row * per); c2.beginPath(); c2.arc((r - .5) * bw + (i % per - (inRow - 1) / 2) * s, mid + (row % 2 ? 1 : -1) * Math.ceil(row / 2) * s, s * (.27 + .14 * h), 0, 6.283); c2.fill(); } }
  c2.fillStyle = '#c9c3cc'; c2.fillRect(0, base, W, 1); c2.fillStyle = '#645d68'; c2.font = '14px "Mona Sans",sans-serif'; [1, 10, 20, 30].forEach(v => { c2.textAlign = v === 1 ? 'left' : v === 30 ? 'right' : 'center'; c2.fillText(v + '%', v === 1 ? 0 : v === 30 ? W : (v - .5) * bw, H - 5); });
};
const melt = () => { const lim = +slider.value; let go = false; for (let r = 1; r <= 30; r++) { const to = r <= lim ? 1 : 0; heat[r] += (to - heat[r]) * (still ? 1 : .22); if (Math.abs(to - heat[r]) > .01) go = true; else heat[r] = to; } paint(); anim = go ? requestAnimationFrame(melt) : 0; };
const risk = () => {
  const lim = +slider.value, k = risks.filter(r => r <= lim), b = k.reduce((s, r) => s + r / 100, 0);
  $('rv').textContent = lim + '%'; $('ln').textContent = n(k.length); $('lb').textContent = n(Math.round(b)); $('lp').textContent = (k.length ? b / k.length * 100 : 0).toFixed(1) + '%';
  $('flagline').style.left = lim / 30 * 100 + '%'; $('rv').style.cssText = lim > 23 ? 'left:auto;right:14px' : ''; if (!anim) melt();
};
slider.oninput = risk; risk(); const again = new ResizeObserver(paint); again.observe(cv); document.fonts?.ready.then(paint);
let swept = false; inView(cv, async v => { if (!v || swept || still) return; swept = true; for (const x of [6, 7, 9, 11, 13, 15, 16, 15, 13, 11, 10]) { await wait(70); if (slider.matches(':active,:focus')) return; slider.value = x; risk(); } }, .5);

/* ---------- Five checks, each adding an arc to the ring ---------- */
$('path').innerHTML = [['Clean up', 'Duplicates, bad formats, typos and throwaway addresses.'], ['Domain', 'Can it receive mail at all, and who hosts it?'], ['Provider rules', 'Google, Microsoft and Yahoo each answer in their own way.'], ['Mail server', 'We ask about a random address first, then the real one.'], ['Catch-all evidence', 'Name patterns, public traces and past bounces, weighed together.']]
  .map(([t, d], i) => { const span = (6.2832 - 2 * OPEN) / 5; return `<li><svg viewBox="0 0 200 200" aria-hidden="true">${[0, 1, 2, 3, 4].map(k => `<path d="${arc(76, OPEN + k * span + .04, OPEN + (k + 1) * span - .04)}" fill="none" stroke-width="28" stroke="${k <= i ? '#16121a' : '#dcd7de'}"/>`).join('')}<circle cx="176" cy="100" r="19" fill="${i === 4 ? '#ec1c78' : '#dcd7de'}"/></svg><h3>${t}</h3><p>${d}</p></li>`; }).join('');

/* ---------- Code ---------- */
const code = {
  cURL: 'curl https://api.catchverify.com/v1/check \\\n  -H "Authorization: Bearer $KEY" \\\n  -d email=maya.torres@northfield.example',
  Node: 'const res = await fetch(\n  "https://api.catchverify.com/v1/check", {\n    method: "POST",\n    headers: { Authorization: `Bearer ${KEY}` },\n    body: new URLSearchParams({ email })\n  });',
  Python: 'res = requests.post(\n    "https://api.catchverify.com/v1/check",\n    headers={"Authorization": f"Bearer {KEY}"},\n    data={"email": email},\n)',
};
let lang = 'cURL';
const tabs = () => { $('tabs').innerHTML = Object.keys(code).map(k => `<button role="tab" aria-selected="${k === lang}" data-l="${k}">${k}</button>`).join(''); $('src').textContent = code[lang]; };
$('tabs').onclick = e => { const l = e.target.dataset.l; if (l) { lang = l; tabs(); $('tabs').querySelector('[aria-selected=true]').focus(); } }; tabs();
const said = (t, ms = 1400) => { $('cp').textContent = t; setTimeout(() => { $('cp').textContent = 'Copy'; }, ms); };
$('cp').onclick = () => navigator.clipboard ? navigator.clipboard.writeText(code[lang]).then(() => said('Copied'), () => said('Copy blocked')) : said('Copy blocked');
const lines = ['{', '  <i>"action"</i>: <s>"send"</s>,', '  <i>"mailbox"</i>: <s>"exists"</s>,', '  <i>"bounce_risk"</i>: <s>4</s>,', '  <i>"flags"</i>: [<s>"catch-all"</s>],', '  <i>"evidence"</i>: {', '    <i>"name_pattern"</i>: <s>"first.last, used here"</s>,', '    <i>"public_trace"</i>: <s>"company website"</s>,', '    <i>"past_delivery"</i>: <s>"no bounce in 90 days"</s>', '  }', '}'];
const answer = k => { $('res').innerHTML = `<code>${lines.slice(0, k).map(l => `<span>${l}</span>`).join('')}</code>`; }; answer(lines.length);
let calling = false; $('runb').onclick = async () => { if (calling) return; calling = true; $('runb').classList.add('go'); answer(0); await wait(900); $('runb').classList.remove('go'); for (let i = 1; i <= lines.length; i++) { answer(i); await wait(45); } calling = false; };

inView(document.querySelector('.lock'), v => { if (v) document.querySelector('.lock').classList.add('in'); }, .3);
}
