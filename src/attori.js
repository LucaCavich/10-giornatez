// Personaggi, zombie, bandiere, barricate ed effetti.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash } from './mondo.js';
import { costumi } from './modelli.js';

// Un corpo fatto di blocchi. parte: 0 busto, 1-2 gambe, 3-4 braccia (animate nello shader)
function corpo(pezzi) {
  const gs = pezzi.map(([parte, col, sx, sy, sz, x, y, z, forma]) => {
    let g = forma === 'sfera' ? new T.SphereGeometry(.5, 10, 7) : forma === 'cil' ? new T.CylinderGeometry(.5, .5, 1, 10) : forma === 'anello' ? new T.TorusGeometry(.42, .06, 6, 20).rotateX(Math.PI / 2) : new T.BoxGeometry(1, 1, 1);
    g = g.toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); const n = g.attributes.position.count, c = new T.Color(col), C = new Float32Array(n * 3), P = new Float32Array(n);
    for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); P[i] = parte; } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aParte', new T.BufferAttribute(P, 1)); g.deleteAttribute('uv'); return g;
  });
  return mergeGeometries(gs);
}
const base = (giacca, gambe, pelle, L = 1) => [
  [1, gambe, .2 * L, .8, .24, -.14 * L, .42, 0], [2, gambe, .2 * L, .8, .24, .14 * L, .42, 0], [1, '#15130f', .22 * L, .16, .36, -.14 * L, .08, .05], [2, '#15130f', .22 * L, .16, .36, .14 * L, .08, .05],
  [0, giacca, .56 * L, .68, .34 * L, 0, 1.14, 0], [3, giacca, .16, .6, .18, -.37 * L, 1.18, 0], [4, giacca, .16, .6, .18, .37 * L, 1.18, 0], [3, pelle, .14, .16, .16, -.37 * L, .82, 0], [4, pelle, .14, .16, .16, .37 * L, .82, 0],
  [0, pelle, .32, .36, .34, 0, 1.68, 0, 'sfera'],
];
const Z = '#8fa07a', occhi = c => [[0, c, .07, .06, .05, -.075, 1.7, .165], [0, c, .07, .06, .05, .075, 1.7, .165]];
const bandoliera = c => [[0, c, .09, .8, .37, -.1, 1.14, 0], [0, c, .09, .8, .37, .12, 1.14, 0]];
const shako = c => [[0, c, .36, .34, .36, 0, 1.98, 0, 'cil'], [0, '#e8c14a', .1, .1, .04, 0, 1.98, .18], [0, '#111', .34, .03, .16, 0, 1.82, .16], [0, '#e8c14a', .07, .16, .07, 0, 2.2, .1, 'sfera']];
const MODELLI = {
  fante: corpo([...base('#e4e2d6', '#5b7ca3', Z), ...bandoliera('#c9c4b0'), ...shako('#17171a'), ...occhi('#ffe08a')]),
  grenzer: corpo([...base('#5a3b26', '#4b6c93', Z), ...bandoliera('#1a1a1a'), [0, '#8c2320', .34, .2, .34, 0, 1.9, 0, 'cil'], ...occhi('#ff9a5a')]),
  cacciatore: corpo([...base('#6d7a72', '#5d6a66', Z), [0, '#3a5a34', .58, .1, .36, 0, 1.44, 0], [0, '#1b1d1a', .62, .05, .62, 0, 1.86, 0, 'cil'], [0, '#1b1d1a', .34, .2, .34, 0, 1.96, 0, 'cil'], [0, '#23482a', .06, .34, .16, -.2, 2.08, -.05], [4, '#2b1c10', .07, .07, 1.15, .37, .85, .3], ...occhi('#c8ff7a')]),
  guastatore: corpo([...base('#d8d2bd', '#5a4a34', Z, 1.05), [0, '#6b4323', .5, .66, .42, 0, 1.2, -.34, 'cil'], [0, '#ff5a1f', .1, .22, .1, 0, 1.62, -.34], [0, '#7a5b34', .6, .5, .08, 0, .82, .2], ...shako('#2a2a2e'), ...occhi('#ff5a2a')]),
  granatiere: corpo([...base('#ece9dc', '#5b7ca3', Z, 1.35), ...bandoliera('#c9c4b0'), [0, '#1c1510', .46, .56, .44, 0, 2.06, 0, 'cil'], [0, '#1c1510', .46, .2, .44, 0, 2.34, 0, 'sfera'], [0, '#d8b64a', .2, .24, .04, 0, 1.98, .23], ...occhi('#ffd24a')]),
  ufficiale: corpo([...base('#f2f0e6', '#7a2230', Z, 1.05), [0, '#e8c14a', .62, .12, .4, 0, .86, 0], [3, '#e8c14a', .24, .07, .24, -.37, 1.5, 0], [4, '#e8c14a', .24, .07, .24, .37, 1.5, 0], [0, '#141416', .8, .2, .22, 0, 1.94, 0], [0, '#3f8a4a', .1, .3, .1, 0, 2.12, .05], [4, '#cfd4da', .05, .05, 1.0, .38, .82, .5], ...occhi('#ff5050')]),
};
MODELLI.nugent = corpo([...base('#f4f2ea', '#a3222b', Z, 1.3), [0, '#c0202c', .2, .86, .5, -.1, 1.14, 0], [0, '#e8c14a', .8, .13, .52, 0, .86, 0], [0, '#111', 1.05, .26, .26, 0, 1.96, 0], [0, '#5bbf62', .16, .5, .16, 0, 2.24, .04], [1, '#e9e2cf', .34, .3, .46, -.18, .15, .05], [4, '#d5dade', .07, .07, 1.4, .5, .82, .6], ...occhi('#ff3030')]);
MODELLI.haynau = corpo([...base('#8f8a80', '#33363c', '#a8a58a', 1.35), [0, '#6e6250', .84, .3, .6, 0, 1.5, -.04], [0, '#4a3f30', .16, .3, .14, -.3, 1.72, -.1], [0, '#4a3f30', .16, .3, .14, .3, 1.72, -.1], [0, '#d9d6cc', .62, .09, .1, 0, 1.6, .2], [0, '#e8c14a', .84, .12, .54, 0, .86, 0], [0, '#d6cfae', .16, .3, .1, -.09, 1.95, 0], [0, '#d6cfae', .16, .3, .1, .09, 1.95, 0], [3, '#1c1a16', .1, .14, .34, -.5, .72, .14], [4, '#1c1a16', .1, .14, .34, .5, .72, .14], ...occhi('#ff1a1a')]);
const S = '#a9c3c9';
const ALLEATI = {
  popolani: corpo([...base('#6b4a35', '#4a4238', S), [0, '#c1272d', .6, .12, .38, 0, .88, 0], [0, '#2b6e3f', .4, .14, .38, 0, 1.86, 0, 'cil'], [4, '#9aa2a8', .06, .06, 1.0, .37, .84, .42], ...occhi('#7ff0ff')]),
  tiragliatori: corpo([...base('#2f4e7a', '#3b3b40', S), [0, '#c1272d', .4, .12, .38, 0, 1.5, 0], [0, '#5a4630', .56, .06, .5, 0, 1.86, 0, 'cil'], [0, '#5a4630', .32, .2, .32, 0, 1.96, 0, 'cil'], [4, '#3a2615', .07, .07, 1.25, .3, .86, .4], ...occhi('#7ff0ff')]),
  curati: corpo([...base('#17171b', '#17171b', S), [0, '#17171b', .6, .7, .4, 0, .52, 0], [0, '#f2f2f2', .16, .07, .1, 0, 1.47, .15], [0, '#d9b84a', .06, .3, .04, 0, 1.18, .19], [0, '#d9b84a', .18, .06, .04, 0, 1.24, .19], [0, '#111', .66, .05, .66, 0, 1.86, 0, 'cil'], [4, '#8a5a2c', .1, .1, .5, .37, .8, .2], ...occhi('#7ff0ff')]),
  speri: corpo([...base('#24406b', '#d8d3c4', S, 1.12), [0, '#ffffff', .1, .84, .42, 0, 1.14, 0], [0, '#1d8a45', .1, .84, .42, -.11, 1.14, 0], [0, '#c1272d', .1, .84, .42, .11, 1.14, 0], [0, '#3a2412', .36, .22, .38, 0, 1.84, -.03, 'sfera'], [0, '#3a2412', .22, .12, .1, 0, 1.55, .13], [4, '#e9edf0', .06, .06, 1.35, .4, .84, .6], ...occhi('#ffffff')]),
};
ALLEATI.volontari = corpo([...base('#d9662b', '#2f3a52', '#dba884'), [0, '#e9e36a', .58, .08, .36, 0, 1.2, 0], [0, '#e8c21c', .4, .2, .42, 0, 1.88, 0, 'sfera'], [4, '#3a2615', .07, .07, 1.1, .3, .86, .4], [0, '#111', .05, .05, .04, -.07, 1.69, .165], [0, '#111', .05, .05, .04, .07, 1.69, .165]]);
// Bresciani di oggi: chi col mattarello, chi con la sporta, chi con la sciarpa della squadra
const P = ['#e0b08e', '#c98f64', '#8a5a3c', '#edc4a6'], occhi2 = [[0, '#111', .05, .05, .04, -.07, 1.69, .165], [0, '#111', .05, .05, .04, .07, 1.69, .165]], chioma = (c, s = 0) => [[0, c, .37, .22, .38, 0, 1.79, -.03, 'sfera'], ...(s ? [[0, c, .36, .4, .14, 0, 1.6, -.14]] : [])];
const CIVILI = [
  corpo([...base('#f3efe6', '#3a4a6a', P[0]), [0, '#f7f7f2', .5, .7, .06, 0, .95, .19], [0, '#fff', .34, .26, .34, 0, 1.98, 0, 'cil'], [4, '#b98a4e', .1, .1, .75, .37, .85, .35], ...occhi2]),
  corpo([...base('#7a2f5a', '#2c2c34', P[3]), ...chioma('#b9b4ac'), [0, '#7a2f5a', .54, .5, .4, 0, .66, 0], [3, '#e9d24a', .12, .36, .3, -.42, .58, .06], ...occhi2]),
  corpo([...base('#2d6fb8', '#2b2f3a', P[1]), ...chioma('#1b1410'), [0, '#fff', .42, .13, .4, 0, 1.46, 0], [0, '#1c62b7', .12, .5, .08, .1, 1.2, .2], ...occhi2]),
  corpo([...base('#4f7a4a', '#6b5a48', P[2]), ...chioma('#17120e', 1), [0, '#c9763a', .4, .5, .22, 0, 1.18, -.26], ...occhi2]),
];
const COST = costumi({ corpo, base, occhi, Z, S }); Object.assign(ALLEATI, COST.amici);
function eroe(v) {
  const L = v.grosso ? 1.28 : 1, p = base(v.giacca, v.gambe, v.pelle, L); p.push([0, v.maglia, .2 * L, .62, .36 * L, 0, 1.16, .01], [0, v.capelli, .36, .2, .37, 0, 1.8, -.03, 'sfera'], [0, v.capelli, .34, .26, .12, 0, 1.72, -.14], [0, '#1a1a1a', .05, .05, .04, -.07, 1.69, .165], [0, '#1a1a1a', .05, .05, .04, .07, 1.69, .165], [4, '#22252a', .09, .13, .75, .37 * L, .82, .32]);
  if (v.lunghi) p.push([0, v.capelli, .42, .42, .16, 0, 1.6, -.13], [0, v.capelli, .1, .36, .2, -.17, 1.62, -.02], [0, v.capelli, .1, .36, .2, .17, 1.62, -.02]);
  if (v.ricci) for (let i = 0; i < 9; i++) p.push([0, v.capelli, .15, .15, .15, (i % 3 - 1) * .11, 1.84 - Math.floor(i / 3) * .1, -.06 - Math.floor(i / 3) * .08, 'sfera']);
  if (v.fascia) p.push([0, '#1d8a45', .07, .8, .38, -.09, 1.15, 0], [0, '#fff', .07, .8, .385, -.02, 1.15, 0], [0, '#c1272d', .07, .8, .38, .05, 1.15, 0]);
  if (v.aureola) p.push([0, '#ffd85a', .7, .7, .7, 0, 2.1, -.03, 'anello']);
  return corpo(p);
}
const matAttore = sagoma => { // sagoma = colore pieno, visibile solo dove il personaggio è nascosto da un muro
  const m = sagoma ? new T.MeshBasicMaterial({ color: sagoma, depthFunc: T.GreaterDepth, depthWrite: false, fog: false }) : new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aParte; attribute vec4 iAnim; attribute float iZomb; varying float vLampo;
      mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vLampo=iAnim.w;
        float o=sin(iAnim.x), a=0., piv=.82;
        if(aParte>.5&&aParte<1.5) a=o*iAnim.y; else if(aParte>1.5&&aParte<2.5) a=-o*iAnim.y;
        else if(aParte>2.5){ piv=1.45; float d=aParte<3.5?1.:-1.; a=mix(-o*d*iAnim.y*.7,-1.25+.25*sin(iAnim.x*.5+d),iZomb)-iAnim.z*1.1; if(iZomb<.5&&aParte>3.5) a=min(a,-.05)-.0; }
        if(aParte>.5){ transformed.y-=piv; transformed=rx(a)*transformed; transformed.y+=piv; }
        else { float t=iZomb*(.14+.06*sin(iAnim.x*.5)); transformed=rx(-t)*transformed; transformed.x+=iZomb*.06*sin(iAnim.x*.5)*transformed.y; }`);
    if (!sagoma) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLampo;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.85,.7)*max(vLampo,0.)*.9+vec3(.12,.42,.62)*max(-vLampo,0.);');
  };
  return m;
};
const MAT = matAttore(), SAG = { nemico: matAttore('#c8321e'), amico: matAttore('#2f9fd6'), civile: matAttore('#e8c23a'), eroe: matAttore('#ffffff') };
class Folla { // un solo disegno per centinaia di personaggi dello stesso tipo
  constructor(geo, max, scena, zombi, sag) { this.g = geo.clone(); this.an = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); this.g.setAttribute('iAnim', this.an); this.g.setAttribute('iZomb', new T.InstancedBufferAttribute(new Float32Array(max).fill(zombi), 1)); this.m = new T.InstancedMesh(this.g, MAT, max); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false; this.max = max; this.n = 0; this.m.renderOrder = 2; scena.add(this.m);
    const o = this.o = new T.InstancedMesh(this.g, SAG[sag], 1); o.instanceMatrix = this.m.instanceMatrix; o.frustumCulled = false; o.renderOrder = 1; this.m.add(o); }
  inizio() { this.n = 0; }
  metti(x, y, z, a, s, fase, passo, att, lampo, cade = 0) { if (this.n >= this.max) return; O.position.set(x, y, z); O.rotation.set(-cade, a, 0, 'YXZ'); O.scale.setScalar(s); O.updateMatrix(); this.m.setMatrixAt(this.n, O.matrix); this.an.setXYZW(this.n++, fase, passo, att, lampo); }
  fine() { this.m.count = this.o.count = this.n; this.m.instanceMatrix.needsUpdate = true; this.an.needsUpdate = true; }
}
const O = new T.Object3D(), SCALA = { granatiere: 1.18, nugent: 1.5, haynau: 1.65, ufficiale: 1.05, speri: 1.2 };

const sfumato = g => { const p = g.attributes.position, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (1 - p.getY(i) / 9) ** 1.6; C.set([k, .72 * k, .3 * k], i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); return g; };
const VESTI = { austriaci: { m: MODELLI, scala: SCALA }, ...COST.vesti };
export class Attori {
  constructor(scena, mondo) {
    this.s = scena; this.w = mondo; this.f = {}; this.vesti('austriaci'); this.f.asino = new Folla(COST.asino, 1, scena, 0, 'amico'); for (const k in ALLEATI) this.f[k] = new Folla(ALLEATI[k], 80, scena, 0, 'amico'); CIVILI.forEach((g, i) => { this.f['civ' + i] = new Folla(g, 90, scena, 0, 'civile'); });
    this.morti = []; this.barr = new Map(); this.band = []; this.cas = new Map(); this.eroe = null;
    this.bar = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, transparent: true }), 400); this.bar.frustumCulled = false; this.bar.renderOrder = 9; scena.add(this.bar);
    // particelle: un unico insieme di punti riciclato
    const N = this.N = 1600, g = this.pg = new T.BufferGeometry(); this.pp = new Float32Array(N * 3).fill(-999); this.pc = new Float32Array(N * 4); this.ps = new Float32Array(N); this.pv = new Float32Array(N * 5); this.pi = 0;
    g.setAttribute('position', new T.BufferAttribute(this.pp, 3)); g.setAttribute('aCol', new T.BufferAttribute(this.pc, 4)); g.setAttribute('aS', new T.BufferAttribute(this.ps, 1));
    const P = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 900 } }, vertexShader: 'attribute vec4 aCol; attribute float aS; varying vec4 c; uniform float k; void main(){ c=aCol; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=aS*k/-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.25,d)); }' })); P.frustumCulled = false; this.punti = P; scena.add(P);
    // traccianti
    this.L = 160; this.lp = new Float32Array(this.L * 6).fill(-999); this.lc = new Float32Array(this.L * 6); this.lt = new Float32Array(this.L); this.li = 0; const lg = this.lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(this.lp, 3)); lg.setAttribute('color', new T.BufferAttribute(this.lc, 3));
    const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); ln.frustumCulled = false; scena.add(ln);
    this.cerchi = []; const cg = new T.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), cd = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    for (let i = 0; i < 14; i++) { const a = new T.Mesh(cg, new T.MeshBasicMaterial({ color: '#ff3a1a', transparent: true, depthTest: false })), b = new T.Mesh(cd, new T.MeshBasicMaterial({ color: '#ff3a1a', transparent: true, opacity: .25, depthTest: false })); a.visible = b.visible = false; a.renderOrder = b.renderOrder = 3; scena.add(a, b); this.cerchi.push([a, b]); }
    const palla = new T.MeshLambertMaterial({ color: '#1a1a1a' }); this.palle = Array.from({ length: 20 }, () => { const m = new T.Mesh(new T.SphereGeometry(.4, 8, 6), palla); m.visible = false; m.castShadow = true; scena.add(m); return m; });
    { // la prossima casa: colonna di luce, cerchio a terra e pacco che gira
      const G = this.faro = new T.Group(), L = (g, c, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; G.add(m); return m; }; L(sfumato(new T.CylinderGeometry(1.7, 2.1, 9, 24, 6, true).translate(0, 4.5, 0)), '#ffffff', .38).material.vertexColors = true; L(new T.RingGeometry(2.6, 3.2, 40).rotateX(-Math.PI / 2).translate(0, .15, 0), '#e8a83a', .55).material.depthTest = false;
      const p = new T.Mesh(corpo([[0, '#d9362b', 1, 1, 1, 0, 0, 0], [0, '#ffe08a', 1.04, 1.04, .2, 0, 0, 0], [0, '#ffe08a', .2, 1.04, 1.04, 0, 0, 0], [0, '#ffe08a', .5, .2, .2, 0, .58, 0]]), new T.MeshBasicMaterial({ vertexColors: true })); G.add(p); G.visible = false; scena.add(G);
    }
    this.scudo = new T.Mesh(new T.CircleGeometry(11, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })); this.scudo.visible = false; this.scudo.renderOrder = 3; scena.add(this.scudo);
    this.fant = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#6fd3ff', transparent: true, opacity: .4, depthTest: false })); this.fant.renderOrder = 4; this.fant.visible = false; scena.add(this.fant);
    this.fendente = new T.Mesh(new T.RingGeometry(1, 2.7, 20, 1, -1.15, 2.3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2 + Math.PI), new T.MeshBasicMaterial({ color: '#fff', transparent: true, side: T.DoubleSide, depthWrite: false })); this.fendente.visible = false; scena.add(this.fendente);
  }
  // Cambia d'abito gli zombie: un guardaroba per scenario
  vesti(id) {
    if (this.abito === id) return; for (const k of this.tipi || []) { this.s.remove(this.f[k].m); this.f[k].m.dispose(); this.f[k].g.dispose(); delete this.f[k]; } this.abito = id; const V = VESTI[id]; this.scala = { ...V.scala, speri: 1.2, brigida: 1.2, avogadro: 1.2, gambara: 1.2 }; this.tipi = Object.keys(V.m);
    for (const k of this.tipi) this.f[k] = new Folla(V.m[k], k === 'nugent' || k === 'haynau' ? 4 : k === 'mangano' ? 24 : 460, this.s, k === 'mangano' ? 0 : 1, 'nemico');
  }
  // Bandiera del nemico, a due fasce
  stendardo([a, b]) { const c = this.tx.au.image, k = c.getContext('2d'); k.fillStyle = a; k.fillRect(0, 0, 96, 32); k.fillStyle = b; k.fillRect(0, 32, 96, 32); this.tx.au.needsUpdate = true; }
  scegliEroe(p) { if (this.eroe) this.s.remove(this.eroe.m); this.eroe = new Folla(eroe(p.veste), 1, this.s, 0, 'eroe'); this.sEroe = p.veste.grosso ? 1.08 : 1; }
  pulisci() { for (const b of this.barr.values()) this.s.remove(b.o); this.barr.clear(); for (const c of this.cas.values()) this.s.remove(c); this.cas.clear(); this.morti.length = 0; }
  spruzza(x, y, z, n, col, { v = 4, su = 3, s = .25, t = .6, g = 9, a = 1 } = {}) { const c = new T.Color(col); for (let k = 0; k < n; k++) { const i = this.pi = (this.pi + 1) % this.N, q = Math.random() * 6.28, r = Math.random() * v; this.pp.set([x, y, z], i * 3); this.pv.set([Math.cos(q) * r, Math.random() * su, Math.sin(q) * r, t * (.6 + Math.random() * .8), g], i * 5); const l = .7 + Math.random() * .5; this.pc.set([c.r * l, c.g * l, c.b * l, a], i * 4); this.ps[i] = s * (.6 + Math.random() * .8); } }
  traccia(x, y, z, X, Y, Z, col) { const i = this.li = (this.li + 1) % this.L, c = new T.Color(col); this.lp.set([x, y, z, X, Y, Z], i * 6); this.lc.set([c.r * .3, c.g * .3, c.b * .3, c.r, c.g, c.b], i * 6); this.lt[i] = .09; }
  morte(e) { this.morti.push({ ...e, t: 0 }); if (this.morti.length > 140) this.morti.shift(); const y = this.w.quota(e.x, e.z); this.spruzza(e.x, y + 1.1, e.z, 9, '#5f7a2a', { v: 3.5, su: 3.5, s: .22 }); }
  barricata(b) {
    this.via(b.id); const p = [], R = k => hash(b.id * 97 + k), agg = (col, sx, sy, sz, s, y, d, a = 0, rx = 0) => { const g = new T.BoxGeometry(sx, sy, sz).toNonIndexed(); g.rotateX(rx); g.rotateY(a); g.translate(s, y, d); const c = new T.Color(col), n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); p.push(g); }, L = b.len + .8; let k = 0;
    if (b.liv === 3) for (let y = 0; y < 5; y++) for (let s = -L / 2 + (y % 2) * .35; s < L / 2; s += .72) for (const d of y < 3 ? [-.35, .35] : [0]) agg(R(++k) > .5 ? '#a8966c' : '#96845c', .7, .3, .46, s, .16 + y * .29, d, (R(k + 9) - .5) * .2);
    else {
      const n = Math.max(3, Math.round(L * 2.2)); for (let i = 0; i < n; i++) { const s = -L / 2 + L * (i + .5) / n, c = ['#6b4526', '#8a6238', '#4e3320', '#a38458', '#7d2a22', '#3f5a4a'][Math.floor(R(++k) * 6)]; agg(c, .5 + R(k + 1) * .9, .35 + R(k + 2) * .8, .5 + R(k + 3) * .6, s, .35 + R(k + 4) * .6, (R(k + 5) - .5) * .7, (R(k + 6) - .5) * 1.4, (R(k + 7) - .5) * .9); if (R(k + 8) > .5) agg('#5a3d22', .07, 1.5, .07, s, .8, .3, 0, (R(k + 9) - .5) * 1.4); }
      if (b.liv === 2) { for (let s = -L / 2 + 1.9; s < L / 2 - 1; s += 4.3) { const c = ['#b8bcc0', '#8c1d1d', '#1f3f6e'][Math.floor(R(++k) * 3)]; agg(c, 3.9, .62, 1.6, s, .75, 0, .08, .12); agg('#1a1e22', 2, .5, 1.4, s, 1.3, 0, .08, .12); } for (let s = -L / 2; s < L / 2; s += .55) agg('#2a2f33', .06, 1.4, .06, s, 1, .95, 0, .25); agg('#2a2f33', L, .07, .07, 0, 1.6, 1.1); }
    }
    const o = new T.Mesh(mergeGeometries(p), new T.MeshLambertMaterial({ vertexColors: true })); o.position.set(b.x, this.w.quota(b.x, b.z), b.z); o.rotation.y = -Math.atan2(b.dz, b.dx); o.castShadow = o.receiveShadow = true; this.s.add(o); this.barr.set(b.id, { o, b });
  }
  via(id) { const b = this.barr.get(id); if (b) { this.s.remove(b.o); b.o.geometry.dispose(); this.barr.delete(id); } }
  bandiere(rioni) {
    const tela = (f) => { const c = document.createElement('canvas'); c.width = 96; c.height = 64; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const bs = tela(c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 96, 64); c.fillStyle = '#1c62b7'; c.fillRect(48, 0, 48, 64); c.beginPath(); c.arc(24, 28, 9, 0, 7); c.fill(); c.fillRect(17, 32, 14, 18); c.fillRect(29, 24, 9, 5); c.fillRect(30, 40, 9, 5); }), au = tela(c => { c.fillStyle = '#151515'; c.fillRect(0, 0, 96, 32); c.fillStyle = '#e8b923'; c.fillRect(0, 32, 96, 32); });
    this.tx = { bs, au }; for (const r of rioni) { const o = new T.Group(), y = this.w.quota(r.x, r.z), asta = new T.Mesh(new T.CylinderGeometry(.07, .1, 7, 8), new T.MeshLambertMaterial({ color: '#3b2a1a' })); asta.position.y = 3.5; asta.castShadow = true; const g = new T.PlaneGeometry(2.6, 1.7, 8, 1); g.translate(1.3, 0, 0); const d = new T.Mesh(g, new T.MeshLambertMaterial({ map: au, side: T.DoubleSide })); d.position.y = 6; d.castShadow = true; const b = new T.Mesh(new T.CylinderGeometry(1, 1.3, .5, 10), new T.MeshLambertMaterial({ color: '#cfc7b4' })), an = new T.Mesh(new T.RingGeometry(6.6, 7, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .35, depthTest: false })); an.position.y = .1; an.renderOrder = 2; o.add(asta, d, b, an); o.position.set(r.x, y, r.z); this.s.add(o); this.band.push({ o, d, an, g }); }
  }
  // Fermate e stazioni da cui i civili se ne vanno
  vie(uscite) {
    this.fer = uscite.map(u => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; const k = c.getContext('2d'); k.fillStyle = u.sigla === 'M' ? '#c8102e' : '#1c62b7'; k.fillRect(0, 0, 128, 128); k.fillStyle = '#fff'; k.font = `bold ${u.sigla.length > 1 ? 54 : 100}px sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(u.sigla, 64, 70);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const o = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(.09, .09, 5, 8), new T.MeshLambertMaterial({ color: '#30343a' })), s = new T.Mesh(new T.BoxGeometry(1.7, 1.7, .16), new T.MeshLambertMaterial({ map: tx, emissive: '#fff', emissiveMap: tx, emissiveIntensity: .35 })), an = new T.Mesh(new T.RingGeometry(4.4, 5, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthTest: false }));
      p.position.y = 2.5; s.position.y = 5; s.rotation.x = -.5; an.position.y = .12; an.renderOrder = 2; p.castShadow = s.castShadow = true; o.add(p, s, an); o.position.set(u.x, this.w.quota(u.x, u.z), u.z); this.s.add(o); return { an, s };
    });
  }
  aggiorna(sim, dt, cam, t) {
    const q = (x, z) => this.w.quota(x, z), g = sim.g; let nb = 0; const BAR = (x, y, z, w, k, col) => { if (nb > 396) return; O.quaternion.copy(cam.quaternion); O.position.set(x, y, z); O.scale.set(w + .1, .2, 1); O.updateMatrix(); this.bar.setMatrixAt(nb, O.matrix); this.bar.setColorAt(nb++, CN); O.position.x -= w * (1 - k) / 2; O.scale.set(w * k, .12, 1); O.updateMatrix(); this.bar.setMatrixAt(nb, O.matrix); this.bar.setColorAt(nb++, CB.set(col)); };
    for (const k in this.f) this.f[k].inizio();
    for (const n of sim.nemici) { n.fase = (n.fase ?? n.k * 9) + dt * (1.5 + n.v * 2.4); const s = (this.scala[n.tipo] || 1) * (.94 + n.k * .12), y = q(n.rx, n.rz); this.f[n.tipo].metti(n.rx, y, n.rz, n.a, s, n.fase, Math.min(.75, n.v * .16), n.att, Math.max(0, 1 - (sim.t - n.colpito) * 9)); if (n.hp < n.max && n.max > 100) BAR(n.rx, y + (n.tipo === 'mangano' ? 4.2 : 2.7) * s, n.rz, n.max > 1000 ? 3 : 1.1, Math.max(0, n.hp / n.max), '#e2452c'); }
    for (const a of sim.alleati) { a.fase = (a.fase ?? a.i) + dt * (1 + a.v * 2); const y = q(a.rx, a.rz); this.f[a.b.tipo.id].metti(a.rx, y - a.sorge * 1.9, a.rz, a.a, this.scala[a.b.tipo.id] || 1, a.fase, Math.min(.7, a.v * .13), a.att, -.35); if (a.hp < a.max) BAR(a.rx, y + 2.5, a.rz, 1, Math.max(0, a.hp / a.max), '#4fc3e8'); }
    for (const c of sim.civ) { if (c.stato === 'assediati') continue; c.fase = (c.fase ?? c.k * 9) + dt * (1 + c.v * 2); const y = q(c.rx, c.rz); this.f['civ' + c.id % 4].metti(c.rx, y, c.rz, c.a, .93 + c.k * .12, c.fase, Math.min(.75, c.v * .12), c.paura ? .9 : c.att, sim.t - c.colpito < .12 ? .8 : 0); if (c.hp < c.max) BAR(c.rx, y + 2.3, c.rz, .9, Math.max(0, c.hp / c.max), '#e8c23a'); }
    sim.uscite.forEach((u, i) => { const f = this.fer[i], ok = u.r.preso && u.salvi < u.posti; f.an.material.color.set(ok ? '#4be08a' : '#8a8a8a'); f.an.material.opacity = ok ? .55 + .3 * Math.sin(t * 4) : .25; });
    const A = sim.asino, C = A?.casa; this.faro.visible = !!C && A.stato !== 'fuga'; if (this.faro.visible) { this.faro.position.set(C.x, q(C.x, C.z), C.z); this.faro.children[1].scale.setScalar(1 + .12 * Math.sin(t * 4)); this.faro.children[2].rotation.y = t; this.faro.children[2].position.y = 3.4 + Math.sin(t * 2) * .3; }
    if (A && A.stato !== 'fuga') { this.fa = (this.fa || 0) + dt * A.v * 1.5; const y = q(A.rx, A.rz); this.f.asino.metti(A.rx, y, A.rz, A.a, 1.5, this.fa, Math.min(.6, A.v * .11), 0, sim.t - A.colpito < .12 ? .8 : 0); BAR(A.rx, y + 3.4, A.rz, 2.2, A.hp / A.max, A.hp < A.max * .4 ? '#ff6a4a' : '#7be0a0'); }
    this.morti = this.morti.filter(m => (m.t += dt) < 5); for (const m of this.morti) this.f[m.tipo]?.metti(m.x, q(m.x, m.z) + .12 - Math.max(0, m.t - 3.5) * .5, m.z, m.a, this.scala[m.tipo] || 1, 1, .3, 0, 0, Math.min(1.5, m.t * 6));
    for (const k in this.f) this.f[k].fine();
    const gy = q(g.rx, g.rz), v = Math.hypot(g.vx, g.vz); this.fe = (this.fe || 0) + dt * v * 1.25; this.eroe.inizio(); this.eroe.metti(g.rx, gy, g.rz, g.a, this.sEroe * 1.06, this.fe, Math.min(.85, v * .08), g.morto ? 0 : .95, sim.t - g.colpito < .12 ? .8 : 0, g.morto ? 1.5 : 0); this.eroe.fine();
    this.scudo.visible = g.dote > 0; if (g.dote > 0) { this.scudo.position.set(g.rx, gy + .15, g.rz); this.scudo.scale.setScalar(sim.idP === 'faustino' ? 1 : .25); this.scudo.material.color.set({ juan: '#ff7a3a', faustino: '#ffe9a0', golosone: '#ff8a4a' }[sim.idP] || '#fff'); }
    for (const { o, b } of this.barr.values()) { const k = Math.max(0, b.hp / b.max); o.material.color.setScalar(.45 + .55 * k); o.scale.y = .55 + .45 * k; o.position.x = b.x + (sim.t - b.colpita < .15 ? (Math.random() - .5) * .12 : 0); if (k < .995) BAR(b.x, o.position.y + 2.5, b.z, 2.6, k, k > .5 ? '#e8c14a' : '#e2452c'); }
    this.bar.count = nb; this.bar.instanceMatrix.needsUpdate = true; if (this.bar.instanceColor) this.bar.instanceColor.needsUpdate = true;
    sim.rioni.forEach((r, i) => { const b = this.band[i], m = r.preso ? this.tx.bs : this.tx.au; if (b.d.material.map !== m) { b.d.material.map = m; b.d.material.needsUpdate = true; } b.d.position.y = r.preso ? 6 : 2 + 4 * (1 - r.alzata / 2); b.an.material.color.set(r.preso ? '#7fc4ff' : sim.inFronte(r) ? '#ff5a2a' : '#8a8a8a'); if (r.preso && r.hp < r.max) BAR(r.x, b.o.position.y + 7.8, r.z, 3, r.hp / r.max, '#7fc4ff'); if (Math.abs(r.x - g.x) < 60) { const p = b.g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(t * 5 - p.getX(k) * 2.2 + i) * .13 * p.getX(k)); p.needsUpdate = true; } });
    // casse e piatti
    const vive = new Set(sim.casse); for (const [c, o] of this.cas) if (!vive.has(c)) { this.s.remove(o); this.cas.delete(c); }
    for (const c of sim.casse) { let o = this.cas.get(c); if (!o) { const col = { materiali: '#a8743a', munizioni: '#4a5a3a', memoria: '#e9e0c4', piatto: '#ffffff', carro: '#6b4a2c' }[c.tipo]; o = new T.Group(); const M = (geo, k, y) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: k, emissive: k, emissiveIntensity: .35 })); m.position.y = y; m.castShadow = true; o.add(m); }; if (c.tipo === 'fieno') { M(new T.CylinderGeometry(.6, .6, 1.1, 14).rotateZ(Math.PI / 2), '#e0b83a', 0); M(new T.CylinderGeometry(.62, .62, .1, 14).rotateZ(Math.PI / 2), '#8a5a20', 0); } else if (c.tipo === 'piatto') { M(new T.CylinderGeometry(.8, .5, .14, 20), '#f7f5ee', 0); M(new T.SphereGeometry(.5, 12, 6, 0, 6.3, 0, 1.5), ['#e9c96a', '#8a4a22', '#ff7a2a', '#7a4a2a', '#f0c040', '#d9a860'][c.piatto], .05); } else { if (c.tipo === 'carro') o.scale.setScalar(1.9); M(new T.BoxGeometry(1.1, .8, .8), col, 0); M(new T.BoxGeometry(1.16, .1, .86), '#e8c14a', .2); } o.position.set(c.x, 0, c.z); this.s.add(o); this.cas.set(c, o); } o.position.y = q(c.x, c.z) + .8 + Math.sin(t * 3 + c.x) * .15; o.rotation.y = t * 1.4; }
    this.cerchi.forEach(([a, b], i) => { const m = sim.bombe[i]; a.visible = b.visible = !!m; if (m) { const y = q(m.x, m.z) + .12, k = 1 - m.t / 2.4; a.position.set(m.x, y, m.z); b.position.copy(a.position); a.scale.setScalar(m.r); b.scale.setScalar(m.r * k); } });
    let ip = 0; for (const m of sim.bombe) if (ip < 10) { const o = this.palle[ip++]; o.visible = true; o.scale.setScalar(1.3); o.position.set(m.x + m.t * 4, q(m.x, m.z) + m.t * 26, m.z - m.t * 12); }
    for (const b of sim.granate) if (ip < 20) { const o = this.palle[ip++], k = b.t / b.T; o.visible = true; o.scale.setScalar(.6); const X = b.x0 + (b.x - b.x0) * k, Z = b.z0 + (b.z - b.z0) * k; o.position.set(X, q(X, Z) + 1.3 + Math.sin(k * 3.14) * 3.4 - k, Z); } while (ip < 20) this.palle[ip++].visible = false;
    if (this.fendente.visible && (this.tf -= dt) <= 0) this.fendente.visible = false; if (this.fendente.visible) this.fendente.material.opacity = this.tf * 4;
    for (let i = 0; i < this.N; i++) { const j = i * 5; if (this.pv[j + 3] <= 0) continue; this.pv[j + 3] -= dt; if (this.pv[j + 3] <= 0) { this.pp[i * 3 + 1] = -999; continue; } this.pv[j + 1] -= this.pv[j + 4] * dt; this.pp[i * 3] += this.pv[j] * dt; this.pp[i * 3 + 1] += this.pv[j + 1] * dt; this.pp[i * 3 + 2] += this.pv[j + 2] * dt; this.pc[i * 4 + 3] = Math.min(1, this.pv[j + 3] * 2.5) * .9; }
    for (const a of ['position', 'aCol', 'aS']) this.pg.attributes[a].needsUpdate = true;
    for (let i = 0; i < this.L; i++) if (this.lt[i] > 0 && (this.lt[i] -= dt) <= 0) this.lp.fill(-999, i * 6, i * 6 + 6); this.lg.attributes.position.needsUpdate = this.lg.attributes.color.needsUpdate = true;
  }
  taglio(x, z, a) { this.fendente.visible = true; this.tf = .16; this.fendente.position.set(x, this.w.quota(x, z) + 1.1, z); this.fendente.rotation.y = a; }
}
const CN = new T.Color('#1a1512'), CB = new T.Color();
