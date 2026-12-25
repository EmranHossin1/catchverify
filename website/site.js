{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
let paused = still;
document.querySelectorAll('[data-app]').forEach(a => { a.href = SITE.app + (a.getAttribute('href').split('#')[1] ? '#billing' : ''); });
$('h').innerHTML = $('h').textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');

/* Tells each moving part whether it is on screen, so nothing runs out of sight. */
const seen = new Map();
const eye = new IntersectionObserver(es => es.forEach(e => { const s = seen.get(e.target); s.on = e.isIntersecting; if (s.on) s.enter?.(); }), { threshold: 0.12 });
const watch = (el, enter) => { const s = { on: false, enter }; seen.set(el, s); eye.observe(el); return s; };

/* ---------- Mail flying across the plum bands ---------- */
document.querySelectorAll('.post').forEach(cv => {
  const g = cv.getContext('2d'), view = watch(cv), mouse = { x: -999, y: -999 };
  let W, H, mail = [], t = 0, last = 0;
  const make = (anywhere) => { const z = Math.random(); return { x: anywhere ? Math.random() * W : -80, y: Math.random() * H, z, s: 16 + z * z * 44, v: 14 + z * 46, a: Math.random() * 6, w: .5 + Math.random(), hot: Math.random() < .22, dx: 0, dy: 0 }; };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); mail = Array.from({ length: Math.round(Math.min(34, W / 40)) }, () => make(true)).sort((a, b) => a.z - b.z); draw(); };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    // The wavy lines of a postmark, very large
    g.lineWidth = 3; g.strokeStyle = '#ff9ccb'; g.globalAlpha = .1;
    for (let k = 0; k < 5; k++) { g.beginPath(); for (let x = -20; x <= W + 20; x += 14) { const y = H * .62 + k * 34 + Math.sin(x / 120 + t * .5) * 26; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    for (const m of mail) {
      const w = m.s, h = w * .68, side = W > 940 ? Math.min(1, Math.max(.3, (m.x / W - .3) * 2)) : .32; // keep the mail faint behind the words
      g.save(); g.translate(m.x + m.dx, m.y + Math.sin(t * m.w + m.a) * 14 + m.dy); g.rotate(Math.sin(t * m.w * .8 + m.a) * .16 - .08);
      g.globalAlpha = (m.hot ? .85 : .75) * side; g.fillStyle = m.hot ? '#ff9ccb' : m.z > .5 ? '#7a3583' : '#5c2065';
      g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w * .05); g.fill();
      g.strokeStyle = '#3d0f45'; g.lineWidth = Math.max(1, w * .045); g.beginPath(); g.moveTo(-w / 2 + 1, -h / 2 + 1); g.lineTo(0, h * .1); g.lineTo(w / 2 - 1, -h / 2 + 1); g.stroke();
      g.restore();
    }
    g.globalAlpha = 1;
  };
  const step = now => {
    requestAnimationFrame(step);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!view.on || paused) return;
    t += dt;
    mail.forEach((m, i) => {
      m.x += m.v * dt;
      const x = m.x + m.dx - mouse.x, y = m.y + m.dy - mouse.y, d = Math.hypot(x, y) || 1, push = d < 130 ? (130 - d) * 2.4 : 0;
      m.dx += (x / d * push - m.dx * 1.6) * dt; m.dy += (y / d * push - m.dy * 1.6) * dt;
      if (m.x > W + 80) mail[i] = { ...make(false), z: m.z, s: m.s, v: m.v };
    });
    draw();
  };
  cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
  cv.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  const ro = new ResizeObserver(size); ro.observe(cv);
  if (!still) requestAnimationFrame(step);
});

