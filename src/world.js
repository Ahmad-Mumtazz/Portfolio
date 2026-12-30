// Courtyards joined by gateways. Each court is one mesh, so near walls are drawn first and hidden or far courts are skipped.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from './devices.js';

export const C = { terra: '#c24a30', coral: '#dd7350', saffron: '#e9a63c', rasp: '#a92a55', plum: '#561f47', ox: '#742030', cream: '#f8e2c8', rose: '#d9728a', night: '#2c0f2b', sand: '#edc09a', blush: '#efbd9f', peach: '#f3c39a', pink: '#e7919c', lilac: '#c493b6', butter: '#f5c584', apricot: '#eda063', pale: '#f6d9b8' };
const c3 = new THREE.Color(), v = new THREE.Vector3();
export const MORE_X = [-9.2, -6.05, -2.9, .25, 3.4]; // where the five smaller projects stand
export const GATE = 14; // local z of the gateway into a court; the screen stands at 0 and the way out is at -15

export function frames(n) {
  const yaw = [0, -.34, .08, .42, .06, -.36, -.02, .38, .04, -.38, 0, .34, 0, -.3, 0, 0], F = []; let o = new THREE.Vector3(), y = 0;
  for (let i = 0; i < n; i++) { const th = yaw[i % yaw.length], e = i % 2 ? -1 : 1, rise = i % 3 === 2 ? 0 : 1.4, m = new THREE.Matrix4().makeRotationY(th).setPosition(o.x, y, o.z); F.push({ i, th, e, rise, m, y, p: (x, h, z) => new THREE.Vector3(x, h, z).applyMatrix4(m) }); const g = F[i].p(7.5 * e, 0, -15); y += rise; const t2 = yaw[(i + 1) % yaw.length]; o = new THREE.Vector3(g.x - Math.sin(t2) * GATE, 0, g.z - Math.cos(t2) * GATE); }
  return F;
}

