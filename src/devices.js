// A laptop that opens and comes apart into five layers, and a phone. All geometry, no model files.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
const slab = (w, d, h, r, b = .012) => { const g = new THREE.ExtrudeGeometry(rr(w - b * 2, d - b * 2, r), { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return g; };
const face = (w, h, r) => { const g = new THREE.ShapeGeometry(rr(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
export const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export const metal = () => new THREE.MeshStandardMaterial({ color: '#77777c', metalness: .92, roughness: .36 });
export function screenMaterial(glare = .05) {
  return new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, m: { value: 0 }, on: { value: 1 }, glare: { value: glare } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D a,b; uniform float m,on,glare; varying vec2 v;
      void main(){ float y=v.y-m; vec3 c=y<0.?texture2D(b,vec2(v.x,y+1.)).rgb:texture2D(a,vec2(v.x,y)).rgb;
      c+=glare*smoothstep(.0,.9,v.x*.55+v.y-.62); gl_FragColor=vec4(c*on,1.); }`,
  });
}
export function laptop() {
  const g = new THREE.Group(), W = 3.2, D = 2.2, al = metal(), dark = new THREE.MeshStandardMaterial({ color: '#141416', roughness: .55, metalness: .2 });
  const parts = [0, 1, 2, 3, 4].map(() => new THREE.Group()); g.add(...parts); // 0 screen, 1 keyboard, 2 board, 3 storage, 4 case
  const lid = new THREE.Group(); lid.position.set(0, .135, -D / 2 + .03); parts[0].add(lid);
  const back = new THREE.Mesh(slab(W, D - .02, .045, .11), al); back.position.z = D / 2 - .03; lid.add(back);
  const bezel = new THREE.Mesh(face(W - .05, D - .07, .09), new THREE.MeshStandardMaterial({ color: '#070708', roughness: .3 })); bezel.rotation.x = Math.PI / 2; bezel.position.set(0, -.001, D / 2 - .03); lid.add(bezel);
  const screen = new THREE.Mesh(face(3.05, 1.906, .035), screenMaterial()); screen.rotation.x = Math.PI / 2; screen.position.set(0, -.003, D / 2 + .005); lid.add(screen);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(.62, .31), new THREE.MeshStandardMaterial({ map: paint(256, 128, (x) => { x.clearRect(0, 0, 256, 128); x.fillStyle = '#fff'; x.font = '600 104px Hanken, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AM', 128, 68); }), transparent: true, metalness: 1, roughness: .15, color: '#d8d8dc' })); mark.rotation.x = -Math.PI / 2; mark.position.set(0, .0465, D / 2 - .03); lid.add(mark);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, 2.3, 16), dark); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, .118, -D / 2 + .035); parts[1].add(hinge);

  const deck = new THREE.Mesh(slab(W, D, .05, .11), al); deck.position.y = .075; parts[1].add(deck);
  const well = new THREE.Mesh(face(2.84, 1.04, .04), dark); well.rotation.x = -Math.PI / 2; well.position.set(0, .1262, -.32); parts[1].add(well);
  const pad = new THREE.Mesh(face(1.16, .7, .05), new THREE.MeshStandardMaterial({ color: '#69696e', metalness: .8, roughness: .28 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, .1262, .66); parts[1].add(pad);
  const rows = [Array(14).fill(1), [...Array(13).fill(1), 1.5], [1.5, ...Array(13).fill(1)], [1.8, ...Array(11).fill(1), 1.8], [2.3, ...Array(10).fill(1), 2.3], [1, 1, 1, 1.3, 5.6, 1.3, 1, 1, 1, 1]], keys = [];
  rows.forEach((r, j) => { const sum = r.reduce((a, b) => a + b), k = 2.78 / sum; let x = -1.39; for (const w of r) { keys.push([x + w * k / 2, -.755 + j * .172, w * k - .024, j ? .148 : .1]); x += w * k; } });
  const km = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, .08), new THREE.MeshStandardMaterial({ color: '#26262a', roughness: .6 }), keys.length), M = new THREE.Matrix4(); keys.forEach(([x, z, w, d], i) => km.setMatrixAt(i, M.makeScale(w, .022, d).setPosition(x, .135, z))); parts[1].add(km);

  const box = (p, w, h, d, x, y, z, c, met = .3, ro = .5) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(h, .03) * .45), new THREE.MeshStandardMaterial({ color: c, metalness: met, roughness: ro })); m.position.set(x, y, z); p.add(m); return m; };
  const pcb = new THREE.Mesh(slab(2.9, 1.0, .02, .06, .004), new THREE.MeshStandardMaterial({ color: '#2a2024', roughness: .55, metalness: .25 })); pcb.position.set(0, .045, -.45); parts[2].add(pcb);
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(2.84, .94), new THREE.MeshStandardMaterial({ transparent: true, metalness: .9, roughness: .35, color: '#d99a6c', map: paint(1024, 340, (x) => { x.clearRect(0, 0, 1024, 340); x.strokeStyle = '#fff'; x.lineWidth = 2; for (let i = 0; i < 46; i++) { const y = 12 + i * 7, a = 330 + (i % 9) * 14; x.beginPath(); x.moveTo(a, y); x.lineTo(a + 60 + (i * 37) % 90, y); x.lineTo(a + 90 + (i * 37) % 90, y + (i % 2 ? 18 : -18)); x.lineTo(700 + (i * 53) % 280, y + (i % 2 ? 18 : -18)); x.stroke(); } for (let i = 0; i < 160; i++) x.fillRect((i * 97) % 1010, (i * 61) % 330, 7, 4); }) })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, .0665, -.45); parts[2].add(tr);
  box(parts[2], .46, .035, .46, .02, .08, -.45, '#b9b9bf', .95, .25); box(parts[2], .3, .03, .3, .62, .075, -.5, '#151517'); [[-.5, -.7], [-.5, -.45], [-.5, -.2], [1.05, -.7], [1.05, -.4], [.62, -.13]].forEach(([x, z]) => box(parts[2], .22, .026, .14, x, .075, z, '#17171a'));
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .035, 40), dark); f.position.set(s * 1.72 * .72 - (s > 0 ? -.02 : .0), .08, -.45); f.scale.setScalar(s > 0 ? .55 : 1); parts[2].add(f); const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .012, .012), metal(), 22), q = new THREE.Object3D(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; q.position.set(Math.cos(a) * .19, .02, Math.sin(a) * .19); q.rotation.y = -a + .5; q.updateMatrix(); blades.setMatrixAt(i, q.matrix); } f.add(blades); }
  const label = (t, s) => paint(512, 256, (x) => { x.fillStyle = '#242428'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#e9e9ea'; x.font = '600 74px Hanken, sans-serif'; x.fillText(t, 34, 100); x.font = '400 46px Hanken, sans-serif'; x.fillStyle = '#b9b9be'; x.fillText(s, 34, 170); });
  [['PostgreSQL', 'Main database'], ['Redis', 'Cache and queues'], ['MongoDB', 'Documents'], ['Supabase', 'App data']].forEach(([t, s], i) => { const x = -1.08 + i * .72; box(parts[3], .68, .04, .9, x, .055, .48, '#242428', .1, .6); const l = new THREE.Mesh(new THREE.PlaneGeometry(.66, .33), new THREE.MeshStandardMaterial({ map: label(t, s), roughness: .6 })); l.rotation.x = -Math.PI / 2; l.position.set(x, .0762, .3); parts[3].add(l); });
  const base = new THREE.Mesh(slab(W, D, .07, .11), al); parts[4].add(base);
  const inn = new THREE.Mesh(face(W - .12, D - .12, .08), new THREE.MeshStandardMaterial({ color: '#4a4a4f', metalness: .7, roughness: .5 })); inn.rotation.x = -Math.PI / 2; inn.position.y = .0712; parts[4].add(inn);
  parts.forEach((p, i) => { p.name = 'p' + i; }); lid.name = 'lid'; screen.name = 'screen'; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); screen.castShadow = false;
  return g;
}
const UP = [1.12, .78, .3, -.12, -.52];
/** A copy of the laptop that shares all geometry, with its own screen. */
export function laptopCopy(src) {
  const g = src.clone(true), P = [0, 1, 2, 3, 4].map(i => g.getObjectByName('p' + i)), lid = g.getObjectByName('lid'), sc = g.getObjectByName('screen'); sc.material = screenMaterial();
  const set = (open, ex = 0, active = -1) => { lid.rotation.x = -open; P.forEach((p, i) => { p.position.y = UP[i] * ex; p.position.x += ((active === i ? .34 * ex : 0) - p.position.x) * .12; }); P[2].position.z = .55 * ex; P[2].visible = P[3].visible = ex > .01; }; set(1.86);
  return { g, screen: sc.material, set };
}
export function phone() {
  const g = new THREE.Group(), H = 1.64, W = .785, body = new THREE.Mesh(slab(W, H, .075, .115, .016), metal()); body.rotation.x = Math.PI / 2; body.position.z = -.075; g.add(body);
  const glass = new THREE.Mesh(face(W - .02, H - .02, .108), new THREE.MeshStandardMaterial({ color: '#050506', roughness: .2 })); glass.position.z = .001; g.add(glass);
  const s = new THREE.Mesh(face(.738, 1.588, .088), screenMaterial(.035)); s.position.z = .003; g.add(s);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(.014, 20), new THREE.MeshBasicMaterial({ color: '#050506' })); cam.position.set(0, .755, .005); g.add(cam);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, screen: s.material };
}
