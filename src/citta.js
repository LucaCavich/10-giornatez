// Costruisce Brescia in 3D dai dati della mappa. Facciate, tetti e selciati sono disegnati dagli shader:
// nessuna immagine presa da Google o da altri servizi.
import * as T from 'three';
import { Verde } from './verde.js?mye31681';
import { hash, RIONI } from './mondo.js?mye31681';
import { Cantiere, MATERIA } from './piazze.js?mye31681';
import { ALTEZZE } from './sanfaustino.js?mye31681';
import { MURI_CHIESE } from './chiese-dati.js?mye31681'; import { STILI } from './stili-dati.js?mye31681'; import * as corpi from './corpi.js?mye31681';
import { MURO, TESTA, famiglia, griglia, h21, insegne, quanto, spezza, tinta } from './stili.js?mye31681';
import { PORTICI, fascia, METRO_VITTORIA, RAMPA } from './piazze-dati.js?mye31681';

function strisciaVuota() { const t = new T.DataArrayTexture(new Uint8Array(7 * 4).fill(148), 1, 1, 7); t.needsUpdate = true; return t; }
// Grana fotografica dei muri (dati/materiali.webp, Poly Haven CC0): 0 intonaco, 1 mattoni, 2 sassi, 3 conci, 4 marmo e granito, 5 coppi, 6 ciottoli
export function caricaMateriali(aniso = 4) {
  const im = new Image(); im.onload = () => { const S = im.width, n = Math.round(im.height / S), c = document.createElement('canvas'); c.width = S; c.height = im.height; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0); const t = new T.DataArrayTexture(new Uint8Array(k.getImageData(0, 0, S, im.height).data.buffer), S, S, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; uni.uFoto.value = t; }; im.src = 'dati/materiali.webp';
}
export const uni = { // valori condivisi da tutti i materiali della città
  uGio: { value: new T.Vector3() }, uRaggio: { value: 40 }, uMappa: { value: null }, uSuolo: { value: null },
  uBox: { value: new T.Vector4() }, uNotte: { value: 0 }, uNeve: { value: 0 }, uT: { value: 0 }, uAlt: { value: null }, uDett: { value: 1 }, uFoto: { value: strisciaVuota() }, uRioni: { value: RIONI.map(() => new T.Vector3()) }, uEpoca: { value: 2026 }, uCampi: { value: null }, uCampagna: { value: 0 }, uPeriferia: { value: 0 }, uInsegne: { value: insegne() }, // terreno di campagna: 0 no, 1 campi del 1954, 2 foto aerea del 1975
};
const COMUNE = /* glsl */`
uniform vec3 uGio; uniform float uRaggio, uNotte, uT, uNeve, uDett, uEpoca; uniform float uCampagna, uPeriferia; uniform sampler2D uMappa, uSuolo, uAlt, uCampi, uInsegne; uniform vec4 uBox; uniform vec3 uRioni[${RIONI.length}]; uniform mediump sampler2DArray uFoto;
varying vec3 vMondo; float ril=0.;
vec3 foto(vec2 p,float s){ return pow(texture(uFoto,vec3(p,s)).rgb,vec3(2.2))*3.33; } // 1 = colore medio
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float rum(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec2 uvM(vec2 p){ return (p-uBox.xy)/(uBox.zw-uBox.xy); }
float alt(vec2 p){ return texture2D(uAlt,uvM(p)).r; }
// 1 se il dettaglio (di passo dato, in metri) è più grande di un pixel, 0 se è più fine: evita lo sfarfallio
float fine(vec2 p,float passo){ float w=max(length(dFdx(p)),length(dFdy(p))); return 1.-smoothstep(passo*.12,passo*.45,w); }
// Il pixel copre una strada vicina e alla stessa quota del giocatore? allora si apre, con un taglio netto.
// Resta sempre lo zoccolo del muro, così la pianta degli edifici si legge.
float bordo=0.;
float taglia(){
  if(uGio.y>9e5||vMondo.y<alt(vMondo.xz)+1.3) return 1.;
  vec3 d=vMondo-cameraPosition; vec2 q; float y=uGio.y; for(int i=0;i<3;i++){ q=cameraPosition.xz+d.xz*((y-cameraPosition.y)/d.y); y=mix(y,alt(q),.8); }
  float r=distance(q,uGio.xz), pari=1.-smoothstep(3.5,5.5,abs(alt(q)-uGio.y));
  #ifdef CHIOMA
    float k=1.-smoothstep(6.,8.,r);
  #else
    float k=texture2D(uMappa,uvM(q)).a*(1.-smoothstep(uRaggio*.8,uRaggio,r));
  #endif
  k*=pari; float w=clamp(fwidth(k),.02,.4); bordo=smoothstep(.22,.4,k);
  #ifdef FOGLIE
    bordo=0.; return 1.-.75*k; // gli alberi diventano trasparenti
  #endif
  return 1.-smoothstep(.55-w,.55+w,k);
}
`;
// Neve su tutto ciò che guarda in alto; a terra resta più sottile dove si cammina e non entra negli edifici aperti
const NEVE = terra => `if(uNeve>0.){ vec3 nn=normalize(cross(dFdx(vMondo),dFdy(vMondo))); float su=smoothstep(.5,.8,abs(nn.y))*uNeve, mac=rum(vMondo.xz*.35)*.6+rum(vMondo.xz*1.7)*.4; ${terra ? 'vec4 sn=texture2D(uSuolo,uvM(vMondo.xz)); su*=smoothstep(.3,.7,texture2D(uMappa,uvM(vMondo.xz)).a)*mix(1.,smoothstep(.25,.75,mac),.35+.4*sn.r);' : 'su*=.72+.28*mac;'} diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.80,.90)*(.86+.2*mac),su*.93); }`;
// Rilievo finto: la luce segue fughe, telai e sassi (spento da lontano e con i dettagli bassi)
const RILIEVO = `if(uDett>0.){ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1),lo=1.-smoothstep(14.,38.,length(vViewPosition)); vec3 gr=sign(dt)*(clamp(dFdx(ril),-.45*length(sx),.45*length(sx))*r1+clamp(dFdy(ril),-.45*length(sy),.45*length(sy))*r2); vec3 nn=abs(dt)*normal-clamp(lo,0.,1.)*gr; if(dot(nn,nn)>0.&&lo>0.) normal=normalize(mix(normal,normalize(nn),.75)); }`;
// Aggiunge a un materiale standard il nostro codice (colore e, se serve, normale)
export function materiale(opz, { attr = '', vert = '', testa = '', colore = '', normale = '', luce = '', taglio = true, chioma = false, terra = false } = {}) {
  const m = new T.MeshLambertMaterial({ ...opz, alphaToCoverage: taglio });
  if (chioma) m.defines = chioma === 'foglie' ? { CHIOMA: 1, FOGLIE: 1 } : { CHIOMA: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMondo;\n${attr}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pm=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          pm=instanceMatrix*pm;
        #endif
        vMondo=(modelMatrix*pm).xyz;\n${vert}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMUNE}\n${testa}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${taglio ? 'float sfuma=taglia(); if(sfuma<.02) discard;' : ''}\n${colore}\n${NEVE(terra)}\n${taglio ? 'diffuseColor.rgb*=1.-.8*bordo; diffuseColor.a=sfuma;' : ''}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${normale}\n${colore.includes('ril=') || colore.includes('ril+=') ? RILIEVO : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${luce}`);
  };
  m.customProgramCacheKey = () => attr + vert + testa + colore + normale + luce + taglio + chioma + terra;
  return m;
}

function texture(canvas, lineare = true) { const t = new T.CanvasTexture(canvas); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = lineare ? T.LinearFilter : T.NearestFilter; t.colorSpace = T.NoColorSpace; return t; }
function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// e = edificio, l = i due vertici della parete, y = da che a che altezza (m), w = larghezza se diversa dalla parete
// colore e tipo dei muri che non hanno una facciata su misura: 2 conci, 3 moderno, 5 sassi
const FACCIATE = { orologio: { e: 1361, l: [5, 0], y: [9.4, 20.8], w: 6.3 }, miracoli: { e: 452, l: [0, 1], y: [-.2, 24] }, pallata: { e: 121, l: [0, 2], y: [0, 31.9] } };
export class Citta {
  constructor(mondo) {
    this.w = mondo; this.m = mondo.m; this.gruppo = new T.Group(); const [x0, z0, x1, z1] = this.m.box; uni.uBox.value.set(x0, z0, x1, z1);
    if (!this.m.zona) for (const n in ALTEZZE) this.m.edifici[n].h = ALTEZZE[n];
    this.quote(); this.suolo(); this.mappaTetti(); this.terreno(); this.piazze(); this.edifici(); this.muri(); this.arredo(); this.monumenti(); this.castello();
  }
  quote() { // altezze del terreno per gli shader, un punto ogni 2 m
    const w = this.w, W = Math.round((w.x1 - w.x0) / 2), H = Math.round((w.z1 - w.z0) / 2), d = new Uint16Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = T.DataUtils.toHalfFloat(w.quota(w.x0 + (i + .5) / W * (w.x1 - w.x0), w.z0 + (j + .5) / H * (w.z1 - w.z0)));
    const t = new T.DataTexture(d, W, H, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; uni.uAlt.value = t;
  }
  add(o, ombra = 3) { o.castShadow = !!(ombra & 1); o.receiveShadow = !!(ombra & 2); this.gruppo.add(o); return o; }
  traccia(c, p, chiudi, S) { const { x0, z0 } = this.w; p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo']((q[0] - x0) * S, (q[1] - z0) * S)); if (chiudi) c.closePath(); }

  // Tessitura del suolo, 2 pixel al metro. R asfalto, G ciottoli e porfido, B verde; nero = lastre
  suolo(vie = this.m.strade, fondo = '#000', case_ = this.m.edifici, cortili) {
    const S = 2, m = this.m, w = this.w, cv = tela(Math.round((w.x1 - w.x0) * S), Math.round((w.z1 - w.z0) * S)), c = cv.getContext('2d');
    c.fillStyle = fondo; c.fillRect(0, 0, cv.width, cv.height); c.lineCap = c.lineJoin = 'round';
    const COL = ['#f00', '#0f0', '#000', '#208'];
    const poli = (p, f) => { c.beginPath(); this.traccia(c, p, true, S); c.fillStyle = f; c.fill(); };
    const colle = (k, S, f) => { if (!w.cinta.length) return; k.beginPath(); this.traccia(k, w.cinta, true, S); k.fillStyle = k.strokeStyle = f; k.lineWidth = 60 * S; k.stroke(); k.fill(); }; colle(c, S, '#00f'); // il Cidneo è verde
    for (const v of m.verde) poli(v.p, v.terra ? '#208' : '#00f');
    if (cortili) for (const e of case_) { let a = 0; e.p.forEach((p, i) => { const q = e.p[(i + 1) % e.p.length]; a += p[0] * q[1] - q[0] * p[1]; }); const g = Math.abs(a) / 2 > 1100; c.beginPath(); this.traccia(c, e.p, true, S); c.lineWidth = (g ? 22 : 4.4) * S; c.strokeStyle = g ? '#f00' : '#000'; c.stroke(); }
    // nei cortili e nei giardini chiusi l'erba sta attorno agli alberi
    const K = m.chiome || [], tondo = (i, r) => { c.beginPath(); c.arc((K[i] / 10 - w.x0) * S, (K[i + 1] / 10 - w.z0) * S, r * S, 0, 7); c.fillStyle = '#00f'; c.fill(); }; for (let i = 0; i < K.length; i += 4) { const q = w.i(K[i] / 10, K[i + 1] / 10); if (q >= 0 && !w.via[q]) tondo(i, 3.2 + K[i + 2] * .12); }
    const ord = { footway: 0, path: 0, cycleway: 1, steps: 1, service: 2, pedestrian: 3 };
    const strade = [...vie].sort((a, b) => (ord[a.c] ?? 4) - (ord[b.c] ?? 4));
    const linea = (s, l, f) => { c.beginPath(); this.traccia(c, s.p, false, S); c.lineWidth = l * S; c.strokeStyle = f; c.stroke(); };
    for (const s of strade) if (!/footway|path|cycleway|steps/.test(s.c)) linea(s, s.l + 2.6, '#000'); // marciapiedi in pietra
    for (const p of m.piazze) poli(p.p, COL[p.s]);
    for (const s of strade) if (!s.x) linea(s, s.l, COL[s.s]);
    for (let i = 0; i < K.length; i += 4) { const q = w.i(K[i] / 10, K[i + 1] / 10); if (q >= 0 && w.via[q]) tondo(i, .8); } // aiuola al piede degli alberi di strada
    // le "trottatoie": due strisce di lastre nel ciottolato, come nelle contrade
    for (const s of strade) if (s.s === 1 && s.l >= 3.5 && s.l < 9) for (const o of [-.75, .75]) {
      c.beginPath(); s.p.forEach((q, i) => { const a = s.p[Math.max(0, i - 1)], b = s.p[Math.min(s.p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; c[i ? 'lineTo' : 'moveTo']((q[0] - (b[1] - a[1]) / L * o - w.x0) * S, (q[1] + (b[0] - a[0]) / L * o - w.z0) * S); });
      c.lineWidth = .5 * S; c.strokeStyle = '#000'; c.stroke();
    }
    if (m.zona) uni.uSuolo.value?.zona && uni.uSuolo.value.dispose(); uni.uSuolo.value = texture(cv); uni.uSuolo.value.zona = m.zona;
    // mappa dell'area per minimappa e mappa grande (1 pixel al metro)
    const M = this.tavola = tela(cv.width / 2, cv.height / 2), k = M.getContext('2d'); k.fillStyle = '#8d8672'; k.fillRect(0, 0, M.width, M.height); k.lineCap = k.lineJoin = 'round'; colle(k, 1, '#7d8a63');
    for (const v of m.verde) { k.beginPath(); this.traccia(k, v.p, true, 1); k.fillStyle = '#6f8257'; k.fill(); }
    for (const s of strade) { k.beginPath(); this.traccia(k, s.p, false, 1); k.lineWidth = s.l; k.strokeStyle = '#e9dfc6'; k.stroke(); }
    for (const p of m.piazze) { k.beginPath(); this.traccia(k, p.p, true, 1); k.fillStyle = '#e9dfc6'; k.fill(); }
    for (const e of case_) { k.beginPath(); this.traccia(k, e.p, true, 1); for (const b of e.b || []) this.traccia(k, b, true, 1); k.fillStyle = e.t === 'chiesa' ? '#7a3b32' : e.m ? '#5a3a30' : '#4b443b'; k.fill('evenodd'); }
    if (m.stadio && !m.stadio.via) for (const s of m.stadio.solidi) { k.beginPath(); this.traccia(k, s.p, true, 1); k.fillStyle = '#3f5f8f'; k.fill(); }
    for (const s of strade) if (s.g) { k.beginPath(); this.traccia(k, s.p, false, 1); k.lineWidth = 2.5; k.strokeStyle = '#b9ad92'; k.stroke(); }
    k.strokeStyle = '#3a342c'; k.lineWidth = 3; for (const r of [w.cinta, w.mastio]) if (r.length) { k.beginPath(); this.traccia(k, r, true, 1); k.stroke(); } for (const q of m.muri) { k.beginPath(); this.traccia(k, q.p, false, 1); k.lineWidth = q.m ? 2.5 : 1; k.stroke(); }
  }
  // 1 pixel al metro. RG verso la gronda più vicina, B distanza dalla gronda, A = 1 dove si cammina
  mappaTetti(lista = this.m.edifici) {
    const w = this.w, W = Math.round(w.x1 - w.x0), H = Math.round(w.z1 - w.z0), d = new Uint8Array(W * H * 4), cv = tela(W, H), c = cv.getContext('2d', { willReadFrequently: true });
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#000';
    for (const e of lista) { c.beginPath(); this.traccia(c, e.p, true, 1); for (const b of e.b || []) this.traccia(c, b, true, 1); c.fill('evenodd'); }
    c.strokeStyle = '#fff'; for (const s of this.m.strade) if (s.g) { c.beginPath(); this.traccia(c, s.p, false, 1); c.lineWidth = Math.max(3, s.l); c.stroke(); }
    c.fillStyle = '#fff'; if (!w.m.zona) for (const q of PORTICI) { c.beginPath(); this.traccia(c, fascia(q, 1), true, 1); c.fill(); }
    const px = c.getImageData(0, 0, W, H).data; for (let i = 0; i < W * H; i++) { d[i * 4] = d[i * 4 + 1] = 128; d[i * 4 + 3] = px[i * 4]; }
    for (const e of lista) {
      let a = 1e9, b = -1e9, f = 1e9, g = -1e9; for (const p of e.p) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); f = Math.min(f, p[1]); g = Math.max(g, p[1]); }
      const an = [e.p, ...(e.b || [])];
      for (let j = Math.max(0, Math.floor(f - w.z0) - 1); j <= Math.min(H - 1, g - w.z0 + 1); j++) for (let i = Math.max(0, Math.floor(a - w.x0) - 1); i <= Math.min(W - 1, b - w.x0 + 1); i++) {
        const x = w.x0 + i + .5, z = w.z0 + j + .5; let bd = 1e9, bx = 0, bz = 0, den = false;
        for (const r of an) for (let k = 0, l = r.length - 1; k < r.length; l = k++) {
          const [xa, za] = r[l], [xb, zb] = r[k], X = xb - xa, Z = zb - za;
          if ((za > z) !== (zb > z) && x < X * (z - za) / Z + xa) den = !den;
          const t = Math.max(0, Math.min(1, ((x - xa) * X + (z - za) * Z) / (X * X + Z * Z || 1))), qx = xa + X * t - x, qz = za + Z * t - z, D = qx * qx + qz * qz; if (D < bd) { bd = D; bx = qx; bz = qz; }
        }
        if (!den && bd > 1.5) continue; const D = Math.sqrt(bd) || 1, s = den ? 1 : -1, n = (j * W + i) * 4; d[n] = 128 + bx / D * 127 * s; d[n + 1] = 128 + bz / D * 127 * s; d[n + 2] = den ? Math.min(255, D * 12) : 0;
      }
    }
    const t = new T.DataTexture(d, W, H, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; if (uni.uMappa.value?.zona) uni.uMappa.value.dispose(); t.zona = w.m.zona; uni.uMappa.value = t;
  }
  terreno() {
    const w = this.w, P = 7.5, nx = Math.ceil((w.x1 - w.x0) / P), nz = Math.ceil((w.z1 - w.z0) / P), g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = w.x0 + (p.getX(i) + .5) * (w.x1 - w.x0), z = w.z0 + (.5 - p.getY(i)) * (w.z1 - w.z0); p.setXYZ(i, x, w.suolo(x, z), z); }
    if (!w.ril) { g.computeVertexNormals(); this.add(new T.Mesh(g, this.matTerra()), 2); return; }
    // dentro il riquadro del castello il terreno è a maglia fitta (1,5 m), così i salti delle mura sono netti
    const R = w.ril, ix = g.index.array, buoni = [], in_ = i => p.getX(i) > R.x0 && p.getX(i) < R.x1 && p.getZ(i) > R.z0 && p.getZ(i) < R.z1; for (let i = 0; i < ix.length; i += 3) if (!(in_(ix[i]) && in_(ix[i + 1]) && in_(ix[i + 2]))) buoni.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(buoni);
    const X0 = R.x0 - 1, X1 = R.x1 + 1, Z0 = R.z0 - 1, Z1 = R.z1 + 1, fx = Math.ceil((X1 - X0) / 1.5), fz = Math.ceil((Z1 - Z0) / 1.5), f = new T.PlaneGeometry(1, 1, fx, fz), h = f.attributes.position;
    for (let i = 0; i < h.count; i++) { const x = X0 + (h.getX(i) + .5) * (X1 - X0), z = Z0 + (.5 - h.getY(i)) * (Z1 - Z0), b = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); h.setXYZ(i, x, w.suolo(x, z) - (b < 9 ? .04 : 0), z); }
    f.computeVertexNormals();
    g.computeVertexNormals(); const mt = this.matTerra(); this.add(new T.Mesh(g, mt), 2); this.add(new T.Mesh(f, mt), 2);
  }
  matTerra() {
    return materiale({}, { taglio: false, terra: true, testa: /* glsl */`
      vec3 sassi(vec2 p,float s,out float b){ p*=s; vec2 i=floor(p),f=fract(p); float a=8.,c=8.; vec2 id; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),q=o+vec2(h21(i+o),h21(i+o+7.3))*.55+.2-f; float d=dot(q,q); if(d<a){c=a;a=d;id=i+o;}else c=min(c,d);} b=smoothstep(.02,.16,sqrt(c)-sqrt(a)); return vec3(h21(id),h21(id+3.1),0.); }`,
    colore: /* glsl */`
      ${[METRO_VITTORIA, RAMPA].map(({ a, b, l }) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = v => v.toFixed(4); return `{ vec2 h=vMondo.xz-vec2(${n(a[0])},${n(a[1])}); float t=dot(h,vec2(${n(u[0])},${n(u[1])})), o=dot(h,vec2(${n(-u[1])},${n(u[0])})); if(uEpoca>2000.&&t>.02&&t<${n(L - .02)}&&abs(o)<${n(l / 2 - .02)}) discard; }`; }).join('\n')}
      vec2 p=vMondo.xz; vec3 s=texture2D(uSuolo,uvM(p)).rgb; if(uEpoca<1940.){ s.g=max(s.g,s.r); s.r=0.; } if(uEpoca<1920.){ vec2 v=p-vec2(-165.,80.); v=vec2(v.x+v.y*.124,v.y); vec2 k=smoothstep(vec2(72.,100.),vec2(66.,94.),abs(v)); s.g=max(s.g,k.x*k.y); } float gr=rum(p*.35), fi=rum(p*5.), mac=rum(p*.09);
      vec2 q=p*mat2(.96,.28,-.28,.96); float riga=floor(q.y/.62); vec2 l=vec2(q.x/1.05+.5*mod(riga,2.),q.y/.62), lf=fract(l); float gi=mix(.93,smoothstep(.0,.05,lf.x)*smoothstep(1.,.95,lf.x)*smoothstep(0.,.08,lf.y)*smoothstep(1.,.92,lf.y),fine(p,.3));
      vec3 lastre=mix(vec3(.40,.39,.37),vec3(.55,.54,.505)*(.9+.17*h21(floor(l))),gi)*(.85+.2*gr);
      float b; vec3 id=sassi(p,3.4,b); { float f=fine(p,.2); b=mix(.85,b,f); id=mix(vec3(.5),id,f); } vec3 fc=foto(p/1.5,6.), fg=foto(p/2.9,4.); lastre*=mix(vec3(1.),fg,.6); vec3 ciot=mix(vec3(.17,.16,.15),mix(vec3(.36,.34,.33),vec3(.50,.45,.41),id.x)*(.75+.4*id.y),b)*(.84+.25*gr); ciot=mix(ciot,vec3(.42,.39,.36)*fc*(.84+.25*gr),.75); ril=mix(fc.g*.02,gi*.012,1.-smoothstep(.4,.6,s.g));
      vec3 asf=vec3(.215,.22,.23)*(.85+.22*fi+.25*mac); asf*=.93+.12*mix(.5,h21(floor(p*14.)),fine(p,.09)); asf=mix(asf,asf*.86,smoothstep(.6,.66,rum(p*.16+9.)));
      vec3 erba=mix(vec3(.24,.27,.15),vec3(.38,.37,.22),rum(p*.6))*(.72+.4*mix(.5,rum(p*7.),fine(p,.32))+.12*mix(.5,h21(floor(p*9.)),fine(p,.12)));
      vec3 col=mix(lastre,ciot,smoothstep(.4,.6,s.g)); col=mix(col,asf,smoothstep(.4,.6,s.r)); col=mix(col,erba,smoothstep(.35,.6,s.b)*(1.-smoothstep(.4,.6,s.r)));
      if(uCampagna>.5){ vec3 cp=texture2D(uCampi,uvM(p)).rgb; if(uCampagna>1.5){ cp=.1+cp*.52; } else cp*=.7; float st=smoothstep(.35,.6,s.b)*(1.-smoothstep(.4,.6,s.r)); col=mix(col,cp*(.72+.3*mix(.5,rum(p*6.),fine(p,.35))+.16*rum(p*.8)+.14*mix(.5,h21(floor(p*8.)),fine(p,.12))),st); }
      float bordo=smoothstep(.35,.5,s.r)*(1.-smoothstep(.5,.65,s.r)); col=mix(col,vec3(.5,.49,.46),bordo*.5);
      float vic=texture2D(uMappa,uvM(p)).a; if(uEpoca<1920.){ vec2 v=p-vec2(-165.,80.); v=vec2(v.x+v.y*.124,v.y); vec2 k=smoothstep(vec2(72.,100.),vec2(66.,94.),abs(v)); vic=max(vic,k.x*k.y); } col*=mix(.55,1.,smoothstep(.45,1.,vic)); col=mix(uGio.y>9e5?col*.8:vec3(.05),col,smoothstep(.15,.4,vic)); // ombra ai piedi dei muri, pianta scura dentro gli edifici
      diffuseColor.rgb=pow(col,vec3(1.75))*1.55;
      vec3 nw=normalize(cross(dFdx(vMondo),dFdy(vMondo))); float rip=1.-smoothstep(.62,.8,abs(nw.y)); if(rip>0.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.2,.13)*(.7+.6*rum(vMondo.xz*1.3+vMondo.y)),rip*.8);
      // zone: quelle occupate sono smorte, il confine è segnato a terra
      float d1=1e9,d2=1e9,p1=0.,p2=0.; for(int i=0;i<${RIONI.length};i++){ float e=distance(p,uRioni[i].xy); if(e<d1){d2=d1;p2=p1;d1=e;p1=uRioni[i].z;} else if(e<d2){d2=e;p2=uRioni[i].z;} }
      vec3 smorta=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(1.02,.86,.8); float conf=(d2-d1)*.5; diffuseColor.rgb=mix(mix(smorta,diffuseColor.rgb,.55)*.9,diffuseColor.rgb,p1);
      if(abs(p1-p2)>.5) diffuseColor.rgb=mix(diffuseColor.rgb,p1>.5?vec3(.1,.35,.9):vec3(.85,.1,.04),(1.-smoothstep(.35,.6,conf))*step(.4,fract((p.x+p.y)*.35))*.8);` });
  }
  piazze() { const c = this.cantiere = new Cantiere(this.w), mat = materiale({ vertexColors: true, side: T.DoubleSide, shadowSide: T.DoubleSide }, MATERIA); this.matPiazze = mat; this.parti = {}; for (const [n, g] of Object.entries(c.costruisci())) this.parti[n] = this.add(new T.Mesh(g, mat), 3); for (const n of ['attico', 'capi49']) this.parti[n].visible = false; }
  edifici() {
    const w = this.w, pos = [], nor = [], col = [], inf = [], uv = [], tp = [], tc = [], tt = [], ta = [], fam = [], tn = [], td = [], C = new T.Color(); this.pareti = [];
    this.cime = []; const im = [], it = [];
    this.m.edifici.forEach((e, n) => {
      im[n] = pos.length; it[n] = tp.length; const STILE = this.m.zona ? {} : STILI;
      let q = 0, qm = 1e9, qx = -1e9; for (const p of e.p) { const h = w.quota(...p); q += h; qm = Math.min(qm, h); qx = Math.max(qx, h); } q /= e.p.length;
      const base = qm - 1.5, cima = q + e.h, bianco = e.m === 'duomo-nuovo' || e.m === 'loggia', tipo = STILE[n] ? STILE[n][1] : bianco ? 1 : e.m === 'haynau' ? 0 : e.m === 'duomo-vecchio' ? 2 : { chiesa: 1, pietra: 2, moderno: 3 }[e.t] || 0, s = bianco ? .9 : hash(n * 17 + 5);
      this.cime.push(cima); if (e.m === 'capitolium') return; /* lo costruisce capitolium.js */ C.set(STILE[n] ? STILE[n][0] : e.m === 'haynau' ? '#e3b04a' : bianco ? '#ece7da' : tipo === 2 ? '#cfc6b2' : tipo === 1 ? ['#d9c7a0', '#c9a98a', '#e2dcca'][n % 3] : '#cfc8b8');
      if (e.v) { corpi.costruisci(e, n, q, tipo, { T, C, w, cantiere: this.cantiere, pareti: this.pareti, colore: '#' + C.getHexString(),
        muro: (a, b, y0, y1, nx, nz, I, fa, yq) => { const [u0, u1] = [y0, y0].flat(), [v0, v1] = [y1, y1].flat(), U = Array.isArray(y0) ? y0 : [u0, u1], W = Array.isArray(y1) ? y1 : [v0, v1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [k, t] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const p = k ? b : a, y = (t ? W : U)[k]; pos.push(p[0] - nx * .008, y, p[1] - nz * .008); nor.push(nx, 0, nz); col.push(C.r, C.g, C.b); uv.push(k * L, y - yq); inf.push(...I); fam.push(fa); } },
        tetto: (x, y, z, se, piatto, N, D) => { tp.push(x, y, z); tc.push(se); tt.push(piatto); ta.push(1, 0); tn.push(...N); td.push(...D); } }); return; }
      const suMisura = STILE[n] || e.m, cx = e.p.reduce((t, p) => t + p[0], 0) / e.p.length, cz = e.p.reduce((t, p) => t + p[1], 0) / e.p.length, giroL = e.p.reduce((t, p, i) => { const b = e.p[(i + 1) % e.p.length]; return t + Math.hypot(b[0] - p[0], b[1] - p[1]); }, 0);
      const F0 = famiglia(n, e.h, cx, cz, tipo, !!this.m.zona, e.c54 ? 2 : e.c75 ? 1 : 0), dividi = !suMisura && !e.n && tipo === 0 && !this.m.zona && giroL > 44 && !(F0 === 1 && hash(n * 61) < .6); // i palazzi nobili restano interi
      for (const [j, r] of [e.p, ...(e.b || [])].entries()) for (const { a, b, k: casa, dx } of spezza(r, n * 5 + j, dividi)) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || this.cantiere.coperta(a, b)) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;
        const kk = n * 131 + (dividi ? casa + j * 40 : 0), sc = dividi ? hash(kk * 17 + 5) : s, fa = dividi ? famiglia(kk, e.h, cx, cz, 0, false) : F0; if (!suMisura && (tipo === 0 || tipo === 3)) { C.set(tinta(fa, kk)); this.pareti.push({ n, a, b, nx, nz, L, H: e.h, q, s: quanto(sc), f: fa, k: kk, dx }); }
        for (const [k, t] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const p = k ? b : a, y = t ? cima : base; pos.push(p[0] - nx * .008, y, p[1] - nz * .008); nor.push(nx, 0, nz); /* 8 mm in dentro: due case attaccate non hanno più la parete sullo stesso piano, che sfarfallava */ col.push(C.r, C.g, C.b); uv.push(k * L, y - q); inf.push(L, e.h, sc, tipo); fam.push(fa); }
      }
      const V = e.p.map(p => new T.Vector2(p[0], p[1])), B = (e.b || []).map(b => b.map(p => new T.Vector2(p[0], p[1]))), tutti = [V, ...B].flat();
      const D = e.liscio || e.m === 'torre-littoria' || (tipo === 3 && ![56, 1535, 1536].includes(n)) || (e.t === 'pietra' && !/^(torre|mastio|haynau)$/.test(e.m || '')) ? 1 : e.m === 'duomo-nuovo' || e.m === 'loggia' ? 2 : 0; const piatto = !e.m && hash(n * 7) < .05 && e.h > 12 ? 1 : D;
      let ax = [1, 0], lm = 0; const lungo = dividi ? 2 : 0; e.p.forEach((a, i) => { const b = e.p[(i + 1) % e.p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > lm) { lm = l; ax = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }); // asse del palazzo
      let f; try { f = T.ShapeUtils.triangulateShape(V, B); } catch { return; }
      for (const t of f) {
        const [a, b, c] = t.map(i => tutti[i]), giro = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0 ? [a, c, b] : [a, b, c];
        for (const v of giro) { ta.push(ax[0], ax[1]); tp.push(v.x, cima, v.y); tc.push(s + lungo); tt.push(piatto); tn.push(0, 0, 0); td.push(0, 0); }
      }
    });
    const F = (a, n) => new T.Float32BufferAttribute(a, n), g = new T.BufferGeometry();
    g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('color', F(col, 3)); g.setAttribute('aUv', F(uv, 2)); g.setAttribute('aInf', F(inf, 4)); g.setAttribute('aFam', F(fam, 1));
    this.add(new T.Mesh(g, materiale({ vertexColors: true, side: T.DoubleSide, shadowSide: T.DoubleSide }, {
      attr: 'attribute vec2 aUv; attribute vec4 aInf; attribute float aFam; varying vec2 vU; varying vec4 vI; varying vec3 vN; varying float vF;', vert: 'vU=aUv; vI=aInf; vN=normal; vF=aFam;', testa: TESTA, luce: 'totalEmissiveRadiance+=vec3(1.,.62,.25)*lume;',
      colore: /* glsl */`
      float yt=vMondo.y-alt(vMondo.xz); if(yt<3.9&&texture2D(uMappa,uvM(vMondo.xz-vN.xz*1.3)).a>.6){ float na=max(1.,floor(vI.x/3.7)),ba=vI.x/na,ra=ba*.5-.3,xa=abs(fract(vU.x/ba)-.5)*ba; ra=min(ra,1.7); if(xa<ra&&yt<2.2+sqrt(max(0.,ra*ra-xa*xa))) discard; } // androni e passaggi coperti: si vede attraverso
