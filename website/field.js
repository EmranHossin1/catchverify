/* The moving points behind the opening story. One set of points takes four shapes as the page scrolls:
   0 the logo, 1 a field that answers yes to everyone, 2 six tested tools, 3 a sorted list. */
{
const cv = document.getElementById('field'), story = document.getElementById('story'), tags = document.getElementById('tags');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const g = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
const TOOLS = [['Tool A', 59, 76], ['Tool B', 59, 80], ['Tool C', 47, 80], ['Tool D', 46, 80], ['Tool E', 45, 80], ['Tool F', 43, 80]];
const SORT = [['Send', 714, 2], ['Send with caution', 192, 3], ['Do not send', 334, 4]];
const N = innerWidth < 900 ? 11000 : 30000;
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(91);
let W = 0, H = 0, prog, loc = {}, ring = { x: 0, y: 0, r: 1 }, labels = [];

const VS = `precision highp float;
attribute vec3 p0,p1,p2,p3;attribute vec4 c,seed;attribute vec2 kind;
uniform vec2 res;uniform float s,t,dpr,orr,rad;uniform vec3 ring;uniform vec2 tilt,cell,clearx,ptr;uniform float push;varying vec4 col;
float ease(float x){return x*x*(3.-2.*x);}
float leg(float i,float d){return ease(clamp((clamp(s-i,0.,1.)*1.45-d*.45),0.,1.));}
vec4 paint(float k){return k<.5?vec4(.086,.07,.1,1.):k<1.5?vec4(.925,.11,.47,1.):k<2.5?vec4(.043,.56,.45,1.):k<3.5?vec4(.88,.54,0.,1.):k<4.5?vec4(.81,.24,.13,1.):vec4(.835,.815,.85,1.);}
vec3 dawn(float a){a=clamp(a,0.,1.);return a<.36?mix(vec3(.30,.13,.66),vec3(.80,.05,.42),a/.36):a<.7?mix(vec3(.80,.05,.42),vec3(.93,.22,.20),(a-.36)/.34):mix(vec3(.93,.22,.20),vec3(.86,.24,.10),(a-.7)/.3);}
void main(){
  float e0=leg(0.,seed.x),e1=leg(1.,seed.x),e2=leg(2.,seed.x);
  vec3 q=p0;                                   // ring space, radius 1
  q+=(vec3(seed.y,seed.z,seed.w)-.5)*orr*(kind.x>.5?2.6:0.);        // the tick gathers out of loose points
  q+=normalize(q+.001)*sin(t*.9+seed.y*6.28)*.012;
  float a=tilt.x+sin(t*.35)*.16,b=tilt.y+cos(t*.28)*.10;
  q=vec3(q.x*cos(a)+q.z*sin(a),q.y,-q.x*sin(a)+q.z*cos(a));q=vec3(q.x,q.y*cos(b)-q.z*sin(b),q.y*sin(b)+q.z*cos(b));
  float per=1./(1.-q.z*.22);vec3 A=vec3(ring.xy+q.xy*ring.z*per,q.z);
  vec3 B=p1;float dep=p1.z;B.y+=(sin(p1.x*.0062+t*.7+dep*5.)*22.+sin(p1.x*.0021-t*.45+dep*9.)*30.)*dep;
  vec3 pos=mix(A,B,e0);pos=mix(pos,p2,e1);pos=mix(pos,p3,e2);
  float mid=sin(3.1416*e0)*(1.-e1)+sin(3.1416*e1)*(1.-e2)+sin(3.1416*e2);
  pos.xy+=vec2(sin(seed.z*40.+t),cos(seed.w*40.+t))*mid*(20.+70.*seed.y);
  vec2 away=pos.xy-ptr;float near=exp(-dot(away,away)/(2.*rad*rad*5200.));       // the crowd parts around the pointer
  pos.xy+=(normalize(away+.01)*46.+vec2(-away.y,away.x)*.42)*near*push*(1.-.95*max(e1,e2))*(.45+.9*seed.w);
  gl_Position=vec4(pos.x/res.x*2.-1.,1.-pos.y/res.y*2.,0.,1.);
  float front=clamp(q.z*.5+.6,.14,1.);
  float trav=sin(3.1416*e1)*(1.-e2)+sin(3.1416*e2); // 1 half way between two shapes
  float z0=(1.15+1.15*front)*rad,z1=.9+2.*dep,z=mix(z0,z1,e0);z=mix(z,cell.x,pow(e1,9.));z=mix(z,cell.y,pow(e2,5.));z*=1.-.72*sqrt(clamp(trav,0.,1.));gl_PointSize=max(1.,z*dpr*1.25);
  vec4 k0=kind.x>.5?paint(1.):vec4(dawn(1.02-kind.y+seed.y*.08),1.);k0.a*=kind.x>.5?.45+.55*front:front;vec4 k1=paint(0.);k1.a=(.16+.6*dep)*mix(.0,1.,smoothstep(clearx.x,clearx.y,pos.x));
  col=mix(k0,k1,e0);col=mix(col,paint(c.y),e1);col=mix(col,paint(c.z),e2);
  col.a*=1.-.6*trav; // small and thin while they travel, so a crowd reads as dust
}`;
const FS = `precision mediump float;varying vec4 col;void main(){float d=length(gl_PointCoord-.5);float a=col.a*(1.-smoothstep(.36,.5,d));gl_FragColor=vec4(col.rgb*a,a);}`;

if (g) {
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
  prog = g.createProgram(); g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog); g.useProgram(prog);
  for (const u of ['res', 's', 't', 'dpr', 'orr', 'rad', 'ring', 'tilt', 'cell', 'clearx', 'ptr', 'push']) loc[u] = g.getUniformLocation(prog, u);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
}
const buf = {}, steps = [...story.querySelectorAll('.step>div')];
const put = (name, size, data) => { buf[name] ??= g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf[name]); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); const a = g.getAttribLocation(prog, name); if (a < 0) return; g.enableVertexAttribArray(a); g.vertexAttribPointer(a, size, g.FLOAT, false, 0, 0); };
const order = Array.from({ length: N }, (_, i) => i).sort(() => rnd() - .5); // so neighbours in one shape scatter in the next
const seeds = new Float32Array(N * 4).map(() => rnd());