/* ---------- The envelope: arrive, read, collect evidence, stamp ---------- */
const mails = [
  { tab: 'Catch-all, real', to: 'maya.torres@northfield.example', kind: 'Catch-all domain', m: 'send', mark: 'SEND', sub: '4% RISK', verdict: 'Send', risk: '4% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'first.last, as used at this company'], ['Public trace', 'Listed on the company website'], ['Past delivery', 'No bounce in the last 90 days']] },
  { tab: 'Catch-all, fake', to: 'jonas47k@oakmere.example', kind: 'Catch-all domain', m: 'stop', mark: 'STOP', sub: '88% RISK', verdict: 'Do not send', risk: '88% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'Does not match any used here'], ['Public trace', 'None found'], ['Past delivery', 'Bounced for another sender']] },
  { tab: 'Clear yes', to: 'priya.raman@harborline.example', kind: 'Normal domain', m: 'send', mark: 'SEND', sub: '1% RISK', verdict: 'Send', risk: '1% bounce risk',
    ev: [['Random address', 'Refused, so its answers mean something'], ['Mail server', '250 2.1.5 OK'], ['Provider', 'Google Workspace'], ['Flags', 'None']] },
  { tab: 'Not provable', to: 'elena.fischer@tidewell.example', kind: 'Catch-all domain', m: 'caution', mark: 'CARE', sub: 'NO CHARGE', verdict: 'Send with caution', risk: '16% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'Matches this company'], ['Public trace', 'None found'], ['Cost', 'Free, because we could not decide']] },
];
const box = $('mail'), env = $('env'), slip = $('slip'), mark = $('cancel');
$('pick').innerHTML = mails.map((m, i) => `<button data-i="${i}">${m.tab}</button>`).join('');
$('c1').setAttribute('font-size', 32);
const fill = i => {
  const x = mails[i];
  $('to').textContent = x.to; $('kind').textContent = x.kind; $('verdict').textContent = x.verdict; $('risk').textContent = x.risk;
  $('c1').textContent = x.mark; $('c2').textContent = x.sub;
  $('ev').innerHTML = x.ev.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  box.className = 'mail m-' + x.m;
  [...$('pick').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
};
// Hold the slip at its tallest sample, so the page never jumps
let widthWas = 0, now = 0;
const hold = () => { if (box.clientWidth === widthWas) return; widthWas = box.clientWidth; const keep = now; slip.style.minHeight = ''; slip.style.minHeight = Math.max(...mails.map((_, i) => { fill(i); return slip.offsetHeight; })) + 'px'; fill(keep); };

let run = 0, live = [];
const go = (el, frames, ms, more = {}) => { const a = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards', ...more }); live.push(a); return a; };
const show = async (i, first) => {
  const me = ++run, stale = () => me !== run;
  live.forEach(a => a.cancel()); live = [];
  if (still) { now = i; fill(i); return; }
  if (!first) {
    const out = [go(env, [{}, { transform: 'translate(46%,-30%) rotate(14deg)', opacity: 0 }], 300, { easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'both' }), go(slip, [{}, { transform: 'translateY(30px)', opacity: 0 }], 200, { fill: 'both' })];
    await wait(290); if (stale()) return;
    out.forEach(a => a.cancel());
  }
  now = i; fill(i);
  const rows = [...$('ev').children], text = mails[i].to, to = $('to');
  go(env, [{ transform: 'translate(-60%,22%) rotate(-13deg)', opacity: 0 }, { transform: 'translate(2%,-1%) rotate(1.500deg)', opacity: 1, offset: .75 }, { transform: 'none' }], 560);
  const typing = 380, each = 24, read = typing + text.length * each;
  // The slip feeds out like a receipt, one line of evidence at a time
  const full = slip.offsetHeight, head = rows[0].offsetTop, feed = 230;
  go(slip, [{ clipPath: `inset(0 0 ${full}px 0)` }, ...rows.map((r, k) => ({ clipPath: `inset(0 0 ${Math.max(0, full - r.offsetTop - r.offsetHeight)}px 0)`, easing: 'steps(6)' })), { clipPath: 'inset(0 0 0 0)' }], feed * (rows.length + 1), { delay: read, easing: 'linear' });
  const done = read + feed * (rows.length + 1);
  [$('verdict'), $('risk')].forEach(e => go(e, [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'none' }], 240, { delay: done + 120 }));
  go(mark, [{ opacity: 0, transform: 'rotate(-26deg) scale(2.4)' }, { opacity: 1, transform: 'rotate(-7deg) scale(.93)', offset: .7 }, { opacity: 1, transform: 'rotate(-8deg) scale(1)' }], 300, { delay: done, easing: 'cubic-bezier(.5,0,.9,.5)' });
  to.textContent = ''; to.style.minHeight = '1.6em'; to.classList.add('caret');
  await wait(typing);
  for (let k = 1; k <= text.length; k++) { if (stale()) return; to.textContent = text.slice(0, k); await wait(each - 4); }
  to.classList.remove('caret');
  await wait(Math.max(0, done - read + 200)); if (stale()) return;
  go(env, [{ transform: 'none' }, { transform: 'translateY(7px) rotate(-.7deg)' }, { transform: 'translateY(-2px) rotate(.3deg)' }, { transform: 'none' }], 260); // the envelope takes the hit
  box.classList.add('fly');
};
let auto = !still, busy = false;
const heroView = watch(box);
const loop = async () => {
  await show(0, true); await wait(3600);
  while (auto) { if (paused || !heroView.on || document.hidden) { await wait(400); continue; } await show((now + 1) % mails.length); if (auto) await wait(3600); }
};
$('pick').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; auto = false; slip.setAttribute('aria-live', 'polite'); show(+b.dataset.i); };
$('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Play motion' : 'Pause motion'; };
hold(); const heldBy = new ResizeObserver(hold); heldBy.observe(box); document.fonts?.ready.then(() => { widthWas = 0; if (!still) return; hold(); });
still ? fill(0) : loop();
if (!still && matchMedia('(hover:hover)').matches) {
  const hero = box.closest('.hero');
  hero.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); box.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 7 + 'deg'); box.style.setProperty('--rx', -((e.clientY - b.top) / b.height - .5) * 6 + 'deg'); });
  hero.addEventListener('pointerleave', () => { box.style.setProperty('--rx', '0deg'); box.style.setProperty('--ry', '0deg'); });
}