${MURO}
      if(dot(vN,cameraPosition-vMondo)<0.){ diffuseColor.rgb=uGio.y>9e5&&vMondo.y<alt(vMondo.xz)+3.8?vec3(.44,.37,.29)*(.7+.4*rum(vU*2.)):vec3(.02,.018,.016); lume=0.; bordo=0.; } // interno: sezione scura` })));
    this.pezzi = [[g, im]]; this.gronde(); this.ornamenti(); this.facciate();
    const gt = new T.BufferGeometry(); gt.setAttribute('position', F(tp, 3)); gt.setAttribute('normal', F(tp.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); this.pezzi.push([gt, it]); gt.setAttribute('aS', F(tc, 1)); gt.setAttribute('aT', F(tt, 1)); gt.setAttribute('aA', F(ta, 2)); gt.setAttribute('aN', F(tn, 3)); gt.setAttribute('aD', F(td, 2));
    this.add(new T.Mesh(gt, materiale({ side: T.DoubleSide }, {
      attr: 'attribute float aS,aT; attribute vec2 aA,aD; attribute vec3 aN; varying float vS,vT; varying vec2 vA,vD; varying vec3 vP;', vert: 'vS=aS; vT=aT; vA=aA; vP=aN; vD=aD;', testa: 'varying float vS,vT; varying vec2 vA,vD; varying vec3 vP; vec3 nT;',
      colore: /* glsl */`
      vec4 t=texture2D(uMappa,uvM(vMondo.xz)); vec2 d=t.rg*2.-1.; float lun=step(1.5,vS),vs=vS-2.*lun,dl=length(d), se=floor(vs*64.+.5)/64.; d=dl>.05?d/dl:vec2(0.); vec2 A=normalize(vA),B=vec2(-A.y,A.x); float da=dot(d,A),db=dot(d,B); d=abs(da)>abs(db)?A*sign(da):B*sign(db); float D=t.b*21.; bool vera=vP.z>0.; if(vera){ d=normalize(vP.xy); D=vD.x+.35; dl=.9; } else if(vD.x>5.) D=9.; vec3 c; nT=vec3(0.,1.,0.);
      float tr=dot(vMondo.xz,A)/11.5+se*7., ca=lun*floor(tr); float to=h21(vec2(ca+3.,se*97.)), t2=h21(vec2(ca+8.,se*53.)); // un isolato lungo ha un tetto per ogni casa
      if(vT<.5||(uEpoca<1925.&&vT<1.5)){
        vec2 lat=vec2(-d.y,d.x); float u=dot(vMondo.xz,lat), v=dot(vMondo.xz,d); float ft=fine(vMondo.xz,.3);
        vec3 a=to<.3?vec3(.29,.165,.115):to<.55?vec3(.27,.175,.13):to<.75?vec3(.22,.15,.115):to<.88?vec3(.25,.185,.145):vec3(.34,.175,.115), b=a*1.38+vec3(.012,.015,.015);
        float r=h21(vec2(floor(u*3.18),floor(v*2.4))+se*64.); r=mix(.5,r,ft); c=mix(a,b,.2+.35*rum(vec2(u,v)*.9)+.4*r*ft); { vec3 tg=foto(vec2(u,-v)/2.5,5.); c*=mix(vec3(1.),vec3(dot(clamp(tg,0.,2.4),vec3(.33))),.62)*mix(vec3(1.),clamp(tg,0.,2.),.25); ril=tg.g*.035; }
        float rat=step(.90,h21(floor(vec2(u/3.4,v/2.6))+se*31.)); c=mix(c,vec3(.42,.22,.14)*(.8+.4*r),rat*.5*step(.3,t2)); // rattoppi di coppi nuovi
        c*=.82+.3*rum(vMondo.xz*.25+vs*9.); float mu=rum(vMondo.xz*.5+3.)*.6+rum(vMondo.xz*2.1)*.4; c=mix(c,vec3(.17,.17,.115),(.2+.45*t2)*smoothstep(.5,.72,mu)); // licheni e muschio
        float colmo=smoothstep(.62,.25,dl); c=mix(c,b*1.12,colmo*.6); nT=normalize(vec3(d.x*.5,1.,d.y*.5)); if(vera){ nT=normalize(vec3(d.x*vP.z,1.,d.y*vP.z)); c=mix(b*1.15,c,smoothstep(.13,.2,vD.y)); }
        if(uDett>0.){ if(lun>.5){ float br=abs(fract(tr)-.5); br=smoothstep(.478,.486,br); c=mix(c,vec3(.56,.51,.43)*(.8+.3*rum(vMondo.xz*3.)),br*step(1.,D)); } // muretti tra una casa e l'altra
          if(uEpoca>1965.){ vec2 k=vec2(u/5.2,v/4.1),l=(fract(k)-.5)*vec2(5.2,4.1); if(h21(floor(k)+se*17.)>.93&&D>1.6&&dl>.6){ float z=1.-smoothstep(-.02,.02,max(abs(l.x)-.42,abs(l.y)-.62)),zi=1.-smoothstep(-.02,.02,max(abs(l.x)-.34,abs(l.y)-.54)); c=mix(c,vec3(.24,.22,.2),z); c=mix(c,vec3(.30,.38,.45)*(.7+.6*l.y),zi); ril*=1.-z; } } } // lucernari
        c=mix(vec3(.28,.25,.22),c,smoothstep(.22,.32,D));
      } else if(vT<1.5){ c=to<.4?vec3(.37,.36,.34):to<.7?vec3(.47,.45,.41):vec3(.45,.31,.25)*mix(.92,.75+.3*step(.06,fract(vMondo.x*2.5))*step(.06,fract(vMondo.z*2.5)),fine(vMondo.xz,.4)); c*=.8+.35*rum(vMondo.xz*.7); c=mix(c,c*.78,smoothstep(.55,.7,rum(vMondo.xz*.21+se*9.))); c=mix(vec3(.5,.48,.44),c,smoothstep(.4,.5,D)); float im=step(.93,h21(floor(vMondo.xz*.4))); c=mix(c,vec3(.5,.51,.52),im*step(1.5,D)); }
      else { c=(vT>2.5?vec3(.17,.315,.25):vec3(.33,.38,.37))*(.82+.2*step(.12,fract(dot(vMondo.xz,vec2(-d.y,d.x))*1.2)))*(.85+.25*rum(vMondo.xz)); nT=normalize(vec3(d.x*.4,1.,d.y*.4)); }
      diffuseColor.rgb=pow(c,vec3(1.25))*1.12;`, normale: 'normal=normalize((viewMatrix*vec4(nT,0.)).xyz);' })));
  }
  // Facciate da foto vere, raddrizzate (dati/facciate/CREDITI.md): un pannello a un palmo dal muro
  facciate() {
    for (const [nome, F] of Object.entries(FACCIATE)) { // l'orologio resta quello della foto
      const e = this.m.edifici[F.e]; if (!e) continue; let [a, b] = F.l.map(i => e.p[i]); const cx = e.p.reduce((t, p) => t + p[0], 0) / e.p.length, cz = e.p.reduce((t, p) => t + p[1], 0) / e.p.length, L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
      const w = (F.w || L) / 2, X = mx + nx * .16, Z = mz + nz * .16, q = this.w.quota(mx + nx * 2, mz + nz * 2), g = new T.PlaneGeometry(1, 1), P = g.attributes.position, N = g.attributes.normal; [[-1, 1], [1, 1], [-1, 0], [1, 0]].forEach(([s, t], i) => { P.setXYZ(i, X + nz * s * w, q + F.y[t], Z - nx * s * w); N.setXYZ(i, nx, 0, nz); });
      const t = new T.TextureLoader().load(`dati/facciate/${nome}.webp`); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const o = this.add(new T.Mesh(g, materiale({ map: t, alphaTest: .5, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .1 }, { colore: 'if(diffuseColor.a<.5)discard;' })), 3); o.userData.nome = nome;
    }
  }
  // Gronde sporgenti e comignoli: si vedono bene da terra e si possono spegnere nelle opzioni
  gronde() {
    const w = this.w, pos = [], col = [], C = new T.Color(), S = .55, com = [], di = [], ig = [], quad = (a, b, c, d, k) => { C.set(k); for (const q of [a, b, c, a, c, d]) { pos.push(...q); col.push(C.r, C.g, C.b); } };
    this.m.edifici.forEach((e, n) => {
      ig[n] = pos.length; if (e.v) { const tg = ['#8a5238', '#7d4a34', '#96603f'];
        for (const g of e.v.gronde) { if (g.L < .5 || g.su) continue; const { a, b, nx, nz, y } = g, o = g.piana ? .22 : .6, c = w.i((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz); if (c < 0 || w.g[c] === 1) continue; const A = [a[0] + nx * o, a[1] + nz * o], B = [b[0] + nx * o, b[1] + nz * o], t = tg[(n + g.i) % 3], gi = g.piana ? .02 : .2;
          quad([a[0], y + .03, a[1]], [b[0], y + .03, b[1]], [B[0], y - gi, B[1]], [A[0], y - gi, A[1]], t); quad([A[0], y - gi, A[1]], [B[0], y - gi, B[1]], [B[0], y - gi - .16, B[1]], [A[0], y - gi - .16, A[1]], '#5d4a3a'); quad([A[0], y - gi - .16, A[1]], [B[0], y - gi - .16, B[1]], [b[0], y - gi - .13, b[1]], [a[0], y - gi - .13, a[1]], '#4a3a2c'); }
        e.v.c.forEach((k, i) => { if (!k.t) return; const P = k.g[0], N = P.length; for (let g = 0; g < 2; g++) { const r = n * 23 + i * 11 + g * 7; if (hash(r) > (g ? .3 : .7)) continue; const p = P[Math.floor(hash(r + 1) * N)], mx = P.reduce((t, q) => t + q[0], 0) / N, mz = P.reduce((t, q) => t + q[1], 0) / N, f = .3 + hash(r + 2) * .45, X = p[0] + (mx - p[0]) * f, Z = p[1] + (mz - p[1]) * f; if (w.g[w.i(X, Z)] !== 1) continue; const y = corpi.cima(k, e.v.cime[i], X, Z), al = 1 + hash(r + 3) * .7; di.push(n, n); com.push({ x: X, z: Z, y: y + al / 2 - .25, sx: .5 + hash(r + 4) * .5, sy: al, sz: .55, a: -k.a, c: ['#a8765a', '#c9bda4', '#8d6a55', '#b98d6c'][(n + i + g) % 4] }, { x: X, z: Z, y: y + al - .2, sx: 1, sy: .14, sz: .85, a: -k.a, c: '#6b4636' }); } });
        return; }
      if (e.m || e.h < 5 || n === FACCIATE.miracoli.e || (!this.m.zona && (n === 75 || n === 1388))) return; const y = this.cime[n], P = e.p, N = P.length, nor = P.map((a, i) => { const b = P[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, L]; }), tg = ['#8a5238', '#7d4a34', '#96603f'][n % 3];
      const fu = P.map((p, i) => { const a = nor[(i + N - 1) % N], b = nor[i], x = a[0] + b[0], z = a[1] + b[1], d = Math.max(.5, (x * x + z * z) / 2); return [p[0] + x / d * S, p[1] + z / d * S]; });
      for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N], q = nor[i], A = fu[i], B = fu[(i + 1) % N]; if (q[2] < .8 || ((e.nota || (n in MURI_CHIESE && !this.m.zona)) && this.cantiere.coperta(a, b)) || Math.hypot(A[0] - a[0], A[1] - a[1]) > 1.6 || Math.hypot(B[0] - b[0], B[1] - b[1]) > 1.6) continue; const c = w.i((a[0] + b[0]) / 2 + q[0], (a[1] + b[1]) / 2 + q[1]); if (c < 0 || w.g[c] === 1) continue;
        quad([a[0], y + .03, a[1]], [b[0], y + .03, b[1]], [B[0], y - .16, B[1]], [A[0], y - .16, A[1]], tg); quad([A[0], y - .16, A[1]], [B[0], y - .16, B[1]], [B[0], y - .32, B[1]], [A[0], y - .32, A[1]], '#5d4a3a'); quad([A[0], y - .32, A[1]], [B[0], y - .32, B[1]], [b[0], y - .3, b[1]], [a[0], y - .3, a[1]], '#4a3a2c'); }
      const giri = Math.min(6, 1 + Math.floor(N / 9)); for (let g = 0; g < giri; g++) if (hash(n * 23 + g * 7) < .75) { const [x, z] = P[Math.floor(hash(n * 29 + g * 13) * N)], cx = P.reduce((t, p) => t + p[0], 0) / N, cz = P.reduce((t, p) => t + p[1], 0) / N, k = .16 + hash(n * 31 + g * 5) * .4, alt_ = 1.3 + hash(n * 37 + g) * .9, X = x + (cx - x) * k, Z = z + (cz - z) * k; if (w.g[w.i(X, Z)] === 1) di.push(n, n), com.push({ x: X, z: Z, y: y + alt_ / 2 - .15, sx: .5 + hash(g + n * 3) * .5, sy: alt_, sz: .55, a: hash(n) * 3, c: ['#a8765a', '#c9bda4', '#8d6a55', '#b98d6c'][(n + g) % 4] }, { x: X, z: Z, y: y + alt_ - .1, sx: 1.05, sy: .14, sz: .85, a: hash(n) * 3, c: '#6b4636' }); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i += 18) for (let k = 0; k < 6; k++) if (nn.getY(i + k) < 0) nn.setXYZ(i + k, 0, 1, 0);
    this.pezzi.push([g, ig]); this.fini = [this.add(new T.Mesh(g, materiale({ vertexColors: true, side: T.DoubleSide, shadowSide: T.DoubleSide })), 3), this.scatole(com, materiale({}))]; this.comignoli = { o: this.fini[1], di };
  }
  // Quello che sporge dalle facciate sulla strada: balconi, tende, insegne a bandiera, pluviali, condizionatori. Le misure vengono da stili.js, come le finestre
  ornamenti() {
    const w = this.w, V = [], N = [], R = [], RAME = ['#6b4636', '#7d8280', '#5a4a3c', '#8a6a50'], TENDE = ['#2f4a35', '#7a2a2a', '#d8cba8', '#2c3e5a', '#b98a3a', '#8c8f86'], FIORI = ['#b3262e', '#c65a86', '#4c6b2e', '#d98a2b', '#4c6b2e'];
    for (const p of this.pareti) {
      const { a, nx, nz, L, H, q, s, f, k, n } = p; if (L < 3.2 || H < 6) continue; const tx = -nz, tz = nx, mx = (p.a[0] + p.b[0]) / 2 + nx * 2, mz = (p.a[1] + p.b[1]) / 2 + nz * 2, c = w.i(mx, mz); if (c < 0 || w.g[c] === 1) continue; // solo dove c'è aria davanti
      const an = Math.atan2(-tz, tx), G = griglia(f, L, H, s), at = (u, o, y, sx, sy, sz, col, x = {}) => ({ x: a[0] + tx * u + nx * o, z: a[1] + tz * u + nz * o, y: q + y, sx, sy, sz, a: an, c: col, n, ...x }), h = i => hash(k * 97 + i), via = !!w.via[c];
      if ((p.dx || L > 7) && f !== 5) V.push(at(L - .16, .07, H / 2 - .1, .1, H - .3, .1, RAME[Math.floor(h(1) * 4)]));
      const balcone = (b, ip, lar, spo, pietra) => { const y = G.pt + ip * G.ph, u = (b + .5) * G.bw, l = Math.min(lar, G.bw * .94), M = p.f === 5 ? N : V; M.push(at(u, spo / 2, y + .06, l, .13, spo, pietra ? '#d9d2c0' : f === 5 ? '#b9b4a8' : '#a39a88')); if (pietra) { for (const d of [-1, 1]) M.push(at(u + d * l * .36, spo * .35, y - .2, .18, .4, spo * .7, '#cfc7b4')); M.push(at(u, spo - .07, y + .95, l, .1, .16, '#ddd6c4')); }
        const F = f === 5 && h(9) < .4; if (F) M.push(at(u, spo - .03, y + .6, l, .85, .05, ['#b8b2a2', '#8f9a94', '#c2a67e'][Math.floor(h(12) * 3)]), at(u - l / 2, spo / 2, y + .6, .05, .85, spo, '#b0aa9b'), at(u + l / 2, spo / 2, y + .6, .05, .85, spo, '#b0aa9b'));
        else R.push(at(u, spo - .03, y + .6, l, .95, 1, '#1c1e1c', { m: f === 5, t: pietra }), at(u - l / 2, spo / 2, y + .6, spo, .95, 1, '#1c1e1c', { a: an + Math.PI / 2, m: f === 5, t: pietra }), at(u + l / 2, spo / 2, y + .6, spo, .95, 1, '#1c1e1c', { a: an + Math.PI / 2, m: f === 5, t: pietra }));
        if (!pietra && h(b * 3 + ip * 7 + 20) < .3) for (let i = 0; i < 3; i++) M.push(at(u + (i - 1) * l * .28, spo + .06, y + .92, l * .22, .22, .2, FIORI[Math.floor(h(b + ip * 5 + i + 30) * 5)])); };
      if (G.nb && G.fh > .4 && via) {
        if (f === 1 && G.nb > 2 && h(2) < .55) balcone(Math.floor(G.nb / 2), 0, 2.6, .95, true);
        else if (f === 2 && h(2) < .5) for (let b = 0; b < G.nb; b++) { if (h(b + 40) < .45) balcone(b, 0, 1.75, .7); if (G.piani > 2 && h(b + 60) < .16) balcone(b, 1, 1.75, .7); }
        else if (f === 4 && h(2) < .75) for (let i = 0; i < G.piani - 1; i++) balcone(Math.floor(G.nb / 2), i, 2.1, .8, h(3) < .4);
        else if (f === 0 && h(2) < .16) balcone(Math.floor(h(5) * G.nb), Math.floor(h(6) * G.piani), 1.5, .65);
      }
      if (f === 5 && h(2) < .8) for (let b = 0; b < G.nb; b++) if (h(b + 40) < .42) for (let i = 0; i < G.piani; i++) balcone(b, i, 3, 1.15);
      if (via) for (let b = 0; b < G.nb; b++) { // botteghe: la stessa scelta dello shader
        const r = h21(b + s * 53, 3), u = (b + .5) * G.bw; const bottega = !w.m.zona && (f === 0 || f === 2 || f === 4 ? r >= .2 && r < .62 : f === 3 ? r >= .3 && r < .5 : f === 5 ? r >= .12 && r < .74 : false); if (!bottega) continue;
        const lw = Math.min(G.bw * .42, 1.9); if (h(b + 80) < .3) { const col = TENDE[Math.floor(h(b + 90) * 6)]; V.push(at(u, .62, Math.min(2.75, G.pt - .95) + .02, lw * 2 + .2, .05, 1.3, col, { rx: -.42 }), at(u, 1.2, Math.min(2.75, G.pt - .95) - .37, lw * 2 + .2, .22, .04, col)); } else if (h(b + 100) < .3) { V.push(at(u + lw * .9, .42, G.pt - .15, .05, .06, .84, '#1c1e1c'), at(u + lw * .9, .48, G.pt - .52, .09, .6, .62, TENDE[Math.floor(h(b + 110) * 6)])); }
      }
      if ((f === 5 || f === 0 || f === 2) && h(7) < (via ? .1 : .3)) N.push(at((Math.floor(h(8) * G.nb) + 1) * G.bw - .5, .2, G.pt + Math.floor(h(10) * G.piani) * G.ph + .45, .8, .55, .32, '#d9d8d2'));
    }
    this.m.edifici.forEach((e, n) => { if (e.v || e.m || e.h < 7 || hash(n * 43) > .5) return; const [x, z] = e.p[Math.floor(hash(n * 47) * e.p.length)], cx = e.p.reduce((t, p) => t + p[0], 0) / e.p.length, cz = e.p.reduce((t, p) => t + p[1], 0) / e.p.length, X = x + (cx - x) * .3, Z = z + (cz - z) * .3, y = this.cime[n], a = hash(n) * 3; if (w.g[w.i(X, Z)] !== 1) return; N.push({ x: X, z: Z, y: y + 1.3, sx: .05, sy: 2.8, sz: .05, a, c: '#8a8c8c', n }, { x: X, z: Z, y: y + 2.5, sx: 1.1, sy: .04, sz: .04, a, c: '#8a8c8c', n }, { x: X, z: Z, y: y + 2.2, sx: .7, sy: .04, sz: .04, a, c: '#8a8c8c', n }); }); // antenne
    this.orna = [...this.aZone(V, materiale({})), ...this.aZone(N, materiale({}, { colore: 'if(uEpoca<1945.) discard;' }))];
    const ferro = materiale({ side: T.DoubleSide }, { attr: 'varying vec2 vQ;', vert: 'vQ=vec2((uv.x-.5)*length(instanceMatrix[0].xyz),uv.y);', testa: 'varying vec2 vQ;', colore: 'if(diffuseColor.b>.13&&uEpoca<1945.) discard; { float o=max(step(.95,vQ.y),1.-step(.05,vQ.y)), b=step(.8,fract(vQ.x*8.5)), k=fine(vQ,.12); if(max(o,b)<.5&&(k>.4||h21(floor(gl_FragCoord.xy))>.36)) discard; }' });
    for (const r of R) r.c = r.m ? '#686a6e' : r.t ? '#c8c0ae' : '#17191a'; this.orna.push(...this.aZone(R, ferro, new T.PlaneGeometry(1, 1), 0)); this.fini.push(...this.orna);
  }
  // Tante copie divise in riquadri di 220 m: quelli fuori dallo sguardo non si disegnano
  aZone(lista, mat, g = new T.BoxGeometry(1, 1, 1), ombra = 2) {
    const Q = new Map(), o = new T.Object3D(), C = new T.Color(); for (const b of lista) { const k = Math.floor(b.x / 220) + '_' + Math.floor(b.z / 220); if (!Q.has(k)) Q.set(k, []); Q.get(k).push(b); }
    return [...Q.values()].map(l => { const M = new T.InstancedMesh(g, mat, l.length); l.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(b.rx || 0, b.a || 0, 0, 'YXZ'); o.scale.set(b.sx, b.sy, b.sz); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, C.set(b.c)); }); M.computeBoundingSphere(); M.userData.di = l.map(b => b.n); return this.add(M, ombra); });
  }
  // Ponti e porte del castello: dove la strada passa la cinta
  castello() {
    const w = this.w, sc = [], legno = '#6b4a2c', q = (x, z) => w.quota(x, z), marmo = materiale({ color: '#e6e0d2' }), buio = materiale({ color: '#17140f' });
    for (const v of w.varchi) {
      const a = Math.atan2(v.ux, v.uz), px = v.uz, pz = -v.ux, y = q(v.x, v.z);
      if (v.c === 'pedestrian') { // ponte in pietra con parapetti e arcate
        const L = v.n === 1 ? 15 : 7; for (const s of [-1, 1]) {
          for (let k = 0; k < L; k += 2.5) { const x = v.x + v.ux * (k + 1.5) + px * s * (v.l + .1), z = v.z + v.uz * (k + 1.5) + pz * s * (v.l + .1); sc.push({ x, z, y: y - 2.6, sx: .7, sy: 7.2, sz: 2.55, a, c: v.n === 1 ? '#b8ac94' : legno }); if (k % 5 === 0) sc.push({ x, z, y: y + 1.2, sx: .9, sy: .7, sz: .9, a, c: '#d8d0be' }); }
          for (const k of v.n === 1 ? [4.5, 10.5] : [4]) { const o = new T.Mesh(new T.CylinderGeometry(1.9, 1.9, .3, 20), buio); o.position.set(v.x + v.ux * k + px * s * (v.l + .38), y - 3.6, v.z + v.uz * k + pz * s * (v.l + .38)); o.rotation.set(0, a, Math.PI / 2, 'YXZ'); this.add(o, 2); }
        }
      }
      if (v.n === 1) { // portale bianco
        const H = v.c === 'pedestrian' ? 7.5 : 4.5; for (const s of [-1, 1]) { const o = new T.Mesh(new T.BoxGeometry(2.4, H, 2.6), marmo); o.position.set(v.x + px * s * (v.l + .9), y + H / 2 - 1, v.z + pz * s * (v.l + .9)); o.rotation.y = a; this.add(o, 3); }
        const t = new T.Mesh(new T.BoxGeometry(v.l * 2 + 4.6, 1.7, 2.8), marmo); t.position.set(v.x, y + H - .4, v.z); t.rotation.y = a; this.add(t, 3); if (H > 5) { const f = new T.Mesh(new T.CylinderGeometry(.01, v.l + 1.8, 1.8, 4, 1).rotateY(Math.PI / 4), marmo); f.scale.z = .35; f.position.set(v.x, y + H + 1.3, v.z); f.rotation.y = a; this.add(f, 3); }
      }
    }
    this.scatole(sc, this.pietra);
  }
  dettagli(v) { uni.uDett.value = v; if (this.verde) this.verde.liv = v; for (const o of this.fini || []) o.visible = v > 0; }
  // Fa sparire (o rimette) alcuni edifici della mappa: serve alle epoche in cui non c'erano ancora
  togli(lista, bassi = []) { // bassi = [[numero, altezza]]: edifici da abbassare invece che togliere
    for (const [g, inizi] of this.pezzi) { const p = g.attributes.position; for (const [i, v] of g.userData.via || []) p.array.set(v, i); g.userData.via = []; for (const [A, i, v] of g.userData.rid || []) { A.array.set(v, i); A.needsUpdate = true; } g.userData.rid = []; for (const [n, max] of bassi) { const giu = t => t <= max ? t : max + (t - max) * .1; const a = inizi[n], b = inizi[n + 1] ?? p.array.length; if (!(b > a)) continue; const e = this.m.edifici[n], q = e.p.reduce((t, c) => t + this.w.quota(...c), 0) / e.p.length; g.userData.via.push([a, p.array.slice(a, b)]); const mu = g.attributes.aInf, uv = g.attributes.aUv; if (mu) for (const [A, d] of [[uv, 2], [mu, 4]]) { g.userData.rid.push([A, a / 3 * d, A.array.slice(a / 3 * d, b / 3 * d)]); A.needsUpdate = true; }
        for (let i = a + 1; i < b; i += 3) { const y = p.array[i], t = q + giu(y - q); p.array[i] = t; if (mu) { const v = (i - 1) / 3; uv.array[v * 2 + 1] += t - y; if (mu.array[v * 4 + 1] < 89) mu.array[v * 4 + 1] = giu(mu.array[v * 4 + 1]); } } } for (const n of lista) { const a = inizi[n], b = inizi[n + 1] ?? p.array.length; if (b > a) { g.userData.via.push([a, p.array.slice(a, b)]); p.array.fill(0, a, b); } } p.needsUpdate = true; }
    if (this.comignoli) { const via = new Set([...lista, ...bassi.map(b => b[0])]), { o, di } = this.comignoli; this.filtra(o, i => !via.has(di[i])); for (const M of this.orna || []) this.filtra(M, i => !via.has(M.userData.di[i])); } // comignoli e balconi seguono la loro casa
  }
  // Mostra solo le copie per cui f(i, x, z) è vera
  filtra(o, f) { const b = o.userData.base ??= o.instanceMatrix.array.slice(), a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) if (f(i, b[i * 16 + 12], b[i * 16 + 14])) a.set(b.subarray(i * 16, i * 16 + 16), i * 16); else a.fill(0, i * 16, i * 16 + 12); o.instanceMatrix.needsUpdate = true; }
  zone(rioni) { rioni.forEach((r, i) => uni.uRioni.value[i].set(r.x, r.z, r.preso ? 1 : 0)); }
  scatole(lista, mat, ombra) { // tante scatole {x,y,z,sx,sy,sz,a,c} in una sola mesh
    const g = new T.BoxGeometry(1, 1, 1), M = new T.InstancedMesh(g, mat, lista.length), o = new T.Object3D(), C = new T.Color();
    lista.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(b.rx || 0, b.a || 0, 0, 'YXZ'); o.scale.set(b.sx, b.sy, b.sz); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, C.set(b.c)); });
    M.frustumCulled = false; return this.add(M, ombra ?? 3);
  }
  // Mura come nastri continui (due facce, cima, testate): niente giunti a vista quando si aprono
  muri() {
    const w = this.w, anelli = [w.cinta, w.mastio].map(r => ({ p: [...r, r[0]], m: 2 })), vicino = (p, r) => { for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], X = b[0] - a[0], Z = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * X + (p[1] - a[1]) * Z) / (X * X + Z * Z || 1))); if (Math.hypot(a[0] + X * t - p[0], a[1] + Z * t - p[1]) < 4.5) return true; } return false; };
    const nastro = (lista, chiaro) => {
      const pos = [], col = [], C = new T.Color(), quad = (a, b, c, d, k) => { C.set(k); for (const q of [a, b, c, a, c, d]) { pos.push(...q); col.push(C.r, C.g, C.b); } };
      for (const m of lista) {
        const P = [], half = m.m === 2 ? 1.25 : m.m ? .7 : .25, base = m.m ? '#b7ab93' : '#9c9382'; for (let i = 0; i + 1 < m.p.length; i++) { const [a, b] = [m.p[i], m.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.2)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P.push(m.p.at(-1));
        const N = P.length, giro = m.m === 2, S = P.map((p, i) => {
          const u = P[i ? i - 1 : giro ? N - 2 : 0], v = P[i < N - 1 ? i + 1 : giro ? 1 : N - 1], n1 = Math.hypot(p[0] - u[0], p[1] - u[1]) || 1, n2 = Math.hypot(v[0] - p[0], v[1] - p[1]) || 1; let x = (p[0] - u[0]) / n1 + (v[0] - p[0]) / n2, z = (p[1] - u[1]) / n1 + (v[1] - p[1]) / n2; const l = Math.hypot(x, z) || 1; x /= l; z /= l;
          const q = w.quota(...p), A = w.quota(p[0] - z * 3, p[1] + x * 3), B = w.quota(p[0] + z * 3, p[1] - x * 3), su = giro ? Math.max(A, B, q) + 1.1 : q + m.h - .2, o = Math.min(1.6, 2 / Math.max(.8, l)) * half, sp = giro ? 1.35 : 1; // le mura del castello sono a scarpa
          return { s: [p[0] - z * o, su, p[1] + x * o], d: [p[0] + z * o, su, p[1] - x * o], S: [p[0] - z * o * sp, Math.min(A, q) - 1.5, p[1] + x * o * sp], D: [p[0] + z * o * sp, Math.min(B, q) - 1.5, p[1] - x * o * sp] };
        });
        const ok = i => { if (i < 0 || i + 1 >= N) return false; const c = w.i((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); return c >= 0 && w.g[c] !== 0 && !(giro && w.g[c] === 1); };
        for (let i = 0; i + 1 < N; i++) if (ok(i)) { const a = S[i], b = S[i + 1]; quad(a.S, b.S, b.s, a.s, base); quad(b.D, a.D, a.d, b.d, base); quad(a.s, b.s, b.d, a.d, chiaro); if (!ok(i - 1)) quad(a.D, a.S, a.s, a.d, base); if (!ok(i + 1)) quad(b.S, b.D, b.d, b.s, base); }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
    };
    const colore = /* glsl */`vec3 nw=normalize(cross(dFdx(vMondo),dFdy(vMondo))); float st=.72+.35*rum(vec2(vMondo.x+vMondo.z,vMondo.y*2.)*1.7);
      if(abs(nw.y)<.5){ float r=floor(vMondo.y/.5); vec2 e=vec2(dot(vMondo.xz,normalize(vec2(-nw.z,nw.x)))/1.05+.5*mod(r,2.),vMondo.y/.5),f=fract(e); float gi=smoothstep(0.,.06,f.x)*smoothstep(1.,.94,f.x)*smoothstep(0.,.12,f.y)*smoothstep(1.,.88,f.y), ff=fine(e*.5,.2); st*=mix(.92,mix(.62,1.,gi)*(.8+.35*h21(floor(e))),ff); }
      diffuseColor.rgb*=st;`, luce = { vertexColors: true, side: T.DoubleSide, shadowSide: T.DoubleSide };
    this.colPietra = colore; this.pietra = materiale({}, { colore });
    this.add(new T.Mesh(nastro(this.m.muri.filter(m => !(m.m && anelli.some(r => m.p.filter(p => vicino(p, r.p)).length >= m.p.length * .6))), '#c9bfa8'), materiale(luce, { colore })));
    this.add(new T.Mesh(nastro(anelli, '#d9cfb8'), materiale(luce, { colore, chioma: true })));
  }
  arredo() {
    const w = this.w, m = this.m, q = (x, z) => w.quota(x, z), sc = [], AUTO = ['#b8bcc0', '#2b2f36', '#8c1d1d', '#1f3f6e', '#d8d8d4', '#4b5a4a', '#5c5f66', '#c9b68a'];
    const au = []; for (const a of w.auto) {
      const y = q(a.x, a.z), s = Math.sin(a.a), c = Math.cos(a.a), col = AUTO[Math.floor(a.c * 8)], pan = a.c > .3 && a.c < .36; if (pan) for (const [j, colC] of [[-1, '#3f5f45'], [1, a.c < .33 ? '#5b6166' : '#c9a227']]) { // due cassonetti con coperchio e ruote
        const cx = a.x + s * .82 * j, cz = a.z + c * .82 * j; au.push({ x: cx, z: cz, y: y + .72, sx: 1.05, sy: .95, sz: 1.42, a: a.a, c: colC }, { x: cx, z: cz, y: y + 1.24, sx: 1.16, sy: .1, sz: 1.5, a: a.a, c: '#2c3230' }); for (const [i, k] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) au.push({ x: cx + c * .4 * i + s * .55 * k, z: cz - s * .4 * i + c * .55 * k, y: y + .12, sx: .12, sy: .24, sz: .24, a: a.a, c: '#101010' }); }
      else { au.push({ x: a.x, z: a.z, y: y + .62, sx: 1.72, sy: .62, sz: 4.1, a: a.a, c: col }, { x: a.x - s * .25, z: a.z - c * .25, y: y + 1.12, sx: 1.5, sy: .5, sz: 2.1, a: a.a, c: '#1a1e22' }, { x: a.x - s * .25, z: a.z - c * .25, y: y + 1.39, sx: 1.4, sy: .06, sz: 1.8, a: a.a, c: col }); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) au.push({ x: a.x + c * .78 * i + s * 1.3 * j, z: a.z - s * .78 * i + c * 1.3 * j, y: y + .3, sx: .24, sy: .6, sz: .6, a: a.a, c: '#101010' }); }
    }
    // lampioni nelle vie pedonali e tavolini nelle piazze
    let k = 0; const lum = [];
    for (const s of m.strade) if (/pedestrian|living|residential|tertiary/.test(s.c) && !s.g && s.l >= 3.5) for (let i = 0; i + 1 < s.p.length; i++) {
      const [a, b] = [s.p[i], s.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 14) continue; const lato = hash(++k) > .5 ? 1 : -1, x = (a[0] + b[0]) / 2 - (b[1] - a[1]) / L * (s.l / 2 + .4) * lato, z = (a[1] + b[1]) / 2 + (b[0] - a[0]) / L * (s.l / 2 + .4) * lato; if (!w.libero(x, z)) continue;
      const y = q(x, z); sc.push({ x, z, y: y + 1.9, sx: .11, sy: 3.8, sz: .11, c: '#1d2320' }, { x, z, y: y + .25, sx: .3, sy: .5, sz: .3, c: '#1d2320' }); lum.push({ x, z, y: y + 3.95, sx: .34, sy: .42, sz: .34, c: '#ffd9a0' });
    }
    const tav = []; for (const r of w.rioni) for (let i = 0; i < 16; i++) { const an = hash(++k * 3) * 6.28, d = 9 + hash(k * 5) * 9, x = r.x + Math.cos(an) * d, z = r.z + Math.sin(an) * d; if (!w.libero(x, z)) continue; const y = q(x, z), giu = hash(k * 9) < .4; tav.push({ x, z, y: y + (giu ? .35 : .74), sx: .75, sy: .06, sz: .75, a: an, rx: giu ? 1.4 : 0, c: '#c9c3b4' }); if (!giu) tav.push({ x, z, y: y + .37, sx: .07, sy: .74, sz: .07, c: '#33302c' }); tav.push({ x: x + .8, z, y: y + .25, sx: .4, sy: .5, sz: .4, a: an, c: '#6b4a2c' }); } this.tavolini = this.scatole(tav, materiale({}, { taglio: false }));
    this.auto = this.scatole(au, materiale({}, { taglio: false })); const pali = this.scatole(sc, materiale({}, { taglio: false }));
    const luci = this.scatole(lum, materiale({}, { taglio: false, luce: 'totalEmissiveRadiance+=diffuseColor.rgb*(.15+1.6*uNotte);' }), 0);
    this.lampioni = [pali, luci];
    this.verde = new Verde(this); this.gruppo.add(this.verde.gruppo);
  }
  monumenti() {
    const mat = (c, taglio = true) => materiale({ color: c, side: T.DoubleSide }, { taglio }), piombo = mat('#6f7d7b'), marmo = mat('#ddd6c6'), bronzo = mat('#3f5248'), cotto = materiale({ color: '#8d5f49', side: T.DoubleSide }, { colore: this.colPietra });
    const M = (g, m, x, y, z, s) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (s) o.scale.set(...s); return this.add(o, 3); }, cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), cupola = new T.SphereGeometry(1, 28, 12, 0, 6.2832, 0, 1.5708), sca = (a, b, c) => new T.BoxGeometry(a, b, c);
    this.m.edifici.forEach((e, n) => {
      if (!e.m) return; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of e.p) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
      const x = (a + b) / 2, z = (c + d) / 2, y = this.cime[n], L = b - a, P = d - c, r = Math.min(L, P);
      if (/^(duomo|loggia|torre-littoria|capitolium)/.test(e.m)) return; // li costruisce piazze.js
      if (e.m === 'duomo-nuovo') { const R = r * .24; M(cyl(R, R, 12, 28), marmo, x, y + 5, z); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; M(sca(.9, 9, .9), marmo, x + Math.cos(t) * (R + .3), y + 5.5, z + Math.sin(t) * (R + .3)); } M(cupola, piombo, x, y + 11, z, [R * 1.05, R * 1.25, R * 1.05]); M(cyl(1.4, 1.6, 5, 10), marmo, x, y + 11 + R * 1.25 + 1.5, z); M(cupola, piombo, x, y + 15 + R * 1.25, z, [1.6, 2, 1.6]); }
      else if (e.m === 'duomo-vecchio') { M(cyl(r * .27, r * .27, 9, 32), marmo, a + L * .32, y + 3, z); M(cyl(.6, r * .29, 5, 32), cotto, a + L * .32, y + 10, z); }
      else if (e.m === 'loggia') { M(cupola, piombo, x, y - .2, z, [L * .43, 11, P * .43]); M(sca(L * .3, 2.4, P * .16), piombo, x, y + 10.4, z); for (let i = 0; i < 9; i++) for (const s of [c + .6, d - .6]) M(sca(.5, 2, .5), marmo, a + 1.5 + (L - 3) * i / 8, y + .8, s); }
      else if (e.m === 'torre' || e.m === 'pallata') { for (let i = 0; i < 4; i++) for (const [X, Z] of [[a + .7 + (L - 1.4) * i / 3, c + .5], [a + .7 + (L - 1.4) * i / 3, d - .5], [a + .5, c + .7 + (P - 1.4) * i / 3], [b - .5, c + .7 + (P - 1.4) * i / 3]]) M(sca(.9, 1.6, .9), marmo, X, y + .7, Z); if (e.m === 'pallata') { M(cyl(1.3, 1.5, 4, 8), marmo, x, y + 2, z); M(cyl(0, 1.7, 2.2, 8), piombo, x, y + 5, z); } }
      else if (e.m === 'mirabella') { const R = r / 2 + .12, g = this.w.quota(x, z) - 1, h = y - 7 - g, tm = c => materiale({ color: c, side: T.DoubleSide }, { colore: this.colPietra, chioma: 'foglie' }), mattone = tm('#b39480'), sasso = tm('#b9b2a2'); /* pietra sotto, mattone in cima; vicino al giocatore diventa trasparente tutta insieme */ if (h > 0) M(cyl(R, R + .25, h, 24), sasso, x, g + h / 2, z); M(cyl(R, R, 7, 24), mattone, x, y - 3.5, z); M(cyl(R + .35, R, .8, 24), mattone, x, y + .3, z); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; M(sca(.7, .9, .7), mattone, x + Math.cos(t) * R, y + 1.1, z + Math.sin(t) * R); } ['#1d8a45', '#1c62b7', '#c1272d'].forEach((c, i) => { M(cyl(.06, .06, 5, 6), piombo, x + i - 1, y + 3, z); M(sca(1.5, .9, .05), mat(c), x + i - .2, y + 5, z + i * .3); }); }
      else if (e.m === 'tonda') { const R = r / 2, basso = R > 7; for (let i = 0, N = Math.round(R * 4.2); i < N; i++) { const t = i / N * 6.283; const b = M(sca(.45, 1.5, .8), marmo, x + Math.cos(t) * (R + .3), y - 2.4, z + Math.sin(t) * (R + .3)); b.rotation.y = -t + 1.57; } M(new T.CylinderGeometry(R + .8, R + .8, 2, 36, 1, true), marmo, x, y - .8, z); if (basso) M(cyl(R + .7, R + .7, .2, 36), marmo, x, y - .3, z); else M(cyl(.3, R + 1.2, 2.6, 36), cotto, x, y + 1.4, z); }
      
    });
    const w = this.w, mS = mat('#ddd6c6', false), bS = mat('#3f5248', false), aS = mat('#4f8a96', false); // le statue stanno in quartieri.js
    { // la locomotiva della Brescia-Edolo, sul bastione
      const [x, z] = w.xy({ lat: 45.54235, lon: 10.2234 }), y = w.quota(x, z), nero = mat('#1c1f22', false), rosso = mat('#b3261e', false), o = M(cyl(.85, .85, 5, 16), nero, x, y + 2.1, z); o.rotation.z = Math.PI / 2; M(sca(7.4, .35, 2), rosso, x - .4, y + 1.15, z); M(sca(2.2, 2.4, 2.2), nero, x - 3, y + 2.5, z); M(cyl(.3, .22, 1.7, 10), nero, x + 1.9, y + 3.6, z); M(cyl(.45, .45, .9, 12), nero, x + .2, y + 3.1, z);
      for (let i = 0; i < 3; i++) for (const s of [-.95, .95]) { const q = M(cyl(.62, .62, .18, 16), rosso, x - 1.8 + i * 1.7, y + .65, z + s); q.rotation.x = Math.PI / 2; }
    }
    for (const [x, z] of this.m.fontane) { const y = w.quota(x, z); M(cyl(1.7, 1.9, .8, 16), mS, x, y + .4, z); M(cyl(1.5, 1.5, .1, 16), aS, x, y + .82, z); M(cyl(.2, .35, 1.8, 8), mS, x, y + 1, z); }
  }
}