/* The logo as lines, in units of its outer ring. Each gives x, y, the direction across the line, and how far along we are. */
const line = pts => { const P = pts.map(([x, y]) => [(x - 32) / 25, (y - 32) / 25]), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return k => { const d = k * len[len.length - 1]; let i = 1; while (len[i] < d && i < P.length - 1) i++; const f = (d - len[i - 1]) / (len[i] - len[i - 1]), [x, y] = P[i - 1], dx = P[i][0] - x, dy = P[i][1] - y, l = Math.hypot(dx, dy); return [x + dx * f, y + dy * f, -dy / l, dx / l, k]; }; };
const hook = Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t, c = (a, b, m, z) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * m + t * t * t * z; return [c(41.5, 41.5, 57, 57), c(34.5, 44, 43.5, 32)]; });
const alongLoop = line([[41.5, 21.5], ...hook, ...Array.from({ length: 120 }, (_, i) => { const a = -(i + 1) / 120 * 5.33; return [32 + 25 * Math.cos(a), 32 + 25 * Math.sin(a)]; })]);
const alongTick = line([[20.5, 32.5], [28, 40.5], [41.5, 21.5]]);

/* A grid of round cells. Returns the centre of each and the cell size. */
const cells = (x, y, w, h, n, cols) => { const rows = Math.ceil(n / cols), d = Math.min(w / cols, h / rows); return { d, w: d * cols, h: d * rows, at: i => [x + (i % cols + .5) * d, y + ((i / cols | 0) + .5) * d] }; };
const spread = (d, k = .03) => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * d * k; return [Math.cos(a) * r, Math.sin(a) * r]; };

