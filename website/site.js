{
const $ = id => document.getElementById(id);
document.querySelectorAll('[data-app]').forEach(a => { a.href = SITE.app + (a.getAttribute('href').split('#')[1] ? '#billing' : ''); });

const mails = [
  { tab: 'Catch-all, real', to: 'maya.torres@northfield.example', kind: 'Catch-all domain', m: 'send', mark: ['SEND', 32], sub: '4% RISK', verdict: 'Send', risk: '4% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'first.last, as used at this company'], ['Public trace', 'Listed on the company website'], ['Past delivery', 'No bounce in the last 90 days']] },
  { tab: 'Catch-all, fake', to: 'jonas47k@oakmere.example', kind: 'Catch-all domain', m: 'stop', mark: ['STOP', 32], sub: '88% RISK', verdict: 'Do not send', risk: '88% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'Does not match any used here'], ['Public trace', 'None found'], ['Past delivery', 'Bounced for another sender']] },
  { tab: 'Clear yes', to: 'priya.raman@harborline.example', kind: 'Normal domain', m: 'send', mark: ['SEND', 32], sub: '1% RISK', verdict: 'Send', risk: '1% bounce risk',
    ev: [['Random address', 'Refused, so its answers mean something'], ['Mail server', '250 2.1.5 OK'], ['Provider', 'Google Workspace'], ['Flags', 'None']] },
  { tab: 'Not provable', to: 'elena.fischer@tidewell.example', kind: 'Catch-all domain', m: 'caution', mark: ['CARE', 32], sub: 'NO CHARGE', verdict: 'Send with caution', risk: '16% bounce risk',
    ev: [['Mail server', 'Accepts every address'], ['Name pattern', 'Matches this company'], ['Public trace', 'None found'], ['Cost', 'Free, because we could not decide']] },
];
const show = i => {
  const x = mails[i], box = $('mail');
  $('to').textContent = x.to; $('kind').textContent = x.kind; $('verdict').textContent = x.verdict; $('risk').textContent = x.risk;
  $('c1').textContent = x.mark[0]; $('c1').setAttribute('font-size', x.mark[1]); $('c2').textContent = x.sub;
  $('ev').innerHTML = x.ev.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  box.className = 'mail m-' + x.m; void box.offsetWidth; box.classList.add('hit');
  $('pick').innerHTML = mails.map((y, j) => `<button data-i="${j}" aria-pressed="${i === j}">${y.tab}</button>`).join('');
};
$('pick').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { show(+b.dataset.i); $('pick').children[b.dataset.i].focus(); } };
show(0);

// Stamp perforations
let p = '';
for (let x = 2; x <= 98; x += 8) p += `<circle cx="${x}" cy="2" r="2.6"/><circle cx="${x}" cy="118" r="2.6"/>`;
for (let y = 10; y <= 112; y += 8.3) p += `<circle cx="2" cy="${y}" r="2.6"/><circle cx="98" cy="${y}" r="2.6"/>`;
$('perf').innerHTML = p;

// 40 domains, 22 of them catch-all
$('grid').innerHTML = Array.from({ length: 40 }, (_, i) => `<svg class="${i < 22 ? 'on' : ''}" viewBox="0 0 40 28"><rect width="40" height="28" rx="2" fill="currentColor"/><path d="m1 2 19 14L39 2" fill="none" stroke="var(--bg)" stroke-width="2"/></svg>`).join('');
}