// Stamp perforations
let p = '';
for (let x = 2; x <= 98; x += 8) p += `<circle cx="${x}" cy="2" r="2.6"/><circle cx="${x}" cy="118" r="2.6"/>`;
for (let y = 10; y <= 112; y += 8.3) p += `<circle cx="2" cy="${y}" r="2.6"/><circle cx="98" cy="${y}" r="2.6"/>`;
$('perf').innerHTML = p;

/* ---------- 40 domains, 22 of them catch-all: they turn over one by one ---------- */
const grid = $('grid');
grid.innerHTML = Array.from({ length: 40 }, (_, i) => `<svg class="${i < 22 ? 'on' : ''}" style="--i:${i}" viewBox="0 0 40 28"><rect width="40" height="28" rx="2" fill="currentColor"/><path d="m1 2 19 14L39 2" fill="none" stroke="var(--bg)" stroke-width="2"/></svg>`).join('');
if (!still && grid.getBoundingClientRect().top > innerHeight) { grid.classList.add('wait'); watch(grid, () => { grid.classList.remove('wait'); grid.classList.add('run'); }); }

/* ---------- Addresses travel the steps. Easy ones leave early. ---------- */
if (!still) {
  const steps = $('steps'), lis = [...steps.children], view = watch(steps), fate = $('fate');
  const runner = document.createElement('div'); runner.className = 'runner'; runner.setAttribute('aria-hidden', 'true'); steps.after(runner);
  const trips = [[0, 'info@gmial.com', 'typo found, stopped here', 0], [4, 'maya.torres@northfield.example', 'evidence found, safe to send', 1], [1, 'sam@no-mail-here.example', 'domain cannot receive mail', 0], [3, 'priya.raman@harborline.example', 'mail server confirmed it', 1]];
  const dot = i => { const l = lis[i], flat = getComputedStyle(steps).borderInlineStartStyle === 'none' || parseFloat(getComputedStyle(steps).borderInlineStartWidth) === 0; const x = steps.offsetLeft, y = steps.offsetTop; return flat ? [x + l.offsetLeft - 12, y - 50] : [x - 24, y + l.offsetTop - 2]; };
  const at = ([x, y], extra = '') => `translate(${x}px,${y}px) ${extra}`;
  (async () => {
    for (let n = 0; ; n = (n + 1) % trips.length) {
      while (paused || !view.on || document.hidden) await wait(400);
      const [end, who, what, ok] = trips[n];
      runner.innerHTML = '<svg viewBox="0 0 44 31"><rect width="44" height="31" rx="3" fill="#fff"/><path d="m1 2 21 16L43 2" fill="none" stroke="#c4126a" stroke-width="2.5"/></svg>';
      fate.textContent = who;
      for (let i = 0; i <= end; i++) {
        const a = i ? dot(i - 1) : [dot(0)[0] - 40, dot(0)[1]], b = dot(i), up = a[1] === b[1] ? -14 : 0;
        await runner.animate([{ transform: at(a), opacity: i ? 1 : 0 }, { transform: at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + up], 'rotate(6deg)'), opacity: 1 }, { transform: at(b), opacity: 1 }], { duration: i ? 620 : 380, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished;
        lis[i].classList.add('at'); await wait(260);
      }
      fate.textContent = `${who}: ${what}`;
      const b = dot(end);
      runner.innerHTML = `<svg viewBox="0 0 44 31"><rect width="44" height="31" rx="3" fill="${ok ? '#ff9ccb' : '#8a5a90'}"/><path d="${ok ? 'm12 16 7 7 13-15' : 'm15 9 14 14m0-14L15 23'}" fill="none" stroke="#2e0b33" stroke-width="4"/></svg>`;
      await runner.animate([{ transform: at(b, 'scale(1.35)') }, { transform: at(b) }], { duration: 260, fill: 'forwards' }).finished;
      await wait(1500);
      await runner.animate([{ transform: at(b), opacity: 1 }, { transform: at([b[0] + (ok ? 90 : 14), b[1] + (ok ? -36 : 60)], ok ? 'rotate(-10deg)' : 'rotate(38deg)'), opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }).finished;
      lis.forEach(l => l.classList.remove('at'));
    }
  })();
}

/* ---------- Risk slider over a sample list of 240 ---------- */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const risks = Array.from({ length: 240 }, (_, i) => i < 138 ? 1 + rnd() * 4 : i < 180 ? 5 + rnd() * 20 : 99).map(Math.round).sort((a, b) => a - b);
$('dots').innerHTML = risks.map(r => `<i class="${r > 90 ? 'no' : ''}"></i>`).join('');
const cells = [...$('dots').children], slider = $('limit');
let shown = 0;
const lab = () => {
  const lim = +slider.value, k = risks.filter(r => r <= lim), from = Math.min(shown, k.length);
  cells.forEach((c, i) => { c.style.transitionDelay = still ? '' : Math.min(300, Math.abs(i - from) * 5) + 'ms'; c.classList.toggle('in', risks[i] <= lim); });
  shown = k.length;
  $('rv').textContent = lim + '%'; $('ln').textContent = k.length; $('lb').textContent = Math.round(k.reduce((s, r) => s + r / 100, 0));
};
slider.oninput = e => { touched = touched || e.isTrusted; lab(); };
let touched = false, swept = false; lab();
if (!still) watch(document.querySelector('.lab'), async () => { if (swept) return; swept = true; for (const v of [6, 8, 10, 12, 14, 16, 18, 20, 18, 15, 12, 10]) { await wait(170); if (touched || paused) return; slider.value = v; lab(); } });

/* ---------- Prices count up as they arrive ---------- */
if (!still) document.querySelectorAll('.packs b').forEach(b => {
  const end = +b.textContent.slice(1); let done = false;
  watch(b, () => { if (done) return; done = true; const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 700); b.textContent = '$' + Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
});
}
