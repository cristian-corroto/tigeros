/* TigerOS — interacción y animación */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const io3 = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const pad2 = n => String(n).padStart(2, '0');
const ARR = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>';
const btn = (href, label, kind) => `<a class="btn ${kind}" data-mag href="${href}"><span class="cap"><span class="lbl"><span class="l1">${label}</span><span class="l2" aria-hidden="true">${label}</span></span><span class="arr" aria-hidden="true">${ARR}</span></span></a>`;
const isDesk = () => innerWidth >= 1100;

/* Canal para pedir la clave: cambiar aquí cuando esté decidido */
const WA = '34657380779'; // número con prefijo, sin «+»
const DISCORD = 'https://discord.com/users/800359154295373834';
const CONTACTO = WA ? `https://wa.me/${WA}?text=${encodeURIComponent('Hola, quiero una clave de TigerOS.')}` : '#empezar';
$$('[data-contacto]').forEach(a => { a.href = CONTACTO; if (WA) { a.target = '_blank'; a.rel = 'noopener'; } });
$$('[data-discord]').forEach(a => { a.href = DISCORD; a.target = '_blank'; a.rel = 'noopener'; });
const spB = document.getElementById('spBtns'); if (spB) { spB.innerHTML = btn(CONTACTO, 'WhatsApp', 'solid') + btn(DISCORD, 'Discord', 'ghost'); $$('a', spB).forEach(a => { a.target = '_blank'; a.rel = 'noopener'; }); }

/* ---------- bucle único ---------- */
const subs = new Set();
const loop = t => { subs.forEach(f => f(t)); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

/* ---------- desplazamiento suave (Lenis, lerp .1) ---------- */
let lenis = null;
const startLenis = () => {
  if (lenis || RM || !FINE || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true });
  subs.add(t => lenis.raf(t));
  document.documentElement.classList.add('lenis');
};
const scrollToY = (y, dur) => lenis ? lenis.scrollTo(y, dur ? { duration: dur } : {}) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const el = id ? document.getElementById(id) : null;
  if (!id || !el) { if (a.getAttribute('href') === '#') e.preventDefault(); return; }
  e.preventDefault();
  closeSheet();
  if (id === 'top') return scrollToY(0);
  const y = el.getBoundingClientRect().top + scrollY - 72;
  scrollToY(y);
});

/* ---------- titulares palabra a palabra ---------- */
$$('.hd[data-hd]').forEach(el => {
  const src = el.dataset.hd;
  el.setAttribute('aria-label', src.replace(/[|*]/g, ' ').replace(/\s+/g, ' ').trim());
  let k = 0;
  el.innerHTML = src.split('|').map(line => '<span class="hd-l" aria-hidden="true">' +
    line.split(/(\*[^*]+\*)/).filter(Boolean).map(seg => {
      const acc = seg.startsWith('*');
      return seg.replace(/\*/g, '').split(' ').filter(Boolean)
        .map(w => `<span class="hd-w"><span class="hd-i" style="transition-delay:${80 + k++ * 55}ms">${acc ? `<em>${w}</em>` : w}</span></span>`).join(' ');
    }).join(' ') + '</span>').join('');
});

/* ---------- aparición de secciones ---------- */
let gate = !document.documentElement.classList.contains('ld-go');
const pendingReveal = [];
const reveal = el => { if (gate) el.classList.add('is-on'); else pendingReveal.push(el); };
const revIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { revIO.unobserve(e.target); reveal(e.target); }
}), { threshold: 0, rootMargin: '0px 0px -18% 0px' });
$$('.rv').forEach(s => revIO.observe(s));
const openGate = () => { gate = true; pendingReveal.splice(0).forEach(el => el.classList.add('is-on')); heroIn(); };

/* ---------- progreso de scroll por sección (--sp / --pp) ---------- */
const spItems = $$('[data-sp]').map(el => ({ el, sp: -1, pp: -1, vis: true, cb: null }));
const spIO = new IntersectionObserver(es => es.forEach(e => { const it = spItems.find(i => i.el === e.target); if (it) it.vis = e.isIntersecting; }), { rootMargin: '25% 0px 25% 0px' });
spItems.forEach(i => spIO.observe(i.el));
const onProgress = (el, cb) => { const it = spItems.find(i => i.el === el); if (it) it.cb = cb; };
subs.add(() => {
  const vh = innerHeight || 1;
  for (const it of spItems) {
    if (!it.vis) continue;
    const r = it.el.getBoundingClientRect();
    const sp = clamp((vh - r.top) / (vh + r.height));
    const pp = r.height > vh * 1.05 ? clamp(-r.top / (r.height - vh)) : sp;
    if (it.sp < 0 || RM) { it.sp = sp; it.pp = pp; }
    else { it.sp += (sp - it.sp) * .2; it.pp += (pp - it.pp) * .2; if (Math.abs(sp - it.sp) < 5e-4) it.sp = sp; if (Math.abs(pp - it.pp) < 5e-4) it.pp = pp; }
    it.el.style.setProperty('--sp', it.sp.toFixed(4));
    it.el.style.setProperty('--pp', it.pp.toFixed(4));
    if (it.cb) it.cb(it.sp, it.pp);
  }
});

/* ---------- botones magnéticos ---------- */
if (FINE && !RM) {
  document.addEventListener('pointermove', e => {
    for (const b of $$('[data-mag]')) {
      const r = b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy);
      const f = d < 150 ? (1 - d / 150) * 9 : 0;
      b.style.setProperty('--mx', `${dx / (d || 1) * f}px`); b.style.setProperty('--my', `${dy / (d || 1) * f}px`);
    }
  }, { passive: true });
}

/* ---------- cabecera ---------- */
const hdr = $('#hdr');
let darkRanges = [], lastY = scrollY, sheetOpen = false;
const measureDark = () => {
  darkRanges = $$('body > main > section.dark, body > footer.dark').map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
};
const hdrUpdate = () => {
  const y = scrollY, p = y + 36;
  hdr.classList.toggle('on-dark', darkRanges.some(([a, b]) => p >= a && p < b));
  hdr.classList.toggle('solid', y > 40);
  if (!sheetOpen) {
    if (y > lastY + 6 && y > 320) hdr.classList.add('hide');
    else if (y < lastY - 6 || y < 320) hdr.classList.remove('hide');
  }
  lastY = y;
};
measureDark(); hdrUpdate();
addEventListener('scroll', () => requestAnimationFrame(hdrUpdate), { passive: true });
setInterval(() => { measureDark(); hdrUpdate(); }, 500);

/* menú móvil con barrido en cuadros */
const sheet = $('#sheet');
$('#sheetWipe').innerHTML = Array.from({ length: 112 }, (_, i) => `<i style="--d:${((i % 8) + Math.floor(i / 8)) * 16}ms"></i>`).join('');
const openSheet = () => { sheetOpen = true; sheet.classList.add('open'); $('#burger').setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; lenis && lenis.stop(); setTimeout(() => $('#sheetX').focus(), 80); };
function closeSheet() { if (!sheetOpen) return; sheetOpen = false; sheet.classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; lenis && lenis.start(); $('#burger').focus(); }
$('#burger').addEventListener('click', openSheet);
$('#sheetX').addEventListener('click', closeSheet);
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ---------- reloj ---------- */
const tick = () => { const t = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false }); $('#clock').textContent = t; $('#clock2').textContent = t; };
tick(); setInterval(tick, 15000);
$('#yr').textContent = new Date().getFullYear();

