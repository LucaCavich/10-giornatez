// Personaggi, zombie, bandiere, barricate ed effetti.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash } from './mondo.js?mye31681';
import { POTERI } from './poteri.js?mye31681';
import { costumi } from './modelli.js?mye31681';
import { DIFESE, PERSONAGGI } from './regole.js?mye31681';
import { RELIQUIA } from './reliquie.js?mye31681';

// Un corpo è un elenco di pezzi [parte, colore, sx, sy, sz, x, y, z, forma, fino]. parte: 0 busto, 1-2 gambe, 3-4 braccia.
// "fino" = si vede solo col dettaglio alto. Da qui il montaggio ricava ginocchia, gomiti e ciò che sta in mano (lo anima lo shader).
export const corpo = (pezzi, rigido = false) => ({ pezzi, rigido });
let LIV = 1; // 0 omini semplici, 1 dettagliati
const FORME = {
  gonna: () => new T.CylinderGeometry(.3, .5, 1, 14, 1), sfera: d => new T.SphereGeometry(.5, d ? 12 : 7, d ? 9 : 5), cil: d => new T.CylinderGeometry(.5, .5, 1, d ? 12 : 7), anello: () => new T.TorusGeometry(.42, .06, 6, 20).rotateX(Math.PI / 2),
  arto: d => d ? new T.CapsuleGeometry(.5, 1, 3, 8).scale(1, .5, 1) : new T.BoxGeometry(.9, 1, .9), tor: d => { if (!d) return new T.BoxGeometry(1, 1, 1); const g = new T.CylinderGeometry(.5, .43, 1, 12, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > .4 ? .82 : y > .1 ? 1.06 : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; },
};
export function monta({ pezzi, rigido }, liv = LIV) {
  const gs = pezzi.filter(p => liv || !p[9]).map(p => {
    const [parte, col, sx, sy, sz, x, y, z, forma] = p; let q = parte; if (rigido) q = parte && parte + 10; else if (parte === 1 || parte === 2) { if (y < .43) q += 4; } else if (parte > 2) { if (p.b) { if (y < 1.13) q += 4; } else if (y < 1.15 || z > .25) q += 6; }
    let g = (FORME[forma] || (() => new T.BoxGeometry(1, 1, 1)))(liv); if (g.index) g = g.toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); const n = g.attributes.position.count, c = new T.Color(col), C = new Float32Array(n * 3), P = new Float32Array(n).fill(q);
    for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aParte', new T.BufferAttribute(P, 1)); g.deleteAttribute('uv'); return g;
  });
  return mergeGeometries(gs);
}
// Il cappello di Natale: sopra a qualunque cosa ci sia già in testa, così i tipi di zombie si riconoscono ancora
let FESTA = false; FORME.cono = d => new T.ConeGeometry(.5, 1, d ? 12 : 7);
const incappella = c => { const testa = c.rigido ? [] : c.pezzi.filter(p => p[0] === 0 && Math.abs(p[5]) < .12 && Math.abs(p[7]) < .14 && p[6] > 1.6 && p[2] > .2 && p[8] !== 'anello'); if (!testa.length) return c; const y = Math.max(1.86, ...testa.map(p => p[6] + p[3] / 2 - .05)), R = '#c4161c', B_ = '#f6f4ee'; return { ...c, pezzi: [...c.pezzi, [0, B_, .47, .11, .47, 0, y, -.01, 'cil'], [0, R, .41, .34, .41, 0, y + .2, -.01, 'cono'], [0, R, .2, .15, .24, .06, y + .31, -.07, 'sfera'], [0, R, .13, .2, .15, .13, y + .24, -.15, 'sfera'], [0, B_, .15, .15, .15, .17, y + .12, -.2, 'sfera']] }; };
const scuro = (c, k = .72) => '#' + new T.Color(c).multiplyScalar(k).getHexString(), B = p => Object.assign(p, { b: 1 });
const base = (giacca, gambe, pelle, L = 1) => {
  const p = [[0, gambe, .47 * L, .2, .33 * L, 0, .87, 0, 'cil'], [0, giacca, .58 * L, .64, .37 * L, 0, 1.17, 0, 'tor'], [0, '#2a1d12', .5 * L, .07, .345 * L, 0, .9, 0, 'cil', 1], [0, '#b89a4a', .09, .07, .03, 0, .9, .175 * L, 0, 1], [0, scuro(giacca), .3 * L, .09, .3 * L, 0, 1.47, 0, 'cil', 1],
    [0, pelle, .17, .16, .17, 0, 1.51, 0, 'cil'], [0, pelle, .31, .37, .34, 0, 1.7, 0, 'sfera'], [0, pelle, .23, .17, .25, 0, 1.58, .035, 'sfera', 1], [0, scuro(pelle, .9), .055, .09, .08, 0, 1.67, .175, 0, 1], [0, scuro(pelle, .8), .11, .03, .04, 0, 1.578, .152, 0, 1], [0, scuro(pelle, .7), .24, .035, .05, 0, 1.742, .15, 0, 1]];
  for (const [l, a] of [[-1, 1], [1, 2]]) p.push([a, gambe, .23 * L, .46, .27, .135 * L * l, .62, 0, 'arto'], [a, scuro(gambe, .86), .18 * L, .42, .21, .14 * L * l, .27, 0, 'arto'], [a, '#17140f', .2 * L, .26, .24, .14 * L * l, .2, 0, 'cil'], [a, '#17140f', .18 * L, .13, .36, .14 * L * l, .07, .07, 0],
    B([a + 2, giacca, .23, .22, .25, .34 * L * l, 1.41, 0, 'sfera', 1]), B([a + 2, giacca, .175, .36, .2, .37 * L * l, 1.29, 0, 'arto']), B([a + 2, giacca, .145, .34, .17, .37 * L * l, .99, 0, 'arto']), B([a + 2, scuro(giacca, .7), .165, .07, .185, .37 * L * l, .89, 0, 'cil', 1]), B([a + 2, pelle, .11, .17, .15, .37 * L * l, .8, .005, 'sfera']), B([a + 2, pelle, .045, .1, .06, (.37 * L - .06) * l, .82, .05, 0, 1]), [0, pelle, .05, .09, .07, .165 * l, 1.69, -.01, 'sfera', 1]);
  return p;
};
const Z = '#8fa07a', occhi = c => [-1, 1].flatMap(l => [[0, '#1c1712', .1, .08, .03, .072 * l, 1.7, .155, 0, 1], [0, c, .06, .05, .04, .072 * l, 1.7, .165]]);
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
  const L = v.largo || (v.grosso ? 1.28 : 1), p = base(v.giacca, v.gambe, v.pelle, L); p.push([0, v.maglia, .2 * L, .62, .36 * L, 0, 1.16, .01], ...(v.rasato ? [] : [[0, v.capelli, .36, .2, .37, 0, 1.8, -.03, 'sfera'], [0, v.capelli, .34, .26, .12, 0, 1.72, -.14]]), [0, '#1a1a1a', .05, .05, .04, -.07, 1.69, .165], [0, '#1a1a1a', .05, .05, .04, .07, 1.69, .165]); if (!v.disarmato) p.push([4, '#22252a', .09, .13, .75, .37 * L, .82, .32]);
  if (v.coppola) p.push([0, v.coppola, .43, .17, .46, 0, 1.9, -.01, 'sfera'], [0, scuro(v.coppola, .8), .27, .035, .17, 0, 1.865, .2], [0, v.capelli, .17, .05, .05, 0, 1.605, .17], [0, v.capelli, .1, .03, .04, -.075, 1.76, .165], [0, v.capelli, .1, .03, .04, .075, 1.76, .165]); // il nonno dei reel
  if (v.lunghi) p.push([0, v.capelli, .42, .42, .16, 0, 1.6, -.13], [0, v.capelli, .1, .36, .2, -.17, 1.62, -.02], [0, v.capelli, .1, .36, .2, .17, 1.62, -.02]);
  if (v.ricci) for (let i = 0; i < 9; i++) p.push([0, v.capelli, .15, .15, .15, (i % 3 - 1) * .11, 1.84 - Math.floor(i / 3) * .1, -.06 - Math.floor(i / 3) * .08, 'sfera']);
  if (v.fascia) p.push([0, '#1d8a45', .07, .8, .38, -.09, 1.15, 0], [0, '#fff', .07, .8, .385, -.02, 1.15, 0], [0, '#c1272d', .07, .8, .38, .05, 1.15, 0]);
  p.push([0, scuro(v.giacca, .8), .05, .6, .385 * L, -.13 * L, 1.16, .012, 0, 1], [0, scuro(v.giacca, .8), .05, .6, .385 * L, .13 * L, 1.16, .012, 0, 1], [0, scuro(v.capelli, .8), .07, .02, .03, -.07, 1.755, .165, 0, 1], [0, scuro(v.capelli, .8), .07, .02, .03, .07, 1.755, .165, 0, 1]); if (!v.disarmato) p.push([4, '#3a3f46', .05, .06, .5, .37 * L, .9, .62], [4, '#3a2615', .07, .16, .1, .37 * L, .75, .12]);
  if (v.pezzi) p.push(...v.pezzi);
  if (v.aureola) p.push([0, '#ffd85a', .7, .7, .7, 0, 2.1, -.03, 'anello']);
  return corpo(p);
}
const matAttore = sagoma => { // sagoma = colore pieno, visibile solo dove il personaggio è nascosto da un muro
  const m = sagoma ? new T.MeshBasicMaterial({ color: sagoma, depthFunc: T.GreaterDepth, depthWrite: false, fog: false }) : new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aParte; attribute vec4 iAnim; attribute float iZomb; varying float vLampo;
      mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
      // iAnim: fase del passo, ampiezza, attacco, lampo. iZomb: 0 vivo, 1 zombie (braccia avanti, busto storto), 2 eroe che imbraccia l'arma
      void posa(inout vec3 p,inout vec3 n){
        float f=iAnim.x,o=sin(f),am=iAnim.y,at=iAnim.z,q=aParte,z=step(.5,iZomb)*step(iZomb,1.5),mi=step(1.5,iZomb),lean=z*(.2+.07*sin(f*.5))+(1.-z)*am*.14; mat3 m;
        if(q>10.5){ float piv=q<12.5?.82:1.45,a; if(q<12.5) a=(q<11.5?o:-o)*am; else { float d=q<13.5?1.:-1.; a=mix(-o*d*am*.7,-1.25+.25*sin(f*.5+d),z)-at*1.1; } m=rx(a); p.y-=piv; p=m*p; p.y+=piv; n=m*n; return; }
        if(q>.5&&(q<2.5||(q>4.5&&q<6.5))){ bool st=q>4.5; float s=mod(q,2.)>.5?1.:-1.,a=s*o*am; if(st){ m=rx(a+am*1.25*max(0.,-s*cos(f))); p.y-=.43; p=m*p+vec3(0.,.82,0.)+rx(a)*vec3(0.,-.39,0.); } else { m=rx(a); p.y-=.82; p=m*p; p.y+=.82; } n=m*n; return; }
        if(q>2.5){ float d=mod(q,2.)>.5?1.:-1.,a1=mix(-o*d*am*.7,-1.12+.2*sin(f*.5+d),z)-at*.9,a2=a1-mix(.25+.5*am,.22+.2*sin(f*.7+d*2.),z)-at*.45; vec3 sp=vec3(0.,1.44,0.),go=sp+rx(a1)*vec3(0.,-.3,0.);
          if(q<4.5){ m=rx(a1); p.y-=1.44; p=m*p+sp; } else if(q<8.5){ m=rx(a2); p.y-=1.14; p=m*p+go; } else { m=rx((1.-mi)*(.06-at*1.1)); p.y-=.82; p=m*p+go+rx(a2)*vec3(0.,-.32,0.); }
          if(mi>.5&&d>0.) p.x+=max(0.,p.z)*.72; n=m*n; }
        m=rx(lean); p.y-=.82; p=m*p; p.y+=.82; n=m*n; p.x+=z*.07*sin(f*.5)*(p.y-.8); p.y+=.05*am*abs(cos(f));
      }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal,posato=position; posa(posato,objectNormal);')
      .replace('#include <begin_vertex>', (sagoma ? 'vec3 nn_=vec3(0.,1.,0.),posato=position; posa(posato,nn_);' : '') + ' vec3 transformed=posato; vLampo=iAnim.w;');
    if (!sagoma) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLampo;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.85,.7)*max(vLampo,0.)*.9+vec3(.12,.42,.62)*max(-vLampo,0.);');
  };
  return m;
};
const MAT = matAttore(), SAG = { nemico: matAttore('#c8321e'), amico: matAttore('#2f9fd6'), civile: matAttore('#e8c23a'), eroe: matAttore('#ffffff') };
class Folla { // un solo disegno per centinaia di personaggi dello stesso tipo
  constructor(geo, max, scena, zombi, sag) { this.di = [geo, max, scena, zombi, sag]; this.g = monta(FESTA ? incappella(geo) : geo); this.an = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); this.g.setAttribute('iAnim', this.an); this.g.setAttribute('iZomb', new T.InstancedBufferAttribute(new Float32Array(max).fill(zombi), 1)); this.m = new T.InstancedMesh(this.g, MAT, max); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false; this.max = max; this.n = 0; this.m.renderOrder = 2; scena.add(this.m);
    const o = this.o = new T.InstancedMesh(this.g, SAG[sag], 1); o.instanceMatrix = this.m.instanceMatrix; o.frustumCulled = false; o.renderOrder = 1; this.m.add(o); }
  inizio() { this.n = 0; }
  metti(x, y, z, a, s, fase, passo, att, lampo, cade = 0) { if (this.n >= this.max) return; O.position.set(x, y, z); O.rotation.set(-cade, a, 0, 'YXZ'); O.scale.setScalar(s); O.updateMatrix(); this.m.setMatrixAt(this.n, O.matrix); this.an.setXYZW(this.n++, fase, passo, att, lampo); }
  fine() { this.m.count = this.o.count = this.n; this.m.instanceMatrix.needsUpdate = true; this.an.needsUpdate = true; }
}
const O = new T.Object3D(), SCALA = { granatiere: 1.18, nugent: 1.5, haynau: 1.65, ufficiale: 1.05, speri: 1.2 };

