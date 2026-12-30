import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { laptop, laptopCopy, phone, metal } from './devices.js';
import { buildWorld, frames, GATE, MORE_X } from './world.js';

const body = document.body, secs = [...document.querySelectorAll('main > section')], pins = secs.map(s => s.firstElementChild), calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
document.addEventListener('click', (e) => { const d = document.querySelector('details[open]'); if (d && (!d.contains(e.target) || e.target.closest('a'))) d.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = document.querySelector('details[open]'); if (d) { d.open = false; d.firstElementChild.focus(); } } });
let R; try { R = new THREE.WebGLRenderer({ canvas: document.getElementById('scene'), antialias: true, powerPreference: 'high-performance' }); } catch { /* no 3D: the plain page below still works */ }
if (R) start(); else {
  body.classList.add('flat');
  const io = new IntersectionObserver((l) => l.forEach(e => { if (e.isIntersecting && !calm.matches) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .4 }); document.querySelectorAll('video').forEach(v => io.observe(v));
}

function start() {
  body.classList.add('live');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .1, 700); scene.fog = new THREE.Fog('#fff', 45, 170);
  R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .8;
  const hemi = new THREE.HemisphereLight('#ffe9d2', '#d9927a', 1.7), sun = new THREE.DirectionalLight('#fff1da', 3.1), D = new THREE.Vector3(-.62, .92, .5).normalize(); scene.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 5;

  const N = secs.length - 1, S = secs.findIndex(s => s.id === 'stack') - 1, AB = S + 1, CT = S + 2; // court numbers: section i lives in court i-1
  const kind = secs.slice(1).map((s, i) => i === S ? 'stack' : i === AB ? 'photo' : i === CT ? 'end' : s.dataset.kind), F = frames(N);
  const W = buildWorld(scene, F, secs.slice(1).map((s, i) => i <= AB ? s.dataset.name || '' : ''), kind);

  // Screens
  // media: one entry per project (clip, live texture, still). A device only names the project it shows, so one clip can appear on several screens.
  const src = laptop(), screens = [], media = {}, blank = new THREE.DataTexture(new Uint8Array([14, 10, 16, 255]), 1, 1); blank.needsUpdate = true; let dirty = 4;
  document.querySelectorAll('video[data-id]').forEach(v => { v.muted = true; const m = media[v.dataset.id] = { v, src: v.getAttribute('src'), live: false, on: false, t: new THREE.VideoTexture(v) }; m.t.colorSpace = THREE.NoColorSpace; m.t.generateMipmaps = false; m.t.minFilter = THREE.LinearFilter; v.addEventListener('playing', () => { m.live = true; }); v.addEventListener('canplaythrough', () => { if (v.dataset.id === on && next) wake(media[next]); }); });
  // Only the project on screen downloads, then the next one. A clip left half loaded is cancelled so it cannot hold up the one being looked at.
  const wake = (m) => { if (!m.v.getAttribute('src')) m.v.src = m.src; m.v.preload = 'auto'; }, whole = (v) => v.buffered.length && v.buffered.end(v.buffered.length - 1) > v.duration - .4;
  const drop = (m) => { m.v.pause(); if (m.v.getAttribute('src') && m.v.preload === 'auto' && !whole(m.v)) { m.v.preload = 'none'; m.v.removeAttribute('src'); m.v.load(); m.live = false; } };
  const ids = (s) => [...s.querySelectorAll('.layer[data-id]')].map(l => l.dataset.id), steps = secs.map(s => [...s.querySelectorAll('.layer')]);
  F.forEach((f, i) => {
    const g = new THREE.Group(), sec = secs[i + 1], k = kind[i]; g.matrixAutoUpdate = false; g.matrix.copy(f.m); scene.add(g); const o = { g, i, dev: [], ids: k === 'offer' || k === 'more' ? ids(sec) : media[sec.id] ? [sec.id] : [] };
    const add = (d, id, scale, x, y, z, ry, rx = 0) => { d.g.scale.setScalar(scale); d.g.position.set(x, y, z); d.g.rotation.set(rx, ry, 0); g.add(d.g); d.screen.uniforms.a.value = d.screen.uniforms.b.value = blank; d.id = id; o.dev.push(d); return d; };
    if (k === 'app') add(phone(), sec.id, 3.7, 0, 3.42, .1, -.16 * f.e, -.05);
    else if (k === 'offer') { add(laptopCopy(src), o.ids[0], 1.42, -.45, .36, -.2, .06); add(phone(), o.ids[3], 1.95, 3.05, 1.98, .7, -.2, -.05); }
    else if (k === 'more') o.ids.forEach((id, j) => media[id].v.classList.contains('tall') ? add(phone(), id, 1.95, f.e * MORE_X[j], 2.53, .1, 0, -.05) : add(laptopCopy(src), id, 1.18, f.e * MORE_X[j], .92, .1, 0));
    else if (k === 'photo') { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.8), new THREE.MeshLambertMaterial({ color: '#fff' })), fr = new THREE.Mesh(new THREE.BoxGeometry(5.7, 6.3, .3), metal()); m.position.set(0, 3.7, .17); fr.position.set(0, 3.7, 0); fr.castShadow = true; const h = new THREE.Group(); h.add(m, fr); h.rotation.y = -.12 * f.e; h.position.z = -1.5; g.add(h); new THREE.TextureLoader().load('assets/ahmad.webp', (t) => { t.colorSpace = THREE.SRGBColorSpace; m.material.map = t; m.material.needsUpdate = true; dirty = 4; }); }
    else { const st = k === 'stack', l = add(laptopCopy(src), media[sec.id] ? sec.id : secs[2].id, st ? 1.55 : 1.98, 0, st ? 1.55 : .36, st ? 0 : .3, -.2 * f.e); o.set = l.set; o.screen = l.screen; if (!media[sec.id]) l.quiet = true; }
    screens.push(o);
  });
  const still = (m) => { if (!m || m.asked) return; m.asked = 1; return fetch(m.v.poster).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY' })).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; R.initTexture(t); m.p = t; dirty = 4; }, () => {}); };
  addEventListener('load', () => setTimeout(async () => { for (const id in media) { await still(media[id]); await new Promise(r => setTimeout(r, 90)); } }, 900));
  const tex = (id, quiet) => { const m = media[id]; return m.live && m.on && !quiet ? m.t : m.p || blank; };

  // The flight: a resting view in every court, and a curve through the gateway to the next one
  const small = () => innerWidth / innerHeight < .9, V = (i, h) => { const f = F[i], k = kind[i], s = !small() ? 1 : k === 'photo' ? 1.75 : 1.32; if (k === 'offer') { const z = ss(.68, .84, h); return [f.p(-1.2 + h * 1.6 + z * 1.6, 2.7, (10.2 - z * 2.6) * s), f.p(.65 + z * 1.9, 2.1, 0)]; }
    if (k === 'more') { const q = clamp(h * 5 - .5, 0, 4), a = Math.min(3, Math.floor(q)), j = a + ss(.22, .78, q - a), x = f.e * mix(MORE_X[0], MORE_X[4], j / 4); return [f.p(x - .5, 2.75, 7.3 * s), f.p(x, 2.25, 0)]; }
    if (k === 'end') return [f.p(-1.5 + h, 3 + h * .5, 11 * s), f.p(0, 2.3, 0)]; const z = (k === 'stack' ? 11.6 : 10.9 - h * 1.7) * s; return [f.p(f.e * (-2.7 + h * 3.2), 2.9 + (k === 'stack' ? 1.5 : 0) + h * .25, z), f.p(0, k === 'app' ? 3.35 : k === 'photo' ? 3.6 : k === 'stack' ? 2.75 : 2.5, 0)]; };
  const hero = (h) => { const f = F[0]; return [f.p(-9 + h * 2, 7.6 - h, small() ? 52 : 43 - h * 3), f.p(.5, 4.1, 6)]; }, view = (n, h) => n === 0 ? hero(h) : V(n - 1, h), curves = [];
  const curve = (n) => curves[n] ||= (() => { const a = view(n, 1)[0], b = view(n + 1, 0)[0]; if (n === 0) return new THREE.CatmullRomCurve3([a, F[0].p(-3.5, 5, 30), F[0].p(-.6, 3.4, GATE + 3), F[0].p(-1.4, 3, GATE - 1), b].slice(0, 4).concat(b), false, 'centripetal'); const f = F[n - 1], g = F[n]; return new THREE.CatmullRomCurve3([a, f.p(f.e * 5.6, 3.1, 4.6), f.p(f.e * 7.5, 3.3, -4), f.p(f.e * 7.5, 3.1 + f.rise, -12), g.p(0, 2.9, GATE), b], false, 'centripetal'); })();
  const pose = (u, h) => { const n = Math.min(secs.length - 1, Math.floor(u)), t = u - n, P = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), up = cam.up, look = (p, o) => new THREE.Quaternion().setFromRotationMatrix(M.lookAt(p, o, up)); if (t < .0005 || n === secs.length - 1) { const [p, o] = view(n, h); return [P.copy(p), look(p, o)]; }
    const c = curve(n); c.getPoint(t, P); const a = look(P, view(n, 1)[1]), b = look(P, view(n + 1, 0)[1]), ah = c.getPoint(Math.min(1, t + .16)); ah.y = mix(ah.y, P.y, .5); if (ah.distanceTo(P) < .6) ah.copy(view(n + 1, 0)[1]); const m = look(P, ah); Q.copy(a).slerp(m, ss(0, .34, t)); Q.slerp(b, ss(.56, 1, t)); return [P, Q]; };

  // Light by section: sky top, sky low, sun colour, sun, fill, stars, sun disc
  const K = [['#f2835e', '#ffd9a0', '#fff0d6', 3.2, 1.75, 0, 0], ['#f39a6b', '#ffdfae', '#fff0d6', 3.2, 1.8, 0, 0], ['#ee8d8a', '#ffd6b8', '#fff0dc', 3.2, 1.8, 0, 0], ['#f0a45e', '#ffe3b0', '#fff2d8', 3.2, 1.8, 0, 0], ['#c98bb0', '#ffcfc0', '#ffeadb', 3.2, 1.8, 0, 0], ['#ef8f62', '#ffdcae', '#fff0d6', 3.2, 1.8, 0, 0], ['#e8828a', '#ffd3b4', '#ffeedb', 3.2, 1.8, 0, 0], ['#ee8a6a', '#ffd8a6', '#fff0d6', 3.2, 1.8, 0, 0], ['#f0a060', '#ffe2ae', '#fff0d6', 3.2, 1.8, 0, 0], ['#8e4a80', '#f09a86', '#ffd0b0', 2.8, 1.55, .35, 0], ['#d86a5e', '#ffbd84', '#ffddb4', 3, 1.65, 0, 0], ['#e0664f', '#ffc06d', '#ffe2b4', 3.1, 1.6, 0, 1]].map(k => k.map(x => typeof x === 'string' ? new THREE.Color(x) : x)), ca = new THREE.Color(), cb = new THREE.Color();
  const sky = W.sky.material.uniforms, light = (u) => { const x = u / (secs.length - 1) * (K.length - 1), i = Math.min(K.length - 2, Math.floor(x)), t = x - i, a = K[i], b = K[i + 1], c = (k, o) => o.copy(a[k]).lerp(b[k], t); c(0, sky.a.value); c(1, sky.b.value); c(1, scene.fog.color); c(2, sun.color); sun.intensity = mix(a[3], b[3], t); hemi.intensity = mix(a[4], b[4], t) * 1.18; hemi.color.copy(c(1, ca)).lerp(cb.set('#fff'), .35); sky.stars.value = mix(a[5], b[5], t); sky.k.value = ss(.82, 1, t * b[6] + (i === K.length - 2 ? 0 : 0)); };

  let u = 0, hold = 0, tu = 0, th = 0, px = 0, py = 0, tx = 0, ty = 0, last = 0, born = 0, slow = 0, on = '', want = '', next = '', since = 0, pr = Math.min(devicePixelRatio, 1.5); const sp = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(), scrim = document.querySelector('.scrim');
  const read = () => { const y = scrollY, H = innerHeight; let i = secs.length - 1; while (i && secs[i].offsetTop > y + 1) i--; const s = secs[i], free = s.offsetHeight - H, d = y - s.offsetTop; th = free > 4 ? clamp(d / free) : 0; tu = i + (i < secs.length - 1 ? clamp((d - free) / H) : 0); if (calm.matches) { tu = Math.round(tu); u = tu; const n = steps[tu].length; hold = th = n ? (Math.min(n - 1, Math.floor(th * n)) + .5) / n : .4; } dirty = Math.max(dirty, 3); };
  const size = () => { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = small() ? 60 : 42; curves.length = 0; dirty = 4; read(); };
  // A link to one of the five smaller projects goes to its place inside that courtyard
  const jump = (h, how) => { const e = h && document.getElementById(h.slice(1)), i = secs.findIndex(x => x !== e && x.contains(e)); if (i < 0) return false; const k = steps[i].indexOf(e), x = secs[i]; scrollTo({ top: x.offsetTop + (x.offsetHeight - innerHeight) * (k + .5) / steps[i].length, behavior: how }); return true; };
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && jump(a.hash, calm.matches ? 'instant' : 'smooth')) { e.preventDefault(); history.replaceState(null, '', a.hash); } }); if (location.hash) addEventListener('load', () => jump(location.hash, 'instant'));
  addEventListener('resize', size); addEventListener('scroll', read, { passive: true }); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !calm.matches) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } }, { passive: true });

  function draw(step0) {
    const n = Math.round(u), t = u - Math.floor(u), rest = 1 - ss(0, .3, Math.min(t, 1 - t)), [p, q] = pose(u, hold); cam.position.copy(p); cam.quaternion.copy(q); cam.rotateY(-px * .05); cam.rotateX(-py * .03);
    const w = innerWidth, h = innerHeight, sx = small() ? 0 : u < .5 ? .1 : u > secs.length - 1.5 ? .13 : .165; cam.setViewOffset(w, h, -w * sx * rest, small() ? h * (Math.abs(u - AB - 1) < .5 ? .275 : Math.abs(u - S - 1) < .5 ? .2 : Math.abs(u - S) < .5 ? .25 : .17) * rest : 0, w, h); cam.updateProjectionMatrix();
    light(u); cam.getWorldDirection(dir); sky.sun.value.copy(F[CT].p(.42, .16, -1)).sub(F[CT].p(0, 0, 0)).normalize();
    const c = p.clone().addScaledVector(dir, 24); if (c.distanceTo(sp) > 11) { sp.copy(c); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(D, 90); sun.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true; }
    // text
    const so = u < .5 ? rest : 0, step = steps[n].length ? Math.min(steps[n].length - 1, Math.floor(hold * steps[n].length)) : -1; if (steps._n !== n || steps._s !== step) { steps[steps._n]?.forEach(e => e.classList.remove('on')); steps[n][step]?.classList.add('on'); steps._n = n; steps._s = step; }
    W.letters.forEach(m => { const k = u - m.userData.i, o = ss(.12, .4, k) * (1 - ss(.9, 1, k)); m.visible = o > .01; m.material.opacity = o; });
    pins.forEach((e, i) => { const o = clamp(1 - Math.abs(u - i) * (i === 0 ? 4 : 5)); if (e._o !== o) { e._o = o; e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; e.classList.toggle('off', o < .5); } }); if (scrim._o !== so) { scrim._o = so; scrim.style.opacity = so; }
    // screens near the camera
    const cur = clamp(n - 1, 0, N - 1); W.courts.forEach((m, i) => { m.visible = i >= cur - 2 && i <= cur + 4; }); screens.forEach((o, i) => { o.g.visible = Math.abs(i - cur) <= (u < .5 ? 0 : 1) || (i > cur && i - cur === 2 && t > .5); if (Math.abs(i - cur) <= 1) o.ids.forEach(id => still(media[id])); });
    const act = screens[cur].ids[screens[cur].ids.length > 1 ? n === cur + 1 && step > 0 ? step : 0 : 0] || ''; // the project being shown now
    if (act !== want) { want = act; since = performance.now(); }
    if (want !== on) { if (on && performance.now() - since < 220) dirty = Math.max(dirty, 3); else { on = want; next = screens[cur].ids[step + 1] || screens[cur + 1]?.ids[0]; const near = [...screens[cur].ids, next]; for (const id in media) { const m = media[id]; if (id === on && !calm.matches) { wake(m); m.on = true; m.v.play().catch(() => {}); } else { if (id === next && whole(m.v)) m.v.pause(); else drop(m); if (!near.includes(id)) m.on = false; } } if (on && next && whole(media[on].v)) wake(media[next]); } }
    screens.forEach((o, i) => { if (!o.g.visible) return; o.dev.forEach((d, j) => { const U = d.screen.uniforms; if (kind[i] === 'offer' && j === 0) { const show = i === cur && step >= 0 && step < 3 ? o.ids[step] : d.to || d.id; if (!d.to && show !== d.id) { d.to = show; d.m = 0; } if (d.to) { d.m = Math.min(1, d.m + step0 * 2.2); U.b.value = tex(d.to); U.m.value = ss(0, 1, d.m); dirty = 4; if (d.m >= 1) { d.id = d.to; d.to = null; U.m.value = 0; } } } U.a.value = tex(d.id, d.quiet); }); });
    const k = u - (S + 1), ex = ss(-.55, 0, k) * (1 - ss(.15, .7, k)); if (screens[S].g.visible) { screens[S].set(1.9, ex, Math.abs(k) < .5 ? step : -1); if (Math.abs(k) < .5) dirty = Math.max(dirty, 30); }
    if (screens[CT].g.visible) { const z = ss(-.45, .02, u - (CT + 1)); screens[CT].set(mix(1.86, 0, z)); screens[CT].screen.uniforms.on.value = 1 - ss(.7, 1, z); }
    R.render(scene, cam);
  }
  requestAnimationFrame(function loop(n) {
    requestAnimationFrame(loop); if (!born) born = n; const raw = n - last, dt = Math.min(.1, raw / 1000); last = n; if (document.hidden) return;
    const k = 1 - Math.exp(-dt * 7), old = u + hold + px + py; u += (tu - u) * k; if (Math.abs(tu - u) < .0006) u = tu; hold += (th - hold) * k; px += (tx - px) * k * .5; py += (ty - py) * k * .5;
    const v = media[on]?.v; if (Math.abs(old - u - hold - px - py) > .00004 || (v && !v.paused)) dirty = Math.max(dirty, 2); if (dirty-- <= 0) { dirty = 0; return; }
    draw(dt); if (n - born > 4000 && raw < 200) { slow = raw > 24 ? slow + 1 : Math.max(0, slow - .4); if (slow > 60 && pr > .8) { pr = Math.max(.8, pr - .15); slow = 0; size(); } }
  });
  // Nothing but the two moving laptops ever changes place, so their positions are worked out once
  scene.updateMatrixWorld(true); const still0 = (o) => { o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; }; W.courts.forEach(still0); W.letters.forEach(still0); screens.forEach((o, i) => { if (i !== S && i !== CT) still0(o.g); });
  size(); u = tu; hold = th; scene.traverse(o => { o._f = o.frustumCulled; o.frustumCulled = false; }); screens.forEach(o => { o.g.visible = true; }); W.letters.forEach(m => { m.visible = true; }); screens[S].set(1.9, 1, 0); R.setSize(8, 8, false); R.shadowMap.needsUpdate = true; R.render(scene, cam); scene.traverse(o => { o.frustumCulled = o._f; }); size();
  document.fonts?.load('700 92px Hanken').then(() => W.letters.forEach(m => { m.userData.paint?.(); dirty = 4; }));
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__site = { go: (i, h = 0) => { const s = secs[Math.floor(i)]; scrollTo({ top: s.offsetTop + (i % 1 ? s.offsetHeight - innerHeight + (i % 1) * innerHeight : (s.offsetHeight - innerHeight) * h), behavior: 'instant' }); read(); u = tu; hold = th; sp.set(1e9, 0, 0); dirty = 90; return [u, hold]; }, info: () => ({ pr, calls: R.info.render.calls, tris: R.info.render.triangles, on, playing: media[on]?.live && !media[on].v.paused }) };
}