function layout() {
  const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d;
  const wide = W >= 900, gut = Math.max(20, (W - 1280) / 2, W * .04);
  const box = wide ? { x: W * .47, y: H * .13, w: W - gut - W * .47, h: H * .74 } : { x: 20, y: 76, w: W - 40, h: H * .42 };
  ring = wide ? { x: W * .745, y: H * .515, r: Math.min(W * .172, H * .32) } : { x: W * .5, y: 80 + H * .145, r: Math.min(W * .27, H * .115) };
  const p0 = new Float32Array(N * 3), p1 = new Float32Array(N * 3), p2 = new Float32Array(N * 3), p3 = new Float32Array(N * 3), c = new Float32Array(N * 4), kind = new Float32Array(N * 2);
  labels = [[], [], [], []];

  // 2: six tools, one cell per address
  const cols = wide ? 3 : 3, bw = box.w / cols, bh = box.h / 2, pad = wide ? 34 : 14, list2 = [];
  const cd = Math.min((bw - pad) / 10, (bh - (wide ? 70 : 50)) / 8), block = cd * 8 + (wide ? 70 : 46), y0 = box.y + Math.max(0, (box.h - block * 2) / 2);
  TOOLS.forEach(([name, un, of], k) => {
    const x = box.x + (k % cols) * bw, y = y0 + (k / cols | 0) * block, gr = cells(x, y, cd * 10, cd * 8, of, 10);
    for (let i = 0; i < of; i++) list2.push([...gr.at(i), gr.d, i < un ? 0 : 5]);
    labels[2].push([x, y + gr.h + (wide ? 10 : 5), `<b>${Math.round(un * 100 / of)}%</b><span>${name}</span>`]);
  });
  // 3: the sample list, sorted by its decision
  const list3 = [], colsS = wide ? 40 : 40; let y3 = box.y + (wide ? 34 : 26);
  const total = SORT.reduce((s, x) => s + Math.ceil(x[1] / colsS), 0), gapY = wide ? 46 : 28, dd = Math.min(box.w / colsS, (box.h - gapY * 3) / total);
  SORT.forEach(([name, n, tone]) => { const gr = cells(box.x, y3, dd * colsS, 1e9, n, colsS); for (let i = 0; i < n; i++) list3.push([...gr.at(i), gr.d, tone]); labels[3].push([box.x, y3 - (wide ? 32 : 24), `<b>${n}</b><span>${name}</span>`]); y3 += gr.h + gapY; });

  for (let i = 0; i < N; i++) {
    const j = order[i], dot = i < N * .19, at = dot ? alongTick(rnd()) : alongLoop(rnd()), b = rnd() * 6.283, thick = .15 * Math.sqrt(.45 + rnd() * .55); kind[i * 2] = dot ? 1 : 0; kind[i * 2 + 1] = at[4];
    // a tube around the line: at = x, y, and the direction across it
    p0.set([at[0] + at[2] * Math.cos(b) * thick, at[1] + at[3] * Math.cos(b) * thick, Math.sin(b) * thick + (dot ? .1 : 0)], i * 3);
    // 1: a sheet seen at a low angle
    const dep = Math.pow(rnd(), .62), hor = wide ? H * .30 : 90, low = wide ? H * .98 : H * .52, half = W * (.42 + dep * .75);
    p1.set([W * (wide ? .62 : .5) + (rnd() * 2 - 1) * half, hor + (low - hor) * dep * dep, dep], i * 3);
    const A = list2[j % list2.length], [ax, ay] = spread(A[2]); p2.set([A[0] + ax, A[1] + ay, 0], i * 3);
    const B = list3[j % list3.length], [bx, by] = spread(B[2]); p3.set([B[0] + bx, B[1] + by, 0], i * 3);
    c.set([dot ? 1 : 0, A[3], B[3], 0], i * 4);
  }
  if (g) { g.viewport(0, 0, cv.width, cv.height); put('p0', 3, p0); put('p1', 3, p1); put('p2', 3, p2); put('p3', 3, p3); put('c', 4, c); put('seed', 4, seeds); put('kind', 2, kind); g.uniform2f(loc.res, W, H); g.uniform1f(loc.dpr, d); g.uniform2f(loc.cell, cd * .66 / 1.25, dd * .7 / 1.25); g.uniform2f(loc.clearx, wide ? W * .40 : -2, wide ? W * .60 : -1); g.uniform1f(loc.rad, Math.max(.62, Math.min(1.15, ring.r / 270))); }
  tags.innerHTML = labels.map((l, i) => l.length ? `<div data-s="${i}">${l.map(([x, y, h]) => `<p style="left:${x}px;top:${y}px">${h}</p>`).join('')}</div>` : '').join('');
  frame(performance.now(), true);
}