/* ---------- precarga ---------- */
const html = document.documentElement;
(() => {
  const ld = $('#ld');
  if (!html.classList.contains('ld-go')) { startLenisSoon(); return; }
  const hash = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const order = Array.from({ length: 64 }, (_, i) => i).sort((a, b) => hash(a) - hash(b));
  const rank = []; order.forEach((v, i) => { rank[v] = i; });
  $('#ldBlocks').innerHTML = Array.from({ length: 24 }, (_, t) => {
    const n = t % 6, r = Math.floor(t / 6), j = ((Math.sin(t * 7.13) * 9973) % 1 + 1) % 1;
    return `<i style="--d:${Math.round((5 - n) * 45 + (3 - r) * 60 + j * 90)}ms;--r:${((j - .5) * 16).toFixed(1)}deg"></i>`;
  }).join('');
  $('#ldGrid').innerHTML = Array.from({ length: 64 }, (_, t) => {
    const x = t % 8, y = Math.floor(t / 8), q = (y < 4 ? 0 : 2) + (x < 4 ? 0 : 1), o = rank[t] % 9 === 4;
    return `<i class="q${q}${o ? ' o' : ''}" style="--x:${x};--y:${y};--fd:${Math.round(rank[t] / 64 * 1100)}ms;--tx:${q % 2};--ty:${+(q > 1)}"></i>`;
  }).join('');
  const pct = $('#ldPct'), lis = $$('#ldLog li'), name = 'TIGEROS', nm = $('#ldName'), glyph = '{}[]<>/=*#01';
  const D = 2500, F = D * .52, P = D * .22;
  ld.classList.add('fill');
  const t0 = performance.now();
  const step = now => {
    const p = clamp((now - t0) / F), v = Math.round(io3(p) * 100);
    pct.textContent = String(v).padStart(3, '0');
    const on = Math.min(lis.length, Math.floor(v / 100 * lis.length + 1e-4));
    lis.forEach((li, i) => { li.className = i < on ? 'done' : i === on ? 'on' : ''; });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => {
    ld.classList.remove('fill'); ld.classList.add('mark');
    let k = 0; const iv = setInterval(() => {
      k++; const n = k / 14;
      if (n >= 1) { nm.textContent = name; clearInterval(iv); return; }
      const c = Math.floor(n * name.length);
      nm.textContent = name.slice(0, c) + name.slice(c).replace(/\S/g, () => glyph[Math.random() * 12 | 0]);
    }, 36);
  }, F);
  setTimeout(() => {
    ld.classList.add('exit'); html.classList.remove('ld-go');
    try { sessionStorage.setItem('tg-loaded', '1'); } catch (e) { }
    openGate(); startLenisSoon();
  }, F + P + 260);
  setTimeout(() => { ld.remove(); }, F + P + 260 + 1200);
})();
function startLenisSoon() { if (window.Lenis) startLenis(); else addEventListener('load', startLenis, { once: true }); }
if (gate) setTimeout(openGate, 60);

