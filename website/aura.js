/* The colour behind the whole page. One small shader fills the window and stays put while the page moves over it.
   It drifts on its own, leans toward the pointer and stirs when you scroll. Sections marked data-sky="deep" or
   "night" get a full-colour sky with a liquid edge. Without WebGL, site.css paints flat gradients instead. */
{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.createElement('canvas'); cv.className = 'aura'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
const g = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 res,ptr;uniform float t,sy,stir,k,hero,wide;uniform vec3 sky[3]; // sky: top, bottom, kind (1 deep, 2 night)
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y*k-gl_FragCoord.y)/k,uv=px/res,p=px/min(res.y,1000.);
  vec2 d=p-ptr/min(res.y,1000.);float near=exp(-dot(d,d)*7.);
  vec2 q=p*.95+vec2(0.,sy*.42)-d*near*.55;
  vec2 w=vec2(ns(q+vec2(t*.07,3.)),ns(q+vec2(7.,-t*.06)));
  float a=ns(q*1.1+w*1.9+t*.03),b=ns(q*.9-w*1.7+vec2(9.,t*.045)),c=ns(q*1.5+w*(1.3+stir)+vec2(-t*.05,4.));

  vec3 page=vec3(.965,.957,.968),L=mix(vec3(.76,.74,1.),vec3(1.,.60,.77),smoothstep(.28,.62,a));
  L=mix(L,vec3(1.,.70,.50),smoothstep(.42,.74,b));L=mix(L,vec3(1.,.89,.66),smoothstep(.56,.86,c));
  float side=mix(smoothstep(1.02,.30,uv.y),smoothstep(.34,.86,uv.x+(b-.5)*.34),wide);   // colour stays off the headline
  float amt=mix(.17+.25*smoothstep(.35,.75,c),.95*side,hero);amt=clamp(amt+near*mix(.22,.26,hero),0.,1.);
  vec3 col=mix(page,L,amt);

  for(int i=0;i<3;i++){
    if(sky[i].z<.5)continue;float f=float(i)*17.,amp=mix(20.,40.,wide)+30.*min(stir,1.),e=1.4/k;
    float top=sky[i].x+(ns(vec2(uv.x*mix(1.3,2.6,wide)+f,t*.22))-.5)*2.*amp,bot=sky[i].y+(ns(vec2(uv.x*mix(1.3,2.3,wide)-f,t*.2+5.))-.5)*2.*amp;
    float in_=smoothstep(-e,e,px.y-top)*smoothstep(-e,e,bot-px.y);if(in_<=0.)continue;
    vec3 D=mix(vec3(.36,.10,.62),vec3(.76,.05,.40),smoothstep(.34,.70,a));D=mix(D,vec3(.86,.22,.15),.62*smoothstep(.60,.92,b));D+=vec3(.06,.04,.05)*near;
    vec3 N=vec3(.086,.071,.102);N=mix(N,vec3(.40,.10,.55),.55*smoothstep(.45,.85,a));N=mix(N,vec3(.72,.08,.36),.6*smoothstep(.55,.9,b));N+=vec3(.12,.03,.09)*near;
    col=mix(col,sky[i].z<1.5?D:N,in_);
  }
  col+=(h(gl_FragCoord.xy*.71+fract(t))-.5)*.012;                                       // hides colour banding
  gl_FragColor=vec4(col,1.);
}`;
const make = () => {
  const o = g.createProgram(); for (const [type, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(s)); return null; } g.attachShader(o, s); }
  g.linkProgram(o); return g.getProgramParameter(o, g.LINK_STATUS) ? o : null;
};
const prog = g && make();
if (!prog) cv.remove(); else {
  document.documentElement.classList.add('sky'); g.useProgram(prog);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const at = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['res', 'ptr', 't', 'sy', 'stir', 'k', 'hero', 'wide', 'sky'].map(x => [x, g.getUniformLocation(prog, x)]));
  const skies = [...document.querySelectorAll('[data-sky]')], spots = new Float32Array(9);
  let W, H, k = .6, ptr = null, aim = [0, 0], stir = 0, y0 = scrollY, last = 0, clock = 12, slow = 0, queued = false;
  const size = () => { W = innerWidth; H = cv.clientHeight; cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.viewport(0, 0, cv.width, cv.height); aim = [W * .74, H * .4]; ptr ??= [...aim]; draw(performance.now()); };
  const draw = now => {
    const raw = now - last, dt = Math.min(.05, Math.max(0, raw / 1000)); last = now; if (!still) clock += dt * (1 + stir * 2.2);
    stir += (Math.min(1.4, Math.abs(scrollY - y0) / 42) - stir) * (1 - Math.exp(-dt * 4)); y0 = scrollY; if (still) stir = 0;
    ptr = ptr.map((v, i) => v + (aim[i] - v) * (still ? 1 : 1 - Math.exp(-dt * 4.5)));
    skies.forEach((e, i) => { const r = e.getBoundingClientRect(); spots.set(r.bottom > -90 && r.top < H + 90 ? [r.top, r.bottom, e.dataset.sky === 'deep' ? 1 : 2] : [0, 0, 0], i * 3); });
    g.uniform2f(u.res, W, H); g.uniform2f(u.ptr, ...ptr); g.uniform1f(u.t, clock); g.uniform1f(u.sy, scrollY / 1000); g.uniform1f(u.stir, stir); g.uniform1f(u.k, k);
    g.uniform1f(u.hero, Math.max(0, 1 - scrollY / (H * .8))); g.uniform1f(u.wide, W >= 900 ? 1 : 0); g.uniform3fv(u.sky, spots); g.drawArrays(g.TRIANGLES, 0, 3);
    // A slow device gets fewer pixels, which a soft gradient hides well.
    slow = raw > 26 && raw < 300 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && k > .25) { slow = 0; k *= .7; size(); }
  };
  const loop = now => { draw(now); requestAnimationFrame(loop); };
  const once = () => { if (!queued) { queued = true; requestAnimationFrame(now => { queued = false; draw(now); }); } };
  addEventListener('resize', size); size();
  if (still) addEventListener('scroll', once, { passive: true });
  else { requestAnimationFrame(loop); addEventListener('pointermove', e => { aim = [e.clientX, e.clientY]; }, { passive: true }); }
}
}