const sfumato = g => { const p = g.attributes.position, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (1 - p.getY(i) / 9) ** 1.6; C.set([k, .72 * k, .3 * k], i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); return g; };
const gara = (g, m, p, c, x) => eroe({ giacca: g, maglia: m, gambe: '#2a2e38', pelle: p, capelli: c, ...x }), maschera = k => { k.pezzi.push([0, '#17191d', .3, .13, .12, 0, 1.7, .13, 'sfera'], [0, '#7fd0e8', .22, .06, .05, 0, 1.71, .175]); return k; };
COST.vesti.arena = { scala: {}, m: Object.fromEntries([['#e5332a', '#f4f1e8', '#e0b08e', '#2a1a12'], ['#1c62b7', '#f4f1e8', '#c98f64', '#b9b4ac', { lunghi: 1 }], ['#1f9a55', '#f2e6a0', '#8a5a3c', '#17120e', { ricci: 1 }], ['#f2b21b', '#22262e', '#edc4a6', '#7a4a22'], ['#8a3fb0', '#f4f1e8', '#e0b08e', '#17140f', { lunghi: 1 }], ['#f06a1e', '#22262e', '#dba884', '#d9d6cc', { grosso: 1 }]].map((v, i) => ['c' + i, maschera(gara(...v))])) };
const VESTI = { austriaci: { m: MODELLI, scala: SCALA }, ...COST.vesti };
export class Attori {
  constructor(scena, mondo) {
    this.s = scena; this.w = mondo; this.f = {}; this.sopra = []; this.dif = new Map(); this.rel = new Map(); this.eff = 1; this.scudi = []; this.vesti('austriaci'); this.f.asino = new Folla(COST.asino, 1, scena, 0, 'amico'); for (const k in ALLEATI) this.f[k] = new Folla(ALLEATI[k], 80, scena, 0, 'amico'); CIVILI.forEach((g, i) => { this.f['civ' + i] = new Folla(g, 90, scena, 0, 'civile'); });
    this.morti = []; this.barr = new Map(); this.band = []; this.cas = new Map(); this.eroe = null;
    this.bar = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, transparent: true }), 400); this.bar.frustumCulled = false; this.bar.renderOrder = 9; scena.add(this.bar);
    // particelle: un unico insieme di punti riciclato
    const N = this.N = 3000, g = this.pg = new T.BufferGeometry(); this.pp = new Float32Array(N * 3).fill(-999); this.pc = new Float32Array(N * 4); this.ps = new Float32Array(N); this.pv = new Float32Array(N * 5); this.pi = 0;
    g.setAttribute('position', new T.BufferAttribute(this.pp, 3)); g.setAttribute('aCol', new T.BufferAttribute(this.pc, 4)); g.setAttribute('aS', new T.BufferAttribute(this.ps, 1));
    const P = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 900 } }, vertexShader: 'attribute vec4 aCol; attribute float aS; varying vec4 c; uniform float k; void main(){ c=aCol; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=aS*k/-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.25,d)); }' })); P.frustumCulled = false; this.punti = P; scena.add(P);
    // traccianti
    this.L = 160; this.lp = new Float32Array(this.L * 6).fill(-999); this.lc = new Float32Array(this.L * 6); this.lt = new Float32Array(this.L); this.li = 0; const lg = this.lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(this.lp, 3)); lg.setAttribute('color', new T.BufferAttribute(this.lc, 3));
    const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); ln.frustumCulled = false; scena.add(ln);
    this.cerchi = []; const cg = new T.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), cd = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    for (let i = 0; i < 14; i++) { const a = new T.Mesh(cg, new T.MeshBasicMaterial({ color: '#ff3a1a', transparent: true, depthTest: false })), b = new T.Mesh(cd, new T.MeshBasicMaterial({ color: '#ff3a1a', transparent: true, opacity: .25, depthTest: false })); a.visible = b.visible = false; a.renderOrder = b.renderOrder = 3; scena.add(a, b); this.cerchi.push([a, b]); this.sopra.push(a.material, b.material); }
    const palla = new T.MeshLambertMaterial({ color: '#1a1a1a' }); this.palle = Array.from({ length: 20 }, () => { const m = new T.Mesh(new T.SphereGeometry(.4, 8, 6), palla); m.visible = false; m.castShadow = true; scena.add(m); return m; });
    { // la prossima casa: colonna di luce, cerchio a terra e pacco che gira
      const G = this.faro = new T.Group(), L = (g, c, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; G.add(m); return m; }; L(sfumato(new T.CylinderGeometry(1.7, 2.1, 9, 24, 6, true).translate(0, 4.5, 0)), '#ffffff', .38).material.vertexColors = true; L(new T.RingGeometry(2.6, 3.2, 40).rotateX(-Math.PI / 2).translate(0, .15, 0), '#e8a83a', .55).material.depthTest = false;
      const p = new T.Mesh(monta(corpo([[0, '#d9362b', 1, 1, 1, 0, 0, 0], [0, '#ffe08a', 1.04, 1.04, .2, 0, 0, 0], [0, '#ffe08a', .2, 1.04, 1.04, 0, 0, 0], [0, '#ffe08a', .5, .2, .2, 0, .58, 0]])), new T.MeshBasicMaterial({ vertexColors: true })); G.add(p); G.visible = false; scena.add(G);
    }
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.CircleGeometry(11, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })); m.visible = false; m.renderOrder = 3; scena.add(m); this.scudi.push(m); this.sopra.push(m.material); }
    this.fant = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#6fd3ff', transparent: true, opacity: .4, depthTest: false })); this.fant.renderOrder = 4; this.fant.visible = false; scena.add(this.fant);
    this.fendente = new T.Mesh(new T.RingGeometry(1, 2.7, 20, 1, -1.15, 2.3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2 + Math.PI), new T.MeshBasicMaterial({ color: '#fff', transparent: true, side: T.DoubleSide, depthWrite: false })); this.fendente.visible = false; scena.add(this.fendente);
  }
  // Cambia d'abito gli zombie: un guardaroba per scenario
  vesti(id) {
    if (this.abito === id) return; for (const k of this.tipi || []) { this.s.remove(this.f[k].m); this.f[k].m.dispose(); this.f[k].g.dispose(); delete this.f[k]; } this.abito = id; const V = VESTI[id]; this.scala = { ...V.scala, speri: 1.2, brigida: 1.2, avogadro: 1.2, gambara: 1.2 }; this.tipi = Object.keys(V.m);
    for (const k of this.tipi) this.f[k] = new Folla(V.m[k], k === 'nugent' || k === 'haynau' ? 4 : k === 'mangano' ? 24 : 460, this.s, k === 'mangano' ? 0 : id === 'arena' ? 2 : 1, 'nemico'), this.f[k].o.visible = !this.fp;
  }
  // Bandiera del nemico, a due fasce
  stendardo([a, b]) { const c = this.tx.au.image, k = c.getContext('2d'); k.fillStyle = a; k.fillRect(0, 0, 96, 32); k.fillStyle = b; k.fillRect(0, 32, 96, 32); this.tx.au.needsUpdate = true; }
  scegliEroe(p) { if (this.eroe) this.s.remove(this.eroe.m); this.pEroe = p; this.eroe = new Folla(eroe(p.veste), 1, this.s, 2, 'eroe'); this.sEroe = p.veste.grosso ? 1.08 : 1; }
  // Cambia il dettaglio degli omini: rimonta i corpi già in scena
  dettaglio(l) { if (LIV === l) return; LIV = l; this.rimonta(); }
  festa(si) { if (FESTA === si) return; FESTA = si; this.pulisci(); this.rimonta(); }
  rimonta() { for (const k in this.f) { const v = this.f[k]; this.s.remove(v.m); v.m.dispose(); v.g.dispose(); this.f[k] = new Folla(...v.di); this.f[k].o.visible = !this.fp; } if (this.pEroe) this.scegliEroe(this.pEroe); }
  // Un omino da solo, per il menu: chi lo chiede lo mette nella sua scena e poi lo butta
  modello(veste, scena) { return new Folla(eroe(veste), 1, scena, 2, 'eroe'); }
  // Il cerchio giallo delle lezioni
  segna(p) { if (!this.seg) { const G = this.seg = new T.Group(), M = (g, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexColors: !!g.attributes.color })); m.renderOrder = 3; G.add(m); }; M(sfumato(new T.CylinderGeometry(1.6, 1.6, 9, 24, 6, true).translate(0, 4.5, 0)), .5); M(new T.RingGeometry(2.4, 3, 40).rotateX(-Math.PI / 2).translate(0, .15, 0), .8); this.s.add(G); } this.seg.visible = !!p; if (p) this.seg.position.set(p.x, this.w.quota(p.x, p.z), p.z); }
  // Un corpo per ogni giocatore in campo; sopra gli altri si legge il nome
  giocatori(sim) {
    this.eroi ??= new Map(); if (this.eroe) this.eroe.m.visible = false; const vivi = new Set(sim.gio.map(g => g.i)); for (const [i, e] of this.eroi) if (!vivi.has(i)) { this.s.remove(e.f.m, e.t); this.eroi.delete(i); }
    for (const g of sim.gio) { let e = this.eroi.get(g.i); if (e && (e.v !== g.veste || e.liv !== LIV)) { this.s.remove(e.f.m, e.t); e = null; } if (!e) { const v = g.veste, f = new Folla(eroe(v), 1, this.s, 2, 'eroe'), t = cartello(g.nome || PERSONAGGI[g.idP].nome); this.s.add(t); this.eroi.set(g.i, e = { f, t, v, liv: LIV, s: v.grosso ? 1.08 : 1, fe: 0 }); } }
  }
  // Nell'arena e nella passeggiata bandiere e fermate non servono
  segnali(si) { for (const b of this.band) b.o.visible = si; for (const f of this.fer || []) f.s.parent.visible = si; }
  // In prima persona spariscono il proprio corpo e le sagome che si vedono attraverso i muri
  prima(si) { this.fp = si; for (const k in this.f) this.f[k].o.visible = !si; for (const m of this.sopra) m.depthTest = si; this.bar.material.depthTest = si; }
  pulisci() { for (const e of this.eroi?.values() || []) this.s.remove(e.f.m, e.t); this.eroi?.clear(); for (const o of this.dif.values()) this.s.remove(o); this.dif.clear(); for (const o of this.rel.values()) this.s.remove(o); this.rel.clear(); for (const b of this.barr.values()) this.s.remove(b.o); this.barr.clear(); for (const c of this.cas.values()) this.s.remove(c); this.cas.clear(); this.morti.length = 0; }
  spruzza(x, y, z, n, col, { v = 4, su = 3, s = .25, t = .6, g = 9, a = 1 } = {}) { const c = new T.Color(col); n = Math.ceil(n * this.eff); for (let k = 0; k < n; k++) { const i = this.pi = (this.pi + 1) % this.N, q = Math.random() * 6.28, r = Math.random() * v; this.pp.set([x, y, z], i * 3); this.pv.set([Math.cos(q) * r, Math.random() * su, Math.sin(q) * r, t * (.6 + Math.random() * .8), g], i * 5); const l = .7 + Math.random() * .5; this.pc.set([c.r * l, c.g * l, c.b * l, a], i * 4); this.ps[i] = s * (.6 + Math.random() * .8); } }
  traccia(x, y, z, X, Y, Z, col) { const i = this.li = (this.li + 1) % this.L, c = new T.Color(col); this.lp.set([x, y, z, X, Y, Z], i * 6); this.lc.set([c.r * .3, c.g * .3, c.b * .3, c.r, c.g, c.b], i * 6); this.lt[i] = .09; }
  morte(e) { this.morti.push({ ...e, t: 0 }); if (this.morti.length > 140) this.morti.shift(); const y = this.w.quota(e.x, e.z); this.spruzza(e.x, y + 1.1, e.z, 9, this.abito === 'arena' ? TINTE[Math.random() * 6 | 0] : '#5f7a2a', { v: 3.5, su: 3.5, s: .22 }); }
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
    this.tx = { bs, au }; for (const r of rioni) { const o = new T.Group(), y = this.w.quota(r.x, r.z), asta = new T.Mesh(new T.CylinderGeometry(.07, .1, 7, 8), new T.MeshLambertMaterial({ color: '#3b2a1a' })); asta.position.y = 3.5; asta.castShadow = true; const g = new T.PlaneGeometry(2.6, 1.7, 8, 1); g.translate(1.3, 0, 0); const d = new T.Mesh(g, new T.MeshLambertMaterial({ map: au, side: T.DoubleSide })); d.position.y = 6; d.castShadow = true; const b = new T.Mesh(new T.CylinderGeometry(1, 1.3, .5, 10), new T.MeshLambertMaterial({ color: '#cfc7b4' })), an = new T.Mesh(new T.RingGeometry(6.6, 7, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .35, depthTest: false })); an.position.y = .1; an.renderOrder = 2; o.add(asta, d, b, an); o.position.set(r.x, y, r.z); this.s.add(o); this.band.push({ o, d, an, g }); this.sopra.push(an.material); }
  }
  // Fermate e stazioni da cui i civili se ne vanno
  vie(uscite) {
    this.fer = uscite.map(u => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; const k = c.getContext('2d'); k.fillStyle = u.sigla === 'M' ? '#c8102e' : '#1c62b7'; k.fillRect(0, 0, 128, 128); k.fillStyle = '#fff'; k.font = `bold ${u.sigla.length > 1 ? 54 : 100}px sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(u.sigla, 64, 70);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const o = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(.09, .09, 5, 8), new T.MeshLambertMaterial({ color: '#30343a' })), s = new T.Mesh(new T.BoxGeometry(1.7, 1.7, .16), new T.MeshLambertMaterial({ map: tx, emissive: '#fff', emissiveMap: tx, emissiveIntensity: .35 })), an = new T.Mesh(new T.RingGeometry(4.4, 5, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthTest: false }));
      p.position.y = 2.5; s.position.y = 5; s.rotation.x = -.5; an.position.y = .12; an.renderOrder = 2; p.castShadow = s.castShadow = true; o.add(p, s, an); o.position.set(u.x, this.w.quota(u.x, u.z), u.z); this.s.add(o); this.sopra.push(an.material); return { an, s };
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
    this.giocatori(sim); this.scudi.forEach(m => { m.visible = false; });
    for (const p of sim.gio) { const e = this.eroi.get(p.i), y = q(p.rx, p.rz), v = Math.hypot(p.vx, p.vz), io = p === g, via = p.viaggio || p.fuori || (io && this.fp); e.fe += dt * v * 1.25; e.f.inizio(); if (!via) e.f.metti(p.rx, y, p.rz, p.a, e.s * 1.06, e.fe, Math.min(.85, v * .08), p.morto ? 0 : .95, sim.t - p.colpito < .12 ? .8 : 0, p.morto ? 1.5 : 0); e.f.fine(); e.f.o.visible = !this.fp; e.t.visible = !io && !via; if (e.t.visible) { e.t.position.set(p.rx, y + 2.9, p.rz); if (p.hp < p.max) BAR(p.rx, y + 2.45, p.rz, 1.1, Math.max(0, p.hp / p.max), '#7be0a0'); }
      if (p.dote > 0 && !p.viaggio) { const m = this.scudi[p.i % 4]; m.visible = true; m.position.set(p.rx, y + .15, p.rz); m.scale.setScalar(p.idP === 'faustino' ? 1 : .25); m.material.color.set({ juan: '#ff7a3a', faustino: '#ffe9a0', golosone: '#ff8a4a', nonno: '#cfe0ff' }[p.idP] || '#fff'); } }
    for (const n of sim.nemici) if (n.sonno > sim.t && Math.random() < dt * 2) this.spruzza(n.x, q(n.x, n.z) + 2.3, n.z, 1, '#cfe0ff', { v: .3, su: 1.1, s: .4, t: 1.1, g: -.4, a: .8 });
    // stelline: la punta sfrigola sempre, chi è stato toccato brucia
    if (g.p.stelline && !g.morto && !g.viaggio && !this.fp && Math.random() < dt * 26) this.spruzza(g.rx + Math.sin(g.a) * .75 - Math.cos(g.a) * .42, q(g.rx, g.rz) + 1.35, g.rz + Math.cos(g.a) * .75 + Math.sin(g.a) * .42, 2, '#ffe2a0', { v: 2.4, su: 1.6, s: .14, t: .3 });
    for (const n of sim.nemici) if (n.brucia > sim.t && Math.random() < dt * (this.fp ? 22 : 40)) { const y = q(n.rx, n.rz) + .5 + Math.random() * 1.3; this.spruzza(n.rx, y, n.rz, 1, Math.random() < .5 ? '#ff9a2a' : '#ffd050', { v: this.fp ? .5 : 1.3, su: 2.6, s: this.fp ? .55 : 1.05, t: .5, g: -2 }); if (Math.random() < .3) this.spruzza(n.rx, y, n.rz, 2, '#fff0c0', { v: this.fp ? 3 : 5, su: 2.4, s: this.fp ? .13 : .26, t: .4 }); }
    // difese fisse
    const dv = new Set(sim.difese.map(d => d.id)); for (const [i, o] of this.dif) if (!dv.has(i)) { this.s.remove(o); this.dif.delete(i); }
    for (const d of sim.difese) { let o = this.dif.get(d.id); if (!o) { o = difesa(DIFESE[d.k].id); o.position.set(d.x, q(d.x, d.z), d.z); this.s.add(o); this.dif.set(d.id, o); } const T_ = o.userData.testa; if (T_) { if (d.k === 0) { T_.rotation.y = d.a; T_.position.z = -d.att * .15 * Math.cos(d.a); T_.position.x = -d.att * .15 * Math.sin(d.a); } else if (d.k === 1) T_.scale.setScalar(1 + .03 * Math.sin(t * 6) * (1 + d.att * 3)); else T_.rotation.x = d.att > .1 ? Math.sin(t * 7) * .5 : 0; } if (d.k === 1 && Math.random() < dt * 5) this.spruzza(d.x, o.position.y + 1.3, d.z, 1, '#fff2c0', { v: .6, su: 1.4, s: .6, t: 1, g: -1, a: .5 }); if (d.hp < d.max) BAR(d.x, o.position.y + 2.7, d.z, 1.4, d.hp / d.max, '#7fc4ff'); }
    // oggetti nascosti
    const rv = new Set(sim.reliquie.map(r => r.id)); for (const [i, o] of this.rel) if (!rv.has(i)) { this.s.remove(o); this.rel.delete(i); }
    for (const r of sim.reliquie) { let o = this.rel.get(r.id); if (!o) { o = reliquia(r.id); this.s.add(o); this.rel.set(r.id, o); } o.position.set(r.x, q(r.x, r.z) + 1 + Math.sin(t * 2 + r.x) * .12, r.z); o.children[0].rotation.y = t * 1.1; o.children[1].material.opacity = .35 + .2 * Math.sin(t * 3); }
    for (const { o, b } of this.barr.values()) { const k = Math.max(0, b.hp / b.max); o.material.color.setScalar(.45 + .55 * k); o.scale.y = .55 + .45 * k; o.position.x = b.x + (sim.t - b.colpita < .15 ? (Math.random() - .5) * .12 : 0); if (k < .995) BAR(b.x, o.position.y + 2.5, b.z, 2.6, k, k > .5 ? '#e8c14a' : '#e2452c'); }
    this.bar.count = nb; this.bar.instanceMatrix.needsUpdate = true; if (this.bar.instanceColor) this.bar.instanceColor.needsUpdate = true;
    sim.rioni.forEach((r, i) => { const b = this.band[i], m = r.preso ? this.tx.bs : this.tx.au; if (b.d.material.map !== m) { b.d.material.map = m; b.d.material.needsUpdate = true; } b.d.position.y = r.preso ? 6 : 2 + 4 * (1 - r.alzata / 2); b.an.material.color.set(r.preso ? '#7fc4ff' : sim.inFronte(r) ? '#ff5a2a' : '#8a8a8a'); if (r.preso && r.hp < r.max) BAR(r.x, b.o.position.y + 7.8, r.z, 3, r.hp / r.max, '#7fc4ff'); if (Math.abs(r.x - g.x) < 60) { const p = b.g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(t * 5 - p.getX(k) * 2.2 + i) * .13 * p.getX(k)); p.needsUpdate = true; } });
    // casse e piatti
    const vive = new Set(sim.casse); for (const [c, o] of this.cas) if (!vive.has(c)) { this.s.remove(o); this.cas.delete(c); }
    for (const c of sim.casse) { let o = this.cas.get(c); if (!o) { const col = { materiali: '#a8743a', munizioni: '#4a5a3a', memoria: '#e9e0c4', piatto: '#ffffff', carro: '#6b4a2c', doppietta: '#a5281f', mitraglietta: '#1c62b7' }[c.tipo]; o = new T.Group(); const M = (geo, k, y) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: k, emissive: k, emissiveIntensity: .35 })); m.position.y = y; m.castShadow = true; o.add(m); }; if (c.tipo === 'fieno') { M(new T.CylinderGeometry(.6, .6, 1.1, 14).rotateZ(Math.PI / 2), '#e0b83a', 0); M(new T.CylinderGeometry(.62, .62, .1, 14).rotateZ(Math.PI / 2), '#8a5a20', 0); } else if (c.tipo === 'potere') { const k = POTERI[c.piatto].colore; M(new T.IcosahedronGeometry(.62, 0), k, .35); o.children[0].material.emissiveIntensity = .9; const l = new T.Mesh(sfumato(new T.CylinderGeometry(.75, .75, 9, 18, 6, true).translate(0, 4.5, 0)), new T.MeshBasicMaterial({ vertexColors: true, color: k, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); l.position.y = -.7; l.renderOrder = 3; o.add(l); } else if (c.tipo === 'piatto') { M(new T.CylinderGeometry(.8, .5, .14, 20), '#f7f5ee', 0); M(new T.SphereGeometry(.5, 12, 6, 0, 6.3, 0, 1.5), ['#e9c96a', '#8a4a22', '#ff7a2a', '#7a4a2a', '#f0c040', '#d9a860'][c.piatto], .05); } else { if (c.tipo === 'carro') o.scale.setScalar(1.9); M(new T.BoxGeometry(1.1, .8, .8), col, 0); if (FESTA) { M(new T.BoxGeometry(.2, .84, .84), '#f6e3a0', 0); M(new T.BoxGeometry(1.14, .84, .2), '#f6e3a0', 0); for (const l of [-1, 1]) M(new T.TorusGeometry(.17, .05, 6, 12).translate(l * .18, 0, 0), '#f6e3a0', .53); } else M(new T.BoxGeometry(1.16, .1, .86), '#e8c14a', .2); } o.position.set(c.x, 0, c.z); this.s.add(o); this.cas.set(c, o); } o.position.y = q(c.x, c.z) + .8 + Math.sin(t * 3 + c.x) * .15; o.rotation.y = t * 1.4; }
    { const e = sim.pot?.spiedo; if (e && !this.spi) { const G = this.spi = new T.Group(), M = (g, k, x, y, z) => { const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: k, emissive: k, emissiveIntensity: .3 })); m.position.set(x, y, z); m.castShadow = true; G.add(m); }; M(new T.BoxGeometry(1.7, .3, .7), '#2b2b30', 0, .35, 0); M(new T.BoxGeometry(1.5, .1, .5), '#ff5a1f', 0, .52, 0); M(new T.CylinderGeometry(.04, .04, 2.1, 6).rotateZ(Math.PI / 2), '#c9ced4', 0, 1, 0); for (let i = 0; i < 6; i++) M(new T.SphereGeometry(.2, 8, 6), i % 2 ? '#8a4a22' : '#c98a3a', -.75 + i * .3, 1, 0); this.s.add(G); } if (this.spi) { this.spi.visible = !!e; if (e) { this.spi.position.set(e.x, q(e.x, e.z), e.z); this.spi.rotation.y = .5; if (Math.random() < .5) this.spruzza(e.x, q(e.x, e.z) + 1.2, e.z, 1, '#cfc8bb', { v: .6, su: 3, s: .5, t: 1, g: -1 }); } } }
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

// ---------- cartelli, difese e oggetti nascosti ----------
function cartello(t) { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const k = c.getContext('2d'); k.font = 'bold 34px Bahnschrift, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 7; k.strokeStyle = '#15130f'; k.strokeText(t, 128, 30, 245); k.fillStyle = '#fff'; k.fillText(t, 128, 30, 245); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: x, depthTest: false, fog: false })); s.scale.set(3.6, .8, 1); s.renderOrder = 10; return s; }
const LAM = new T.MeshLambertMaterial({ vertexColors: true }), pezzo = (l, m = LAM) => { const o = new T.Mesh(monta(corpo(l, true), 1), m); o.castShadow = o.receiveShadow = true; return o; };
function difesa(id) {
  const g = new T.Group(); let t;
  if (id === 'spingarda') { g.add(pezzo([[0, '#a8966c', 1.5, .5, .6, 0, .25, 0], [0, '#96845c', .6, .5, 1.5, 0, .25, 0], [0, '#a8966c', 1.1, .35, 1.1, 0, .6, 0, 'cil'], [0, '#5a3d22', .2, .8, .2, 0, 1, 0]])); t = pezzo([[0, '#3a3f46', .2, .2, 1.7, 0, 1.45, .5], [0, '#23262b', .28, .28, .3, 0, 1.45, 1.3], [0, '#6b4a2c', .24, .26, .9, 0, 1.4, -.35], [0, '#c9a23a', .24, .24, .08, 0, 1.45, .3], [0, '#1c62b7', .04, .5, .7, 0, 1.95, -.5]]); }
  else if (id === 'polenta') { g.add(pezzo([[0, '#4a3220', 1.5, .18, .22, 0, .1, .2], [0, '#5a3d22', 1.4, .18, .22, 0, .12, -.25], [0, '#3a2818', .22, .18, 1.4, .1, .2, 0], [0, '#ff7a2a', .8, .24, .8, 0, .28, 0, 'sfera'], [0, '#8a4a2a', 1.7, 1.1, 1.7, 0, .95, 0, 'cil'], [0, '#a65a32', 1.84, .14, 1.84, 0, 1.45, 0, 'cil'], [0, '#8a6238', .1, 1.5, .1, .5, 2, .1]])); t = pezzo([[0, '#f2c22e', 1.6, .5, 1.6, 0, 1.42, 0, 'sfera']]); }
  else { g.add(pezzo([[0, '#5a3d22', .22, 2.6, .22, -.8, 1.3, 0], [0, '#5a3d22', .22, 2.6, .22, .8, 1.3, 0], [0, '#4a3220', 2, .22, .3, 0, 2.65, 0], [0, '#6b4a2c', .16, .16, 1.2, -.8, .1, 0], [0, '#6b4a2c', .16, .16, 1.2, .8, .1, 0]])); t = pezzo([[0, '#b8862e', .5, .4, .5, 0, -.35, 0, 'sfera'], [0, '#c9963a', .75, .6, .75, 0, -.65, 0, 'cil'], [0, '#a87a26', .95, .14, .95, 0, -.95, 0, 'cil'], [0, '#3a3f46', .16, .24, .16, 0, -1.08, 0, 'sfera']]); t.position.y = 2.5; }
  g.add(t); g.userData.testa = t; return g;
}
const ORO = '#e8c14a', RAME = '#a8743a', SEGNI = {
  piuma: [[0, '#8fae9a', .06, .9, .06, 0, 0, 0], [0, '#6f927e', .34, .7, .03, 0, .12, 0, 'sfera'], [0, '#a9c9b4', .12, .6, .05, 0, .2, 0, 'sfera']], martello: [[0, '#6b4a2c', .09, .9, .09, 0, -.1, 0], [0, '#5a6068', .6, .28, .28, 0, .4, 0]], pirlo: [[0, '#cfe6ee', .07, .4, .07, 0, -.2, 0, 'cil'], [0, '#cfe6ee', .4, .05, .4, 0, -.42, 0, 'cil'], [0, '#ff5a2a', .6, .5, .6, 0, .22, 0, 'sfera'], [0, '#ffb02e', .3, .3, .06, .22, .5, 0, 'cil']],
  volante: [[0, '#1c1a16', 1, 1, 1, 0, 0, 0, 'anello'], [0, '#8a6238', .8, .05, .08, 0, 0, 0], [0, '#8a6238', .08, .05, .8, 0, 0, 0], [0, ORO, .2, .08, .2, 0, .02, 0, 'cil']], chiave: [[0, ORO, .1, .8, .1, 0, -.1, 0], [0, ORO, .4, .1, .1, 0, .3, 0], [0, ORO, .4, .1, .1, 0, .55, 0], [0, ORO, .1, .3, .1, -.18, .42, 0], [0, ORO, .1, .3, .1, .18, .42, 0], [0, ORO, .26, .1, .1, .14, -.42, 0], [0, ORO, .2, .1, .1, .12, -.25, 0]], rosa: [[-1, 1].flatMap(a => [[0, '#c1272d', .5, .34, .12, .26 * a, 0, 0, 'sfera'], [0, '#c1272d', .34, .5, .12, 0, .26 * a, 0, 'sfera']]), [[0, '#fff', .16, .16, .16, 0, 0, 0, 'sfera']]].flat(),
  spiedo: [[0, '#8f979c', .05, .05, 1.5, 0, 0, 0], ...[-.4, -.15, .1, .35].map((z, i) => [0, i % 2 ? '#7a3a1a' : '#a35a2a', .3, .28, .22, 0, 0, z, 'sfera'])], libro: [[0, '#7a2f1a', .6, .12, .8, 0, 0, 0], [0, '#efe6cf', .54, .1, .76, .03, .02, 0], [0, '#7a2f1a', .6, .03, .8, 0, .09, 0], [0, ORO, .2, .02, .2, 0, .11, 0]], tondino: [[0, ORO, .14, 1.3, .14, 0, 0, 0, 'cil'], ...[-.5, -.3, -.1, .1, .3, .5].map(y => [0, '#fff0b0', .18, .04, .18, 0, y, 0, 'cil'])],
  casoncello: [[0, '#f0d27a', .8, .28, .5, 0, 0, 0, 'sfera'], [0, '#e2bd5a', .9, .06, .3, 0, -.02, .1], [0, '#5a7a3a', .12, .04, .2, .1, .15, 0]], formaggio: [[0, '#c9862a', .9, .35, .9, 0, 0, 0, 'cil'], [0, '#f2cf5a', .8, .37, .4, .1, 0, .2], [0, '#7a4a1a', .92, .08, .92, 0, .16, 0, 'cil']], carta: [[0, '#f7f2e2', .5, .8, .02, 0, 0, 0], ...[.25, .12, 0, -.12].map(y => [0, '#3a342c', .36, .03, .03, 0, y, 0]), [0, '#c1272d', .2, .14, .03, .08, -.28, 0]],
};
function reliquia(id) { const g = new T.Group(), o = new T.Mesh(monta(corpo(SEGNI[RELIQUIA[id].segno] || [[0, RAME, .4, .4, .4, 0, 0, 0]], true), 1), new T.MeshLambertMaterial({ vertexColors: true, emissive: '#fff', emissiveIntensity: .12 })), l = new T.Mesh(new T.SphereGeometry(.95, 16, 12), new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false, side: T.BackSide })); o.rotation.z = .25; o.castShadow = true; g.add(o, l); return g; }

export const TINTE = ['#e5332a', '#1c62b7', '#1f9a55', '#f2b21b', '#8a3fb0', '#f06a1e'];
export { base, chioma, eroe, Folla, CIVILI, MODELLI, VESTI };