export function buildWorld(scene, F, names, kinds) {
  const G = []; let court = 0;
  const put = (g, m, color, local) => { g = g.index ? g.toNonIndexed() : g; if (local) g.applyMatrix4(local); const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2); g.computeBoundingBox(); const y0 = Math.max(0, g.boundingBox.min.y); c3.set(color);
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) - y0, up = n.getY(i) > .5, a = up ? 1 : .8 + .2 * Math.min(1, Math.max(0, h) / 3.2); col.set([c3.r * a, c3.g * a, c3.b * a], i * 3); const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); uv.set(ay > .6 ? [p.getX(i) / 7, p.getZ(i) / 7] : ax > .7 ? [p.getZ(i) / 7, p.getY(i) / 7] : [p.getX(i) / 7, p.getY(i) / 7], i * 2); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.applyMatrix4(m); (G[court] ||= []).push(g); };
  const M4 = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const box = (f, w, h, d, x, y, z, c, ry = 0) => put(new THREE.BoxGeometry(w, h, d, 1, Math.max(1, Math.round(h / 1.6)), 1), f.m, c, M4(x, y + h / 2, z, ry));
  const cyl = (f, r, h, x, y, z, c, seg = 40) => put(new THREE.CylinderGeometry(r, r, h, seg, 3), f.m, c, M4(x, y + h / 2, z));
  const ball = (f, r, x, y, z, c) => put(new THREE.SphereGeometry(r, 40, 24), f.m, c, M4(x, y, z));
  // A wall with openings. kind: arch, door or round
  const wall = (f, w, h, t, x, y, z, c, holes = [], ry = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -3); s.lineTo(w / 2, -3); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    for (const [k, hx, hw, hh, sill = 0] of holes) { const q = new THREE.Path(), hy = k === 'round' ? sill : sill - .08; // openings start just under the floor, so no two surfaces share a height
      if (k === 'round') q.absarc(hx, hy + hw, hw, 0, Math.PI * 2, true); else { q.moveTo(hx - hw / 2, hy); if (k === 'arch') { q.lineTo(hx - hw / 2, sill + hh - hw / 2); q.absarc(hx, sill + hh - hw / 2, hw / 2, Math.PI, 0, true); } else { q.lineTo(hx - hw / 2, sill + hh); q.lineTo(hx + hw / 2, sill + hh); } q.lineTo(hx + hw / 2, hy); q.closePath(); } s.holes.push(q); }
    put(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 28 }), f.m, c, M4(x, y, z, ry).multiply(new THREE.Matrix4().makeTranslation(0, 0, -t / 2))); };
  const stairs = (f, w, n, h, d, x, y, z, c, dir = -1) => { for (let k = 0; k < n; k++) box(f, w, h * (k + 1) / n, d, x, y, z + dir * d * k, c); };

  // Colours for each court: gateway, back wall, side, floor, accent
  const P = [['terra', 'saffron', 'coral', 'cream', 'sand'], ['rasp', 'pink', 'rasp', 'cream', 'sand'], ['saffron', 'butter', 'apricot', 'terra', 'pale'], ['lilac', 'lilac', 'plum', 'saffron', 'blush'], ['terra', 'peach', 'terra', 'cream', 'sand'], ['coral', 'pale', 'coral', 'rasp', 'blush'], ['rasp', 'rose', 'saffron', 'cream', 'sand'], ['apricot', 'butter', 'coral', 'rasp', 'pale'], ['plum', 'lilac', 'plum', 'saffron', 'blush'], ['coral', 'peach', 'terra', 'cream', 'sand']], K = (n) => C[n];
  const signs = [];
  F.forEach((f, i) => { court = i;
    const [a, b, s, ac, fl] = P[i % P.length].map(K), e = f.e, kind = kinds[i], last = i === F.length - 1, big = i === 0;
    box(f, 34, 6, 30, 0, -6, -.4, fl); // floor
    const gw = big ? 11 : 5.6, gh = big ? 8.4 : 6.4, H = big ? 13 : 9.5 + (i % 3) * 1.6;
    if (!last) wall(f, big ? 26 : 25, H, 1.3, 0, 0, GATE, a, [[i % 2 || big ? 'arch' : 'door', 0, gw, gh]]);
    if (names[i] && !big && !last) signs.push([f, names[i], gh, GATE + .68, H, ['saffron', 'lilac', 'coral', 'apricot'].includes(P[i % P.length][0]) ? C.night : C.cream]);
    if (last) { for (let k = 0; k < 7; k++) box(f, 40 + k * 4, 1, 3, 0, -1.6 - k * .55, -17 - k * 3, k % 2 ? C.sand : C.blush); box(f, 9, .35, 6.4, 0, 0, 0, C.rasp); wall(f, 11, 9.5, 1.2, -10.5, 0, -7, C.terra, [['arch', 1.4, 4, 6.4]]); cyl(f, 1.1, 6, -3.2, 0, -11.5, C.saffron); box(f, 1.4, 11, 9, 13.5, 0, -7, C.rasp); return; }
    // back wall leaves the way out open on side e
    const bw = 17.5, bx = -e * 5; const hole = [[['round', e * 1.2 + e * 2.2, 2.6, 0, 3.2]], [['arch', -4.6, 2.2, 5.6], ['arch', -1.2, 2.2, 5.6], ['arch', 2.2, 2.2, 5.6], ['arch', 5.6, 2.2, 5.6]], [], [['door', -5.4, .9, 8], ['door', -3.6, .9, 8], ['door', -1.8, .9, 8]]][i % 4];
    wall(f, bw, 8.6 + (i % 2) * 2.4, 1, bx, 0, -7.4, b, hole);
    box(f, 1.2, 7.6 + (i % 3), 17, -e * 13.4, 0, 1.5, s); box(f, 1.2, 4.6, 9, e * 13.4, 0, 6.6, b);
    // plinth, blocks and columns
    if (kind === 'more') { MORE_X.forEach((x, k) => box(f, k % 2 ? 2.3 : 4.1, .9, k % 2 ? 1.8 : 3.1, e * x, 0, 0, ac)); if (f.rise) stairs(f, 7.2, 7, f.rise - .03, .85, e * 7.6, 0, -8.9, ac); return; }
    if (kind !== 'photo') { box(f, kind === 'app' ? 5.4 : 8.6, .35, kind === 'app' ? 4 : 6.2, 0, 0, 0, ac); }
    if (i % 3 === 0) { stairs(f, 3.4, 9, 6.3, .95, -e * 10.8, 0, 4, ac); cyl(f, .85, 11, -e * 6.4, 0, -10.6, s); }
    if (i % 3 === 1) { cyl(f, .55, 7.6, -e * 9.8, 0, -3.8, ac); cyl(f, .55, 7.6, -e * 9.8, 0, -.4, ac); cyl(f, .55, 7.6, -e * 9.8, 0, 3, ac); box(f, 1.5, .8, 9, -e * 9.8, 7.6, -.4, a); }
    if (i % 3 === 2) { ball(f, 1.5, -e * 9.4, 1.5, -2.6, ac); box(f, 3.2, 2.4, 3.2, -e * 10.4, 0, 2.2, a); box(f, 1.7, 4.6, 1.7, -e * 11, 0, -.9, b); }
    if (f.rise) stairs(f, 7.2, 7, f.rise - .03, .85, e * 7.6, 0, -8.9, ac);
  });
  // Skyline and the plaza in front
  court = 0; const f0 = F[0], rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
  box(f0, 60, 6, 40, 0, -7, 33, C.sand); stairs(f0, 15, 5, 1, 1.5, 0, -1, 21.6, C.saffron); box(f0, 5, 17, 5, 15.6, -1, 12, C.rasp); box(f0, 4, 10, 6, 19.6, -1, 15, C.saffron); cyl(f0, 2.3, 8.5, -15.6, -1, 17.5, C.plum); box(f0, 7, 5.4, 6, -16.5, -1, 11, C.saffron); ball(f0, 1.8, 11.6, .8, 24, C.rasp); box(f0, 1.2, 6, 16, -21, -1, 24, C.ox);
  F.forEach((f, i) => { court = i; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = i * 6 + k * 2 + (s > 0 ? 1 : 0), w = 5 + rnd(q) * 6, h = 7 + rnd(q + .3) * 12, x = s * (22 + k * 11 + rnd(q + .6) * 4), z = 8 - k * 9 - rnd(q + .9) * 8; const p = f.p(x, 0, z); if (F.some(o => Math.hypot(o.m.elements[12] - p.x, o.m.elements[14] - p.z) < 19)) continue; box(f, w, h + 8, w * (.7 + rnd(q + .2) * .6), x, -8, z, [C.terra, C.rasp, C.lilac, C.saffron, C.peach, C.coral, C.pink][Math.floor(rnd(q + .5) * 7)]); } });

  const plaster = paint(512, 512, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const a = rnd(i) * w, b = rnd(i + .37) * h, r = 4 + rnd(i + .7) * 34; x.fillStyle = `rgba(${rnd(i + .1) > .5 ? '255,255,255' : '120,60,50'},${.005 + rnd(i + .9) * .009})`; x.beginPath(); x.ellipse(a, b, r * 1.8, r * .5, rnd(i + .4) * 3, 0, 7); x.fill(); } }); plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: plaster }), courts = G.map((list, i) => { const g = mergeGeometries(list.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; return g; })), e = F[i].m.elements; g.translate(-e[12], -e[13], -e[14]); const m = new THREE.Mesh(g, mat); m.position.set(e[12], e[13], e[14]); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  const letters = signs.map(([f, t, gh, z, H, ink]) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const write = () => { x.clearRect(0, 0, 1024, 128); x.fillStyle = ink; x.font = '700 92px Hanken, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 512, 68, 1000); tx.needsUpdate = true; }; write();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.42), new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, map: tx })); m.userData.paint = write; m.userData.i = f.i; m.applyMatrix4(f.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, gh + (H - gh) / 2, z))); scene.add(m); return m; });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, .1, -1) }, k: { value: 0 }, stars: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 a,b,sun; uniform float k,stars; varying vec3 d; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
    void main(){ vec3 n=normalize(d); vec3 c=mix(b,a,smoothstep(-.02,.62,n.y)); float s=distance(n,sun); c=mix(c,vec3(1.,.9,.7),k*smoothstep(.232,.224,s)); c+=k*vec3(1.,.5,.2)*.35*smoothstep(1.1,.2,s); vec3 q=floor(n*140.); c+=stars*step(.9965,h(q))*smoothstep(.45,.1,length(fract(n*140.)-.5))*smoothstep(.05,.4,n.y); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; sky.onBeforeRender = (r, sc, cam) => { sky.matrixWorld.makeTranslation(cam.position.x, cam.position.y, cam.position.z); sky.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.matrixWorld); }; sky.matrixAutoUpdate = false; sky.renderOrder = -2; scene.add(sky);
  return { courts, sky, letters };
}
