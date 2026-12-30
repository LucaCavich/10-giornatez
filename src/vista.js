// Prima persona: sguardo, mani con l'arma, cielo. La simulazione non cambia, cambia solo da dove si guarda.
import * as T from 'three';
import { PORTICI } from './piazze-dati.js?my9yvn57';
import { corpo, monta } from './attori.js?my9yvn57';
import { uni } from './citta.js?my9yvn57';
import { inPiedi } from './tocco.js?my9yvn57';
const LIM = 1.25;
// Ampiezza dell'inquadratura. Col telefono in piedi si allarga, e dall'alto il personaggio sale un po': sotto ci sono i pollici
export function ottica(cam) {
  const p = inPiedi(), io = cam.userData.prima; cam.fov = io ? (p ? 94 : 74) : p ? 52 : 40; cam.aspect = innerWidth / innerHeight;
  if (p && !io) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .05, innerWidth, innerHeight); else cam.clearViewOffset(); cam.updateProjectionMatrix();
}
export class Vista {
  constructor(scena, cam, mondo) {
    this.cam = cam; this.w = mondo; this.a = 0; this.p = 0; this.on = false; this.rin = 0; this.passo = 0; this.arma = -1; this.occhio = new T.Vector3(); this.lati = null;
    const M = new T.MeshLambertMaterial({ vertexColors: true }), g = this.mani = new T.Group(); g.visible = false; cam.add(g); this.M = M; this.lama = new T.Mesh(monta(corpo([[0, '#d5dade', .03, .035, .75, 0, 0, -.45], [0, '#b9c0c6', .008, .06, .72, 0, 0, -.45], [0, '#c9a23a', .16, .03, .04, 0, 0, -.06], [0, '#3a2615', .035, .04, .16, 0, 0, .04, 'arto']]), 1), M); this.lama.visible = false; g.add(this.lama);
    this.stella = new T.Mesh(monta(corpo([[0, '#d9c8a8', .014, .014, .5, 0, 0, -.2], [0, '#8f8a86', .024, .024, .38, 0, 0, -.6]]), 1), M); this.punta = new T.Mesh(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: '#fff6d8' })); this.punta.position.z = -.62; this.raggi = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(26 * 6), 3)), new T.LineBasicMaterial({ color: '#ffd98a', transparent: true, blending: T.AdditiveBlending, depthWrite: false })); this.raggi.frustumCulled = false; this.raggi.position.z = -.62; this.stella.add(this.punta, this.raggi); this.stella.visible = false; g.add(this.stella);
    this.cielo = new T.Mesh(new T.SphereGeometry(520, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uSu: { value: new T.Color() }, uGiu: { value: new T.Color() }, uSole: { value: new T.Vector3(0, 1, 0) }, uT: uni.uT, uNotte: uni.uNotte },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec3 uSu,uGiu,uSole; uniform float uT,uNotte; varying vec3 d; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(uGiu,uSu*.75,pow(y,.55)); vec2 q=v.xz/(y+.18)*1.6+uT*.008; float n=r(q)*.5+r(q*2.1)*.3+r(q*4.3)*.2; float s=max(dot(v,normalize(uSole)),0.); c+=vec3(1.,.85,.6)*(pow(s,350.)*2.+pow(s,8.)*.18)*(1.-uNotte*.8); c=mix(c,mix(vec3(1.),uGiu,.35)*(.85+.3*s),smoothstep(.48,.78,n)*.75*smoothstep(0.,.15,y)); float st=step(.9975,h(floor(v.xz/(y+.3)*140.)))*pow(uNotte,4.)*smoothstep(.1,.4,y); c+=st*(1.-smoothstep(.45,.6,n)); gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.cielo.visible = false; this.cielo.renderOrder = -10; this.cielo.frustumCulled = false; scena.add(this.cielo); scena.add(cam);
  }
  accendi(si, a) { this.on = si; this.mani.visible = this.cielo.visible = si; if (si && a !== undefined) this.a = a; this.p = 0; this.cam.userData.prima = si; this.cam.near = si ? .07 : 5; this.cam.far = 600; ottica(this.cam); }
  gira(dx, dy) { this.a -= dx; this.p = Math.max(-LIM, Math.min(LIM, this.p - dy)); }
  // avanti/destra rispetto allo sguardo -> direzione nel mondo
  verso(av, de) { const s = Math.sin(this.a), c = Math.cos(this.a); return [s * av - c * de, c * av + s * de]; }
  punto(g) { const d = this.p < -.06 ? Math.max(5, Math.min(16, 1.6 / Math.tan(-this.p))) : 16; return [g.x + Math.sin(this.a) * d, g.z + Math.cos(this.a) * d]; }
  scegli(i, manica, pelle) { // le mani con l'arma impugnata
    if (this.arma === i + manica) return; this.arma = i + manica; if (this.fucile) { this.mani.remove(this.fucile); this.fucile.geometry.dispose(); }
    const F = '#2b2f35', C = '#474d55', L = '#5a371d', mano = (x, y, z) => [[0, pelle, .062, .1, .085, x, y - .005, z + .02], [0, pelle, .02, .024, .07, x - .036, y + .038, z - .03], ...[0, 1, 2, 3].map(i => [0, pelle, .078 - i * .004, .02, .03, x + .002, y + .03 - i * .0235, z - .035 + (i === 3 ? .006 : 0)]), ...[0, 1, 2, 3].map(i => [0, pelle, .02, .02, .055, x + .036, y + .03 - i * .0235, z - .01]), [0, pelle, .058, .07, .07, x + .004, y - .03, z + .08]];
    const P = [[[0, F, .042, .06, .25, 0, .02, -.12], [0, C, .034, .02, .25, 0, .058, -.12], [0, L, .04, .13, .055, 0, -.055, -.01], [0, '#111', .008, .016, .012, 0, .076, -.23], [0, F, .012, .04, .04, 0, -.02, -.06], ...mano(0, -.06, .01), [0, manica, .1, .1, .34, .02, -.1, .21, 'arto'], ...mano(-.045, -.07, .015), [0, manica, .1, .1, .34, -.13, -.12, .18, 'arto']],
      [[0, C, .032, .032, .62, -.017, .03, -.36, 0], [0, C, .032, .032, .62, .017, .03, -.36, 0], [0, F, .07, .075, .16, 0, .012, 0], [0, L, .06, .055, .24, 0, -.012, -.27, 0], [0, L, .05, .1, .3, 0, -.05, .2, 0], [0, '#e8c14a', .01, .014, .01, 0, .055, -.66], ...mano(.005, -.045, .07), [0, manica, .1, .1, .34, .06, -.12, .25, 'arto'], ...mano(-.02, -.045, -.28), [0, manica, .1, .1, .42, -.15, -.13, -.09, 'arto']],
      [[0, F, .055, .085, .36, 0, .01, -.12], [0, C, .024, .024, .18, 0, .02, -.38, 0], [0, F, .036, .2, .055, 0, -.12, -.12], [0, F, .04, .11, .055, 0, -.07, .04], [0, C, .03, .05, .22, 0, -.01, .17], [0, '#111', .02, .035, .05, 0, .07, -.05], ...mano(0, -.07, .05), [0, manica, .1, .1, .34, .05, -.13, .24, 'arto'], ...mano(-.01, -.12, -.13), [0, manica, .1, .1, .42, -.15, -.18, .06, 'arto']]][i];
    this.fucile = new T.Mesh(monta(corpo(P), 1), this.M); this.mani.add(this.fucile);
  }
  sparo(i) { this.rin = Math.max(this.rin, [.5, 1, .35][i]); }
  // Se la telecamera finirebbe dentro una parete (la griglia di gioco è più grossa dei muri veri) si sposta di quel tanto verso la strada
  fuori(x, z) {
    const w = this.w, G = 12; if (!this.lati) { this.lati = new Map(); for (const e of [...w.m.edifici.filter((_, i) => !w.tolti?.has(i)), ...(w.case || [])]) for (const r of [e.p, ...(e.b || [])]) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const q = [a[0], a[1], b[0], b[1], (b[1] - a[1]) / L, -(b[0] - a[0]) / L, L], n = Math.ceil(L / G); for (let k = 0; k <= n; k++) { const c = Math.floor((a[0] + (b[0] - a[0]) * k / n) / G) + ',' + Math.floor((a[1] + (b[1] - a[1]) * k / n) / G); let l = this.lati.get(c); if (!l) this.lati.set(c, l = new Set()); l.add(q); } } }
    if (w.via[w.i(x, z)] && this.passaggio(x, z)) return [x, z];
    for (let giro = 0; giro < 2; giro++) { let best = null, bd = .42; const I = Math.floor(x / G), J = Math.floor(z / G); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const q of this.lati.get((I + i) + ',' + (J + j)) || []) { const t = ((x - q[0]) * (q[2] - q[0]) + (z - q[1]) * (q[3] - q[1])) / (q[6] * q[6]); if (t < -.02 || t > 1.02) continue; const s = (x - q[0]) * q[4] + (z - q[1]) * q[5]; if (s > -1.3 && s < bd) { bd = s; best = q; } } if (!best) break; x += best[4] * (.43 - bd); z += best[5] * (.43 - bd); }
    return [x, z];
  }
  passaggio(x, z) { const w0 = this.w; this.pas ??= this.w.m.strade.filter(s => s.g).flatMap(s => s.p.slice(1).map((b, i) => [s.p[i], b, Math.max(1.5, s.l / 2)])); this.port ??= PORTICI.map(q => { const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); return [q.a[0], q.a[1], (q.b[0] - q.a[0]) / L, (q.b[1] - q.a[1]) / L, L, q.p]; }); if (this.port.some(([X, Z, ux, uz, L, p], i) => { if (i < 4 && w0.tolti) return false; const t = (x - X) * ux + (z - Z) * uz, d = -((x - X) * uz - (z - Z) * ux); return t > .3 && t < L - .3 && d > -1.4 && d < p - .45; })) return true; return this.pas.some(([a, b, r]) => { const X = b[0] - a[0], Z = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1))); return Math.hypot(a[0] + X * t - x, a[1] + Z * t - z) < r; }); }
  aggiorna(g, dt, scossa, luce) {
    const v = g.morto || g.viaggio ? 0 : Math.hypot(g.vx, g.vz); this.passo += dt * v * 1.25; this.rin = Math.max(0, this.rin - dt * 6); const [x, z] = this.fuori(g.rx, g.rz), k = 1 - Math.exp(-dt * 22), y = this.w.quota(x, z) + (g.morto ? .35 : 1.62) + Math.abs(Math.sin(this.passo)) * .035 * Math.min(1, v / 5);
    const o = this.occhio; if (Math.hypot(o.x - x, o.z - z) > 6) o.set(x, y, z); o.x += (x - o.x) * k; o.z += (z - o.z) * k; o.y += (y - o.y) * k; const c = this.cam, s = scossa * .05; c.position.copy(o); c.rotation.set(this.p + this.rin * .02 + (Math.random() - .5) * s, this.a + Math.PI + (Math.random() - .5) * s, g.morto ? .5 : 0, 'YXZ'); c.updateMatrixWorld();
    const m = this.mani, att = g.cdS > 0 ? Math.min(1, g.cdS * 2.4) : 0; m.visible = !g.morto && !g.viaggio && !g.turista; m.scale.setScalar(.8); m.position.set(.2 + Math.cos(this.passo) * .008, -.2 - Math.abs(Math.sin(this.passo)) * .01, -.42 + this.rin * .05); m.rotation.set(this.rin * .09, 0, 0); const L = g.p.stelline ? this.stella : this.lama; this.lama.visible = this.stella.visible = false; L.visible = att > .05; this.fucile && (this.fucile.visible = !L.visible); if (L === this.stella && L.visible) { const P = this.raggi.geometry.attributes.position; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, r = Math.sqrt(1 - b * b), l = .06 + Math.random() * .2, q = l * .3; P.setXYZ(i * 2, Math.cos(a) * r * q, Math.sin(a) * r * q, b * q); P.setXYZ(i * 2 + 1, Math.cos(a) * r * l, Math.sin(a) * r * l, b * l); } P.needsUpdate = true; } if (L.visible) { L.position.set(.05 - att * .1, .1, -.1); L.rotation.set(-.3 + att * .9, 1.2 - att * 2.3 + .5, -.7); }
    this.cielo.position.copy(o); const u = this.cielo.material.uniforms; u.uSu.value.copy(luce.su); u.uGiu.value.copy(luce.giu); u.uSole.value.copy(luce.sole);
  }
}