let s = 0, sNow = 0, on = true, tilt = [0, 0], aim = [0, 0], ptr = [-999, -999], want = [-999, -999], push = 0, wantPush = 0, start = performance.now(), last = 0;
const smooth = x => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const read = () => { const f = clamp(-story.getBoundingClientRect().top / innerHeight, 0, 3), i = Math.min(2, Math.floor(f)); s = i + smooth(clamp((f - i - .18) / .56, 0, 1)); if (f >= 3) s = 3; };
/* The tick gathers into the @ on load, and shakes loose now and then after. */
const gather = sec => { if (sec < 2.2) return Math.pow(1 - sec / 2.2, 3); const k = (sec - 2.2) % 12; return k > 9 ? .22 * Math.sin((k - 9) / 3 * Math.PI) ** 2 : 0; };
function frame(now, once) {
  if (!once) { requestAnimationFrame(frame); if (!on) return; }
  const dt = Math.min(.05, (now - last) / 1000); last = now; read();
  sNow = still || once ? s : sNow + (s - sNow) * (1 - Math.exp(-dt * 9)); tilt = tilt.map((v, i) => v + (aim[i] - v) * (1 - Math.exp(-dt * 4)));
  const f = clamp(-story.getBoundingClientRect().top / innerHeight, 0, 3.4); steps.forEach((e, i) => { e.style.opacity = i === 3 && f > 3 ? 1 : clamp(1 - (Math.abs(f - i) - .22) * (W < 900 ? 5 : 3.2), 0, 1); });
  tags.childNodes.forEach(d => { d.style.opacity = clamp(1 - Math.abs(sNow - d.dataset.s) * 5, 0, 1); });
  if (!g) return;
  const sec = still ? 20 : (now - start) / 1000, loose = still ? 0 : gather(sec);
  g.uniform1f(loc.s, sNow); g.uniform1f(loc.t, still ? 2 : sec); g.uniform1f(loc.orr, loose); g.uniform3f(loc.ring, ring.x, ring.y, ring.r); g.uniform2f(loc.tilt, .3 + tilt[0], .12 + tilt[1]);
  if (!still) { const e = 1 - Math.exp(-dt * 11); ptr = ptr.map((v, i) => v + (want[i] - v) * e); push += (wantPush - push) * (1 - Math.exp(-dt * 5)); } g.uniform2f(loc.ptr, ...ptr); g.uniform1f(loc.push, push);
  g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N);
}
const size = new ResizeObserver(layout); size.observe(cv);
const eye = new IntersectionObserver(e => { on = e[0].isIntersecting; }); eye.observe(story);
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; aim = [(e.clientX / innerWidth - .5) * .7, (e.clientY / innerHeight - .5) * -.5]; want = [e.clientX, e.clientY]; if (!wantPush) { ptr = [...want]; wantPush = 1; } }, { passive: true });
if (still) addEventListener('scroll', () => frame(performance.now(), true), { passive: true }); else requestAnimationFrame(frame);
}