/* ---------- escena de cubos (WebGL, raymarching) ---------- */
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 uRes;uniform vec3 uP[8];uniform mat3 uR[8];uniform float uS[8];uniform vec3 uAcc;uniform float uFlash;uniform float uBound;uniform float uShip;
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 map(vec3 p){float d=1e5;float id=-1.;for(int i=0;i<8;i++){if(uS[i]<.01)continue;vec3 q=uR[i]*(p-uP[i]);float s=uS[i];float k=box(q/s,vec3(.5),.1)*s;if(k<d){d=k;id=float(i);}}return vec2(d,id);}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 env(vec3 r){vec3 c=mix(vec3(.006,.006,.008),vec3(.03,.028,.027),smoothstep(-.4,.9,r.y));
c+=vec3(2.2)*smoothstep(.88,.985,dot(r,normalize(vec3(-.55,.75,.4))));
c+=vec3(1.,.96,.92)*1.1*exp(-pow((r.x-.78)*16.,2.))*smoothstep(-.1,.6,r.y);
c+=vec3(.5)*exp(-pow((r.y-.32)*22.,2.))*smoothstep(-.6,.2,-r.x);
c+=uAcc*1.6*smoothstep(.6,.98,dot(r,normalize(vec3(.55,-.55,-.35))));
c+=uAcc*.18*smoothstep(.5,1.,-r.y);return c;}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;vec3 ro=vec3(0.,0.,6.4);vec3 rd=normalize(vec3(uv,-2.35));
float b=dot(ro,rd);float c=dot(ro,ro)-uBound*uBound;float h=b*b-c;if(h<0.){gl_FragColor=vec4(0.);return;}
float t=max(0.,-b-sqrt(h));float tm=-b+sqrt(h);vec2 m=vec2(1.,-1.);bool hit=false;
for(int i=0;i<72;i++){m=map(ro+rd*t);if(m.x<.0012){hit=true;break;}t+=m.x;if(t>tm)break;}
if(!hit){gl_FragColor=vec4(0.);return;}
vec3 p=ro+rd*t;vec3 n=nor(p);vec3 v=-rd;float nv=max(dot(n,v),0.);float f=.04+.96*pow(1.-nv,5.);vec3 r=reflect(rd,n);
vec3 L=normalize(vec3(-.45,.7,.6));float dif=max(dot(n,L),0.);float ao=.55+.45*clamp(map(p+n*.16).x/.16,0.,1.);
bool sh=abs(m.y-uShip)<.5;vec3 base=sh?uAcc*.62:vec3(.006);
vec3 col=base*(.25+.9*dif)+env(r)*mix(sh?.12:.045,1.,f)+vec3(1.)*pow(max(dot(r,L),0.),60.)*(sh?.6:.9);
if(sh)col+=uAcc*(.18+uFlash*1.1)*(.55+.45*dif);
col+=uAcc*.22*pow(1.-nv,4.)*smoothstep(-.3,.7,n.x-n.y*.4);
col*=ao;col=1.-exp(-col*1.25);col=pow(col,vec3(.4545));gl_FragColor=vec4(col,1.);}`;
const mul = (a, b) => { const o = Array(9).fill(0); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const axisRot = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [k * x * x + c, k * x * y - s * z, k * x * z + s * y, k * x * y + s * z, k * y * y + c, k * y * z - s * x, k * x * z - s * y, k * y * z + s * x, k * z * z + c]; };
const backOut = t => { t = clamp(t); return 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2; };

function cubes(host, opts = {}) {
  const cv = host.querySelector('canvas');
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true, powerPreference: 'high-performance' }) || cv.getContext('experimental-webgl');
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn(gl.getShaderInfoLog(s)), null); };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uRes = U('uRes'), uFlash = U('uFlash'), uBound = U('uBound'), uShip = U('uShip'), uP = U('uP'), uR = U('uR'), uS = U('uS');
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--brass').trim().replace('#', '');
  const lin = [0, 2, 4].map(i => (parseInt(acc.slice(i, i + 2), 16) / 255) ** 2.2);
  gl.uniform3f(U('uAcc'), lin[0], lin[1], lin[2]);
  const B = .56, base = [0, 1, 2, 3, 4, 5, 6, 7].map(e => [(e & 1 ? 1 : -1) * B, (e & 2 ? 1 : -1) * B, (e & 4 ? 1 : -1) * B]);
  const ax = base.map((_, t) => { const v = [Math.sin(t * 2.1 + 1), Math.cos(t * 1.7), Math.sin(t * 3.3 + 2)], l = Math.hypot(...v); return v.map(x => x / l); });
  const flyAx = [.3, .8, .5].map(x => x / Math.hypot(.3, .8, .5));
  let W = 0, H = 0, scale = Math.min(1, (innerWidth < 810 ? 1.3 : 1.05) / Math.max(1, (devicePixelRatio || 1) * .75)), slow = 0;
  const size = () => { const r = host.getBoundingClientRect(); W = Math.max(1, Math.round(r.width * scale)); H = Math.max(1, Math.round(r.height * scale)); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); gl.uniform2f(uRes, W, H); };
  size(); new ResizeObserver(size).observe(host);
  let vis = true; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(host);
  // interacción
  let yaw = .7, pitch = -.42, vel = 0, drag = false, lx = 0, ly = 0, near = 0, nearS = 0, pulse = 0, px = 0, py = 0, sy = 0, spread = .9;
  host.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; ly = e.clientY; vel = 0; try { host.setPointerCapture(e.pointerId); } catch (_) { } });
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
    near = e.pointerType === 'mouse' ? clamp(1 - Math.hypot(px, py) / .42) : 0;
    if (drag) { const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; yaw += dx * .009; pitch = clamp(pitch + dy * .006, -1.2, .6); vel = dx * .009; }
  });
  const up = () => { drag = false; }; host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('pointerleave', () => { near = 0; px = 0; py = 0; });
  host.addEventListener('click', () => { pulse = 1; });
  if (opts.scroll) addEventListener('scroll', () => { sy = clamp(scrollY / (innerHeight || 900)); }, { passive: true });
  const P = new Float32Array(24), R = new Float32Array(72), S = new Float32Array(8), CYC = 7.5;
  let ship = 7, prevL = 99, phase = -1, t0 = performance.now(), last = t0, firstFrame = true, cycle = 0;
  const api = { on: false };
  const frame = now => {
    if (!vis || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (dt > .034) slow++; else slow = Math.max(0, slow - .2);
    if (slow > 40 && scale > .5) { scale = Math.max(.5, scale * .8); size(); slow = 0; }
    const a = (now - t0) / 1000, on = api.on;
    nearS += (near - nearS) * .08; pulse *= .94;
    const idle = RM ? 0 : .07 + .04 * Math.sin(a * 1.3);
    const target = on ? Math.max(0, idle + nearS * .55 + pulse * 1.1 - sy * .3) : .9;
    spread += (target - spread) * (on ? .07 : .2);
    if (!drag) { vel *= .95; yaw += (RM ? 0 : .0032 + sy * .02) + vel * .5; }
    const cam = mul(rx(pitch + py * .35), mul(ry(yaw + px * .5), rz(.08)));
    const l = RM ? 3 : (((a - 1.2) % CYC) + CYC) % CYC;
    let u = 0, fl = 0, ph = 0;
    if (l < 1.2) { u = 1 - backOut(l / 1.2); ph = 0; }
    else if (l < 5.6) { u = 0; fl = Math.max(0, 1 - (l - 1.2) / .9); ph = l < 2.2 ? 1 : 2; }
    else if (l < 6.6) { const k = clamp((l - 5.6) / 1); u = k * k * k; ph = 2; }
    else { u = 1; ph = 0; }
    if (l < prevL) { let best = -9; for (let i = 0; i < 8; i++) { const w = mv(cam, base[i]); const s = w[2] + w[1] * .3; if (s > best) { best = s; ship = i; } } cycle++; }
    prevL = l;
    if (!on) { u = 1; ph = 0; }
    if (ph !== phase) { phase = ph; opts.onPhase && opts.onPhase(ph, cycle); }
    for (let i = 0; i < 8; i++) {
      const b = base[i], G = spread;
      let n = [b[0] * (1 + G * .95) + ax[i][0] * G * .35, b[1] * (1 + G * .95) + ax[i][1] * G * .35, b[2] * (1 + G * .95) + ax[i][2] * G * .35];
      let r = axisRot(ax[i], G * (.9 + i * .07)), s = 1;
      if (i === ship) { n = [n[0] + u * 5.6 * Math.sign(b[0]), n[1] + u * 4 * Math.sign(b[1]), n[2] + u * 3]; r = mul(r, axisRot(flyAx, u * 3.2)); s = u > .97 ? 0 : 1 - u * .2; }
      const w = mv(cam, n), o = mul(cam, r);
      P[i * 3] = w[0]; P[i * 3 + 1] = w[1]; P[i * 3 + 2] = w[2];
      for (let k = 0; k < 9; k++) R[i * 9 + k] = o[k];
      S[i] = s;
    }
    gl.uniform3fv(uP, P); gl.uniformMatrix3fv(uR, false, R); gl.uniform1fv(uS, S);
    gl.uniform1f(uFlash, fl); gl.uniform1f(uBound, 1.35 * (1 + spread * 1.1) + .6); gl.uniform1f(uShip, ship);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (firstFrame) { firstFrame = false; host.classList.add('gl'); }
    host.style.setProperty('--fl', fl.toFixed(3));
  };
  subs.add(frame);
  return api;
}

/* ---------- héroe ---------- */
const hero = $('#hero');
const tagTxt = $('#tagTxt'), tagDot = $('#tagDot');
const tagLines = n => [`Ajuste ${String(43 + n).padStart(3, '0')} · entrando`, 'Comprobando el cambio', 'Aplicado · se puede deshacer'];
const heroCubes = cubes($('#heroObj'), {
  scroll: true,
  onPhase: (ph, n) => { tagTxt.textContent = tagLines(n)[ph]; tagTxt.classList.remove('swap'); void tagTxt.offsetWidth; tagTxt.classList.add('swap'); tagDot.classList.toggle('ok', ph === 2); }
});
function heroIn() { setTimeout(() => { hero.classList.add('go'); if (heroCubes) heroCubes.on = true; }, 120); }
subs.add(() => { if (scrollY < innerHeight * 1.2) hero.style.setProperty('--sy', clamp(scrollY / (innerHeight || 900)).toFixed(4)); });
// cursor propio
if (FINE && !RM) {
  const cur = $('#cur'); hero.classList.add('has-cur');
  let tx = -99, ty = -99, cx = -99, cy = -99, inside = false, mode = '';
  hero.addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY; inside = true;
    const m = e.target.closest('.btn, a, button') ? 'btn' : e.target.closest('.obj') ? 'lbl' : '';
    if (m !== mode) { mode = m; cur.dataset.m = m; }
  });
  hero.addEventListener('pointerleave', () => { inside = false; mode = 'out'; cur.dataset.m = 'out'; });
  subs.add(() => { if (!inside && (cx < -50 || scrollY > innerHeight * 1.5)) return; cx += (tx - cx) * .3; cy += (ty - cy) * .3; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; });
}

/* ---------- qué hace (pila isométrica fijada) ---------- */
const SV = [
  { n: 'Optimizar', s: 'Ajustes permanentes de Windows en tres niveles. Cada uno se comprueba al aplicarlo y se puede deshacer.', v: '169', u: 'ajustes en el catálogo', t: ['Servicios', 'Procesos', 'Energía', 'Red'], c: 'sistema' },
  { n: 'Juegos', s: 'Lo que TigerOS sabe de cada juego que tienes y cómo dejarlo a punto. Mientras juegas pausa lo que sobra y lo devuelve al cerrar.', v: '2', u: 'juegos con receta propia', t: ['VALORANT', 'Fortnite', 'Anticheat intacto'], c: 'juego' },
  { n: 'Competitivo', s: 'Qué ajustar para cada juego en tu PC, con su fuente, y qué no merece la pena tocar.', v: '5', u: 'guías con fuente y fecha', t: ['Drivers', 'Herramientas', 'Por juego'], c: 'conocimiento' },
  { n: 'Latencia', s: 'Lo que hay entre tu mano y la pantalla, en cualquier juego: qué tienes, qué falta y qué puede hacer TigerOS.', v: '3', u: 'ajustes de entrada', t: ['Ratón', 'Teclado', 'Programas'], c: 'entrada' },
  { n: 'Medir', s: 'Banco de pruebas: mide tu PC con un juego real antes y después, en la misma escena. Solo afirma una mejora si los datos la demuestran.', v: '2', u: 'pasadas: antes y después', t: ['PresentMon', '1 % low', 'Misma escena'], c: 'medición' },
  { n: 'Historial', s: 'Cada cambio queda apuntado por fecha, con su estado anterior. Deshacerlo no necesita clave.', v: '0', u: 'cambios sin apuntar', t: ['Copia previa', 'Comprobación', 'Restaurar'], c: 'registro' }
];
(() => {
  const sec = $('#que-hace'), iso = $('#svIso'), panel = $('#svPanel'), idx = $('#svIndex'), cap = $('#svCap'), N = SV.length;
  iso.innerHTML = SV.map((s, i) => `<div class="slab" style="--i:${i};--z:${N - 1 - i}"><div class="slab-top"><span class="slab-n">${pad2(i + 1)}</span><span class="slab-t">${s.n}</span><span class="slab-grid"></span></div><div class="slab-f"></div><div class="slab-r"></div></div>`).join('');
  idx.innerHTML = SV.map((s, i) => `<li><button type="button" data-i="${i}"><span>${pad2(i + 1)}</span>${s.n}</button></li>`).join('');
  let cur = -1;
  const show = i => {
    if (i === cur) return; cur = i; const s = SV[i];
    panel.innerHTML = `<p class="sv-count"><b>${pad2(i + 1)}</b> / ${pad2(N)}</p><h3 class="sv-name">${s.n}</h3><p class="sv-short">${s.s}</p><div class="sv-out"><b>${s.v}</b><span>${s.u}</span></div><ul class="sv-tools">${s.t.map(x => `<li>${x}</li>`).join('')}</ul>${btn('#pantallas', 'Ver la pantalla', 'solid')}`;
    panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = '';
    $$('.slab', iso).forEach((el, k) => { el.classList.toggle('act', k === i); el.classList.toggle('past', k < i); });
    $$('button', idx).forEach((b, k) => { b.classList.toggle('act', k === i); b.toggleAttribute('aria-current', k === i); });
    cap.innerHTML = `<i></i>${pad2(i + 1)} · capa de ${s.c}`;
  };
  show(0);
  const setH = () => { sec.style.height = isDesk() ? `${N * 58 + 40}vh` : ''; };
  setH(); addEventListener('resize', setH);
  onProgress(sec, (sp, pp) => { if (isDesk()) show(Math.min(N - 1, Math.max(0, Math.floor(pp * N * .9999)))); });
  idx.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; show(i);
    const r = sec.getBoundingClientRect(); scrollToY(r.top + scrollY + (sec.offsetHeight - innerHeight) * ((i + .5) / N), 1.1);
  });
  // acordeón (tableta y móvil)
  const acc = $('#svAcc');
  acc.innerHTML = SV.map((s, i) => `<li class="fu${i === 0 ? ' open' : ''}" style="--d:${200 + i * 80}ms"><button type="button" class="sv-row" aria-expanded="${i === 0}"><span class="mini" aria-hidden="true"><i></i><i></i><i></i></span><span class="sv-rn">${pad2(i + 1)}</span><span class="sv-rt">${s.n}</span><span class="pm" aria-hidden="true"></span></button><div class="sv-body"><div><p class="sv-short">${s.s}</p><div class="sv-out"><b>${s.v}</b><span>${s.u}</span></div><ul class="sv-tools">${s.t.map(x => `<li>${x}</li>`).join('')}</ul></div></div></li>`).join('');
  acc.addEventListener('click', e => {
    const b = e.target.closest('.sv-row'); if (!b) return; const li = b.parentElement, open = !li.classList.contains('open');
    $$(':scope > li', acc).forEach(x => { x.classList.remove('open'); $('.sv-row', x).setAttribute('aria-expanded', 'false'); });
    if (open) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
})();

/* ---------- pantallas (rejilla → pantalla completa) ---------- */
const WK = [
  { m: 'Inicio · Tu PC · en directo', t: 'El estado de tu PC, leído en directo', v: '8', u: 'páginas, una por tarea', img: 'img/sc-inicio.webp', tile: 'img/t-inicio.webp', l: 'Inicio' },
  { m: 'Primer uso · revisión', t: 'La primera revisión no cambia nada', v: '0', u: 'cambios sin tu permiso', img: 'img/sc-primer-uso.webp', tile: 'img/t-primer-uso.webp', l: 'Primer uso' },
  { m: 'Optimizar · niveles', t: 'Tres niveles, y el riesgo a la vista', v: '169', u: 'ajustes con su evidencia', img: 'img/sc-optimizar.webp', tile: 'img/t-optimizar.webp', l: 'Optimizar' },
  { m: 'Juegos · recetas', t: 'Cada juego, con su receta', v: '2', u: 'recetas propias', img: 'img/sc-juegos.webp', tile: 'img/t-juegos.webp', l: 'Juegos' },
  { m: 'Optimizar · discos', t: 'Limpieza que se mide al terminar', v: '7', u: 'categorías de limpieza', img: 'img/sc-discos.webp', tile: 'img/t-discos.webp', l: 'Discos' }
];
(() => {
  const sec = $('#pantallas'), grid = $('#wkGrid'), full = $('#wkFull'), caseEl = $('#wkCase'), blocks = $('#wkBlocks'), E = WK.length;
  const tiles = Array.from({ length: 9 }, (_, t) => t === 4 ? WK[0] : WK[(t + 1) % E]);
  grid.innerHTML = tiles.map((w, t) => `<div class="wk-tile${t === 4 ? ' c' : ''}" style="--td:${(Math.abs(t % 3 - 1) + Math.abs(Math.floor(t / 3) - 1)) * 90}ms"><img src="${w.tile}" alt="" loading="lazy" draggable="false">${t !== 4 ? `<span class="wk-tl">${w.l}</span>` : ''}</div>`).join('');
  full.insertAdjacentHTML('afterbegin', WK.map((w, i) => `<img class="${i === 0 ? 'on' : ''}" src="${w.img}" alt="Pantalla ${w.l} de TigerOS" loading="lazy">`).join(''));
  const imgs = $$(':scope > img', full);
  let shown = -1, target = 0, busy = false;
  const render = i => {
    shown = i; const w = WK[i];
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    caseEl.innerHTML = `<div class="wk-count"><b>${pad2(i + 1)}</b> / ${pad2(E)}<span class="wk-ticks">${WK.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="wk-copy"><p class="wk-meta">${w.m}</p><h3 class="wk-title">${w.t}</h3><div class="btns">${btn(CONTACTO, 'Pide tu clave', 'solid')}${btn('#que-hace', 'Todas las páginas', 'ghost')}</div></div>
      <div class="wk-res"><b>${w.v}</b><span>${w.u}</span></div>`;
  };
  render(0);
  const burst = () => { blocks.innerHTML = RM ? '' : Array.from({ length: 112 }, (_, e) => `<i style="animation-delay:${((e % 14) + Math.floor(e / 14)) * 5}ms"></i>`).join(''); };
  const go = i => {
    target = i; if (busy) return; busy = true; burst();
    setTimeout(() => render(target), 140);
    setTimeout(() => { busy = false; if (target !== shown) go(target); }, 380);
  };
  const setH = () => { sec.style.height = isDesk() ? '' : 'auto'; };
  setH(); addEventListener('resize', setH);
  onProgress(sec, (sp, pp) => {
    if (!isDesk()) return;
    const z = io3(pp / .3), w = grid.offsetWidth / 3, h = grid.offsetHeight / 3;
    const c = Math.min(4, Math.max(innerWidth / Math.max(1, w - 4), innerHeight / Math.max(1, h - 4)));
    sec.style.setProperty('--z', z.toFixed(4)); sec.style.setProperty('--zs', (1 + (c - 1) * z).toFixed(4));
    sec.classList.toggle('full', pp > .31);
    const d = Math.min(E - 1, Math.max(0, Math.floor(clamp((pp - .34) / .62) * E)));
    if (d !== target) RM ? render(target = d) : go(d);
  });
  // tarjetas (tableta y móvil)
  $('#wkCards').innerHTML = WK.map((w, i) => `<a class="wk-card fu" style="--d:${200 + i * 80}ms" href="#empezar"><span class="wk-cimg"><img src="${w.img}" alt="Pantalla ${w.l} de TigerOS" loading="lazy"><em>${pad2(i + 1)}</em></span><span class="wk-cmeta">${w.m}</span><span class="wk-ct">${w.t}</span><span class="wk-cres"><b>${w.v}</b><span>${w.u}</span></span></a>`).join('');
})();

/* ---------- cómo funciona (tablero con ticket viajero) ---------- */
const PS = [
  { k: 'RV', n: 'Revisar', w: 'Paso 1', d: 'TigerOS lee tu equipo sin cambiar nada: estado, avisos y juegos instalados.', c: ['Estado térmico y carga', 'Juegos encontrados', 'Avisos del PC'] },
  { k: 'EL', n: 'Elegir', w: 'Paso 2', d: 'Básico, Avanzado o Extremo. Ves qué gana y qué pierde cada ajuste antes de marcarlo.', c: ['Básico · 43 ajustes', 'Avanzado · +75', 'Extremo · escribe EXTREMO'] },
  { k: 'AP', n: 'Aplicar', w: 'Paso 3', d: 'Antes del primer cambio se crea una copia de seguridad. Cada ajuste se comprueba tras escribirlo.', c: ['Copia de seguridad', 'Escribir y comprobar', 'Reiniciar si hace falta'] },
  { k: 'ME', n: 'Medir', w: 'Paso 4', d: 'Mide con un juego real antes y después y comprueba la mejora. Todo se puede deshacer desde el Historial.', c: ['Pasada de antes', 'Pasada de después', 'Comparar resultados'] }
];
(() => {
  const sec = $('#proceso'), board = $('#psBoard'), N = PS.length, dots = ['d1', 'd2', ''];
  board.innerHTML = PS.map((p, i) => `<div class="ps-col"><div class="ps-ch"><span><b>${pad2(i + 1)}</b>${p.n}</span><em>${p.w}</em></div><div class="ps-slot"></div><p class="ps-desc">${p.d}</p>${p.c.map((c, j) => `<div class="ps-card"><span>${p.k}-${i + 1}${j + 1}</span><b>${c}</b><i class="ps-dot ${dots[(i + j) % 3]}"></i></div>`).join('')}</div>`).join('') +
    `<div class="ps-trav" aria-hidden="true"><div class="tk"><span class="tk-top"><i></i><span id="tkId">TG-107</span><em id="tkCol">REVISAR</em></span><b>Tu Windows</b><span class="tk-bot">Básico · v1<span class="tk-av"></span></span></div></div>`;
  const cols = $$('.ps-col', board), num = $('#psNum'), rail = $$('#psRail i'), tkId = $('#tkId'), tkCol = $('#tkCol');
  let cur = -1;
  const setCol = c => {
    if (c === cur) return; cur = c;
    cols.forEach((el, k) => { el.classList.toggle('now', k === c); el.classList.toggle('done', k < c); });
    num.textContent = pad2(c + 1); rail.forEach((r, k) => r.classList.toggle('on', k <= c));
    tkId.textContent = `TG-${String(100 + (c + 1) * 7).padStart(3, '0')}`; tkCol.textContent = PS[c].n.toUpperCase();
  };
  setCol(0);
  const setH = () => { sec.style.height = isDesk() ? '' : 'auto'; };
  setH(); addEventListener('resize', setH);
  onProgress(sec, (sp, pp) => {
    if (!isDesk()) return;
    const r = clamp((pp - .06) / .86) * (N - 1), i = Math.min(N - 2, Math.floor(r)), a = r - i;
    const k = clamp((a - .3) / .4), s = Math.min(N - 1, i + io3(k)), tilt = Math.sin(Math.PI * k) * (a < 1 ? 5 : 0);
    sec.style.setProperty('--t', s.toFixed(4)); sec.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
    setCol(Math.round(s));
  });
  $('#psSteps').innerHTML = PS.map((p, i) => `<li class="ps-step fu" style="--d:${200 + i * 90}ms"><span class="ps-sico" aria-hidden="true"><i></i></span><div><p class="ps-sh"><b>${pad2(i + 1)}</b> · ${p.w}</p><h3>${p.n}</h3><p class="ps-sd">${p.d}</p><ul class="ps-sl">${p.c.map(c => `<li>${c}</li>`).join('')}</ul></div></li>`).join('');
})();

/* ---------- catálogo en casillas + cifras que ruedan ---------- */
const CAT = (window.CATALOGO || []).slice();
const LVL = ['Básico', 'Avanzado', 'Extremo'];
(() => {
  $$('[data-roll]').forEach(el => {
    const v = el.dataset.roll, d = +el.dataset.d || 0;
    el.innerHTML = `<span class="sr">${v}</span><span class="roll" aria-hidden="true">${[...v].map((ch, i) => /\d/.test(ch)
      ? `<span class="dg"><span class="dg-sz">0</span><span class="strip" data-to="${10 + +ch}" style="transition-delay:${d + i * 90}ms">${'0123456789'.repeat(2).split('').map(x => `<span>${x}</span>`).join('')}</span></span>` : `<span>${ch}</span>`).join('')}</span>`;
  });
  const sec = $('#imStats').closest('section');
  const roll = () => $$('.strip', sec).forEach(s => { s.style.translate = `0 -${s.dataset.to}em`; });
  new MutationObserver(() => { if (sec.classList.contains('is-on')) roll(); }).observe(sec, { attributes: true, attributeFilter: ['class'] });
  const grid = $('#imGrid'), sorted = CAT.map((c, i) => ({ ...c, i })).sort((a, b) => a.l - b.l);
  let cols = 0;
  const build = () => {
    const c = innerWidth < 810 ? 13 : 25; if (c === cols) return; cols = c;
    const rows = c === 13 ? 13 : 7, total = c * rows;
    grid.innerHTML = Array.from({ length: total }, (_, k) => {
      const it = sorted[k], col = Math.floor(k / rows);
      return it ? `<i class="l${it.l}" data-i="${k}" style="--c:${(col / c).toFixed(3)}"></i>` : `<i style="--c:1"></i>`;
    }).join('');
  };
  build(); addEventListener('resize', build);
  onProgress(sec, sp => { grid.style.setProperty('--f', RM ? 1 : clamp((sp - .22) / .36).toFixed(4)); });
  let tip = null;
  grid.addEventListener('pointermove', e => {
    const c = e.target.closest('[data-i]'); if (!c) { tip && tip.remove(); tip = null; return; }
    const it = sorted[+c.dataset.i]; if (!it) return;
    if (!tip) { tip = document.createElement('span'); tip.className = 'tip'; grid.appendChild(tip); }
    tip.innerHTML = `<small>${LVL[it.l]} · ${it.c} · ${it.e.replace('-', ' ')}</small>${it.t}`;
    const r = c.getBoundingClientRect(), g = grid.getBoundingClientRect();
    let x = r.left - g.left + r.width / 2; const half = Math.min(tip.offsetWidth, 320) / 2;
    x = clamp(x, half, g.width - half);
    tip.style.left = x + 'px'; tip.style.top = (r.top - g.top) + 'px';
  });
  grid.addEventListener('pointerleave', () => { tip && tip.remove(); tip = null; });
})();

/* ---------- categorías con filtro ---------- */
(() => {
  const AB = { Servicios: 'Sv', Procesos: 'Pr', NVIDIA: 'Nv', Juegos: 'Jg', Seguridad: 'Sg', 'Energía': 'En', AMD: 'Am', Privacidad: 'Pv', CPU: 'Cp', Red: 'Rd', 'Gráficos': 'Gf', Aplicaciones: 'Ap', Tareas: 'Ta', Memoria: 'Me', Apariencia: 'As', 'Telemetría': 'Tl', Entrada: 'Et', Almacenamiento: 'Al', Interrupciones: 'Ir', Visual: 'Vs', Pantalla: 'Pa', Audio: 'Au', Actualizaciones: 'Ac', Apps: 'Ax', Sistema: 'Si' };
  const by = {}; CAT.forEach(c => { (by[c.c] = by[c.c] || [0, 0, 0])[c.l]++; });
  const names = Object.keys(by).sort((a, b) => by[b].reduce((x, y) => x + y) - by[a].reduce((x, y) => x + y));
  const tot = [0, 1, 2].map(l => CAT.filter(c => c.l === l).length);
  const F = [{ k: -1, n: 'Todos', v: CAT.length }, ...LVL.map((n, l) => ({ k: l, n, v: tot[l] }))];
  const chips = $('#caChips'), grid = $('#caGrid');
  chips.innerHTML = F.map((f, i) => `<button type="button" class="chip${i === 0 ? ' act' : ''}" data-k="${f.k}" aria-pressed="${i === 0}"><i></i>${f.n} <span>${pad2(f.v)}</span></button>`).join('');
  grid.innerHTML = names.map((n, i) => `<div class="tl fu" style="--d:${120 + i * 25}ms" data-c="${n}"><em>${AB[n] || n.slice(0, 2)}</em><div><b>${n}</b><span></span></div></div>`).join('');
  const apply = k => {
    $$('.tl', grid).forEach(t => {
      const v = by[t.dataset.c], n = k < 0 ? v[0] + v[1] + v[2] : v[k];
      $('span', t).textContent = n === 1 ? '1 ajuste' : `${n} ajustes`; t.classList.toggle('off', n === 0);
    });
  };
  apply(-1);
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('.chip', chips).forEach(c => { c.classList.toggle('act', c === b); c.setAttribute('aria-pressed', c === b); });
    apply(+b.dataset.k);
  });
})();

/* ---------- evidencia: revelado pixelado al pasar ---------- */
$$('.ev-media').forEach(m => {
  const img = $('img', m), cv = $('canvas', m), ctx = cv.getContext('2d'); let run = 0;
  const play = () => {
    if (RM || !img.complete || !img.naturalWidth) return;
    const id = ++run, w = m.clientWidth, h = m.clientHeight, d = Math.min(1.5, devicePixelRatio || 1);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    const off = document.createElement('canvas'), o = off.getContext('2d'), steps = [32, 16, 8, 4]; let k = 0;
    const next = () => {
      if (id !== run) return;
      if (k >= steps.length) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
      const n = steps[k++]; off.width = Math.max(1, Math.ceil(w / n)); off.height = Math.max(1, Math.ceil(h / n));
      o.drawImage(img, (off.width - iw / n) / 2, (off.height - ih / n) / 2, iw / n, ih / n);
      ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(off, 0, 0, off.width, off.height, 0, 0, off.width * n * d, off.height * n * d);
      setTimeout(next, 85);
    };
    next();
  };
  m.parentElement.addEventListener('pointerenter', play);
  m.parentElement.addEventListener('pointerleave', () => { run++; ctx.clearRect(0, 0, cv.width, cv.height); });
});

/* ---------- historial ---------- */
const HI = [
  { id: 'juego.dvr.off', t: 'Desactivar grabación en segundo plano', c: 'Juegos', l: 0, e: 'mecanismo', k: 'HKCU\\System\\GameConfigStore', v: 'GameDVR_Enabled → 0', q: 'Quita la captura de Game DVR, que gasta CPU y GPU mientras juegas.' },
  { id: 'entrada.aceleracion.off', t: 'Desactivar aceleración del ratón', c: 'Entrada', l: 0, e: 'documentado', k: 'HKCU\\Control Panel\\Mouse', v: 'MouseSpeed → 0', q: 'El mismo movimiento recorre siempre la misma distancia.' },
  { id: 'cpu.throttling.off', t: 'Desactivar limitación de energía de procesos', c: 'CPU', l: 1, e: 'mecanismo', k: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\PowerThrottling', v: 'PowerThrottlingOff → 1', q: 'Windows deja de frenar procesos en segundo plano para ahorrar.' },
  { id: 'cpu.responsiveness', t: 'Reservar menos CPU para tareas de fondo', c: 'CPU', l: 1, e: 'sin demostrar', k: 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile', v: 'SystemResponsiveness → 10', q: 'Baja SystemResponsiveness de 20 a 10, el mínimo que admite Windows, para dejar más CPU a lo que estás jugando.' },
  { id: 'x.temporizador.global', t: 'Temporizador de alta resolución para todo el sistema', c: 'CPU', l: 2, e: 'mecanismo', k: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\kernel', v: 'GlobalTimerResolutionRequests → 1', q: 'Restaura el comportamiento antiguo en Windows 11.' }
];
(() => {
  const list = $('#hiList'), term = $('#hiTerm'), count = $('#hiCount'), N = HI.length; let cur = 0, timer = 0, hover = false;
  list.innerHTML = HI.map((h, i) => `<li><button type="button" data-i="${i}"><span class="hi-ic">${pad2(i + 1)}</span><span class="hi-tx"><b>${h.t}</b><span>${h.c} · ${LVL[h.l]}</span></span></button></li>`).join('');
  const show = i => {
    cur = (i + N) % N; const h = HI[cur];
    $$('button', list).forEach((b, k) => b.classList.toggle('act', k === cur));
    count.textContent = `${pad2(cur + 1)} / ${pad2(N)}`;
    const lines = [['nivel', LVL[h.l]], ['categoría', h.c], ['evidencia', h.e], ['clave', h.k], ['valor', h.v], ['copia previa', 'guardada'], ['deshacer', 'disponible · sin clave']];
    term.innerHTML = `<div class="term-bar"><span class="dots"><i></i><i></i><i></i></span><b>historial / ${h.id}.log</b></div>
      <div class="term-in"><div class="term-row"><span class="badge g">Comprobado</span><span style="color:var(--cloud)">${h.t}</span><em>#${String(40 + cur * 7).padStart(3, '0')}</em></div>
      <ul class="diff">${lines.map(([k, v], j) => `<li style="--i:${j}"><span>${j + 1}</span><span>+</span><code><span class="k">${k}:</span> ${v}</code></li>`).join('')}</ul>
      <p class="term-quote">${h.q}</p>
      <div class="term-who"><img src="img/tiger.png" alt="" width="34" height="34"><span>TigerOS · Historial<br>apunte de ejemplo</span></div>
      <span class="ok-line">✓ Valor leído tras escribirlo</span></div>`;
  };
  show(0);
  const auto = () => { clearInterval(timer); if (!RM) timer = setInterval(() => { if (!hover && !document.hidden) show(cur + 1); }, 7000); };
  auto();
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); auto(); } });
  $('#hiPrev').addEventListener('click', () => { show(cur - 1); auto(); });
  $('#hiNext').addEventListener('click', () => { show(cur + 1); auto(); });
  const sec = term.closest('section'); sec.addEventListener('pointerenter', () => { hover = true; }); sec.addEventListener('pointerleave', () => { hover = false; });
})();

/* ---------- puerta de Extremo ---------- */
(() => {
  const g = $('#gate'), inp = $('#gateIn'), a = $('a', g);
  inp.addEventListener('input', () => {
    const ok = inp.value.trim().toUpperCase() === 'EXTREMO';
    g.classList.toggle('ok', ok); a.tabIndex = ok ? 0 : -1; a.setAttribute('aria-disabled', String(!ok));
  });
})();

/* ---------- preguntas con terminal ---------- */
const FQ = [
  ['¿Voy a notar la mejora?', 'Sí: menos procesos y carga de fondo se traducen en más FPS, menos input lag y un sistema más fluido. Además, Medir te enseña la diferencia con tu propio juego, antes y después.'],
  ['¿Toca el juego o el anticheat?', 'Nunca. No toca el proceso del juego ni su anticheat: solo actúa sobre Windows.'],
  ['¿Se puede deshacer todo?', 'Sí. Cada cambio se apunta con su estado anterior. Deshacer no necesita clave, y además deja un restaurador en el escritorio.'],
  ['¿Necesita permisos de administrador?', 'Para aplicar cambios, sí. Sin ellos se abre en modo lectura: ves el estado del PC, pero no cambia nada.'],
  ['¿Gasta recursos mientras juego?', 'Está hecha para no estorbar: sus animaciones se paran con la ventana minimizada o en segundo plano, y «Al jugar» solo actúa con un juego abierto.'],
  ['¿Qué incluye el soporte?', 'Soporte personal de por vida con cualquier licencia, sin suscripción: dudas, elegir nivel, sacarle partido y ayuda si algo de la app falla. Me escribes y te respondo yo, el desarrollador, en un plazo razonable.'],
  ['¿Cómo consigo una clave?', 'La licencia para siempre cuesta 29,99 € en un pago único: los tres niveles, el modo Al jugar, volver a optimizar cuando quieras y soporte de por vida. Cada PC más, 15,99 €. También hay un pase de 1 día por 19,99 €: la optimización se queda, pero después no puedes volver a optimizar ni usar Al jugar. Escríbeme por WhatsApp o Discord, lo acordamos, pagas por Bizum y te la paso con las instrucciones para activarla.']
];
(() => {
  const list = $('#fqList'), term = $('#fqTerm'); let typing = 0;
  list.innerHTML = FQ.map(([q, a], i) => `<li class="fu${i === 0 ? ' open' : ''}" style="--d:${150 + i * 70}ms"><button type="button" class="fq-q" aria-expanded="${i === 0}"><em>${pad2(i + 1)}</em><b>${q}</b><span class="pm" aria-hidden="true" style="position:relative;width:14px;height:14px;flex:none"></span></button><div class="fq-a"><div><p>${a}</p></div></div></li>`).join('');
  const type = i => {
    const [q, a] = FQ[i], id = ++typing; let k = 0;
    const head = `<span class="pr">&gt;</span> ${q}<br><br>`;
    if (RM) { term.innerHTML = head + a; return; }
    const step = () => { if (id !== typing) return; k = Math.min(a.length, k + 2); term.innerHTML = head + a.slice(0, k) + '<span class="caret"></span>'; if (k < a.length) setTimeout(step, 16); };
    step();
  };
  type(0);
  list.addEventListener('click', e => {
    const b = e.target.closest('.fq-q'); if (!b) return; const li = b.parentElement, i = [...list.children].indexOf(li), open = !li.classList.contains('open');
    $$('li', list).forEach(x => { x.classList.remove('open'); $('.fq-q', x).setAttribute('aria-expanded', 'false'); });
    if (open) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); type(i); }
  });
})();
// signo +/− de los acordeones de preguntas
const pmStyle = document.createElement('style');
pmStyle.textContent = '.fq-q .pm::before,.fq-q .pm::after{content:"";position:absolute;left:0;top:6px;width:14px;height:2px;background:currentColor;transition:rotate .35s}.fq-q .pm::after{rotate:90deg}.fq-list li.open .pm::after{rotate:0deg}';
document.head.appendChild(pmStyle);

/* ---------- cubos de la llamada final ---------- */
const ctaCubes = cubes($('#ctaObj'));
if (ctaCubes) ctaCubes.on = true;

/* ---------- pie: marca a todo el ancho + rejilla que reacciona ---------- */
(() => {
  const band = $('#ftBand'), wm = $('#ftWm'), cv = $('#ftCv'), ctx = cv.getContext('2d');
  let fs = 40;
  let lastW = -1;
  if (!FINE) cv.style.display = 'none';
  const fit = () => { const bw = band.clientWidth; if (bw === lastW && wm.getBoundingClientRect().width <= bw) return; lastW = bw; wm.style.fontSize = '100px'; const r = bw / wm.getBoundingClientRect().width; fs = 100 * r * (FINE ? .995 : .97); wm.style.fontSize = fs + 'px'; resize(); };
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { lastW = -1; fit(); });
  let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, heat = new Float32Array(0), dirty = true, vis = false;
  function resize() { const r = band.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cell = FINE ? Math.max(9, Math.round(W / 110)) : 16; cols = Math.ceil(W / cell); rows = Math.ceil(H / cell); heat = new Float32Array(cols * rows); dirty = true; }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { lastW = -1; fit(); });
  const ro = new ResizeObserver(fit); ro.observe(band); ro.observe(wm);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(band);
  const rnd = n => { const t = Math.sin(n * 91.7 + 17.3) * 43758.5453; return t - Math.floor(t); };
  const paint = (x, y, rad, v) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
      const a = cx + i, b = cy + j; if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
      const d = Math.hypot(i, j); if (d > rad + .2) continue;
      const k = b * cols + a, f = v * (1 - d / (rad + 1)) * (.6 + .4 * rnd(a * 13 + b * 7)); if (heat[k] < f) heat[k] = f;
    }
  };
  let px = -1, py = -1;
  band.addEventListener('pointermove', e => {
    if (RM || e.pointerType !== 'mouse') return;
    const r = band.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const dist = px < 0 ? 0 : Math.hypot(x - px, y - py), n = Math.max(1, Math.ceil(dist / (cell * .6)));
    for (let i = 1; i <= n; i++) paint(px < 0 ? x : px + (x - px) * i / n, py < 0 ? y : py + (y - py) * i / n, 3, 1);
    px = x; py = y;
  });
  band.addEventListener('pointerleave', () => { px = py = -1; });
  const t0 = performance.now(), brass = getComputedStyle(document.documentElement).getPropertyValue('--brass').trim().replace('#', '');
  const rgb = [0, 2, 4].map(i => parseInt(brass.slice(i, i + 2), 16)).join(',');
  subs.add(now => {
    if (!FINE || !vis || !cols) return;
    if (!RM && FINE) { if (Math.random() < .08) paint(Math.random() * W, Math.random() * H, 0, .8); }
    let any = false; for (let i = 0; i < heat.length; i++) if (heat[i] > .01) { any = true; break; }
    if (!any && !dirty) return; dirty = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgb(226,226,226)';
    for (let x = 0; x <= W; x += cell) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y <= H; y += cell) ctx.fillRect(0, y, W, 1);
    for (let i = 0; i < heat.length; i++) {
      const v = heat[i]; if (v < .01) { heat[i] = 0; continue; }
      ctx.fillStyle = `rgba(${rgb},${Math.min(1, v * 1.6).toFixed(3)})`;
      ctx.fillRect((i % cols) * cell + 1, ((i / cols) | 0) * cell + 1, cell - 1, cell - 1);
      heat[i] = v * .965 - .004;
    }
  });
})();

// ventana de clave: escribe la clave al aparecer
(() => {
  const lk = document.getElementById('lk'); if (!lk) return;
  const key = document.getElementById('lkKey'), st = document.getElementById('lkSt'), go = document.getElementById('lkGo');
  const K = 'TGR1-8QZ4-M7KD-2XWP-HF93';
  const run = () => {
    lk.classList.add('on'); let i = 0;
    const t = setInterval(() => {
      key.textContent = K.slice(0, ++i);
      if (i >= K.length) { clearInterval(t); setTimeout(() => { go.classList.add('hit'); setTimeout(() => { go.classList.remove('hit'); lk.classList.add('ok'); st.textContent = 'Clave válida · sin caducidad'; }, 220); }, 500); }
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 55);
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(run, 500); } }, { threshold: .4 }).observe(lk);
})();

// escena «Dentro de Optimizar»: pasos ligados al scroll
(() => {
  const sec = document.getElementById('dentro'); if (!sec) return;
  const steps = [...document.querySelectorAll('#dmSteps li')], act = document.getElementById('dmAct'), N = steps.length;
  let cur = -1;
  const set = i => {
    if (i === cur) return; cur = i;
    for (let k = 0; k < N; k++) sec.classList.toggle('s' + k, k === i);
    steps.forEach((li, k) => li.classList.toggle('on', k === i));
    act.textContent = i >= 4 ? '44' : '0';
  };
  set(0);
  onProgress(sec, (sp, pp) => {
    if (innerWidth < 1100) { sec.style.setProperty('--k', 1); return; }
    sec.style.setProperty('--k', Math.min(1, Math.max(0, pp / .3)).toFixed(4));
    set(Math.min(N - 1, Math.max(0, Math.floor(pp * N * .999))));
  });
  if (innerWidth < 1100) sec.classList.add('s2', 's3', 's4');
})();
})();

// Al jugar: el juego se abre y se encienden las acciones
(() => {
  const s = document.getElementById('al-jugar'); if (!s) return;
  const st = document.getElementById('ajSt'); let t;
  new IntersectionObserver(([e]) => {
    clearTimeout(t);
    if (e.isIntersecting) t = setTimeout(() => { s.classList.add('run'); st.textContent = 'Juego detectado · prioridad al juego'; }, 900);
    else { s.classList.remove('run'); st.textContent = 'Esperando un juego…'; }
  }, { threshold: .35 }).observe(s);
})();

// Vídeo: se reproduce en silencio al verse y se para fuera de pantalla
(() => {
  const v = document.getElementById('vdV'), b = document.getElementById('vdSnd'), t = document.getElementById('vdSndT'); if (!v) return;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }, { threshold: .35 }).observe(v);
  b.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); } b.setAttribute('aria-pressed', String(!v.muted)); t.textContent = v.muted ? 'Activar sonido' : 'Silenciar'; });
})();
