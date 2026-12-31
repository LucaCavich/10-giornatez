// Il resto di Brescia, fuori dal centro storico: si carica a riquadri attorno al punto scelto (dati/citta, fatti da strumenti/importa-citta.mjs).
// Nel 1975 il terreno è la foto aerea vera; nel 1954 i campi, i boschi e i filari rilevati dal volo GAI. Quali case c'erano è una stima nostra.
import * as T from 'three';
import { Bosco } from './verde.js?myc7gjv8';
import { ANNO, CAMPO, dentroStadio, solidi, Stadio } from './stadio.js?myc7gjv8';
import { hash, Mondo } from './mondo.js?myc7gjv8';
import { Citta, materiale, uni } from './citta.js?myc7gjv8';
import { Cantiere } from './piazze.js?myc7gjv8'; import { segna, spiana } from './notevoli-dati.js?myc7gjv8'; import { vede } from './notevoli.js?myc7gjv8';

export const RAGGIO = 330, LATO = 500;
export const EPOCHE_ZONA = [
  { anno: 1954, titolo: 'Quando qui era campagna', filtro: 'saturate(.86) sepia(.16) contrast(1.03)', luce: .5, n: {} },
  { anno: 1975, titolo: 'La città che cresce', filtro: 'sepia(.22) saturate(1.02) contrast(1.05)', luce: .5, n: {} },
  { anno: 2026, titolo: 'Oggi', filtro: '', luce: .4, n: {} },
];
let ind = null; export const indice = async () => ind ??= await (await fetch('dati/citta/indice.json')).json();
const cassetto = new Map(); const riquadro = (i, j) => { const k = i + '_' + j; if (!cassetto.has(k)) { cassetto.set(k, ind.riquadri.includes(k) ? fetch(`dati/citta/${k}.json`).then(r => r.ok ? r.json() : null).catch(() => { cassetto.delete(k); return null; }) : Promise.resolve(null)); if (cassetto.size > 40) cassetto.delete(cassetto.keys().next().value); } return cassetto.get(k); };
const pti = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i] / 10, l[i + 1] / 10]); return o; };
const TIPO = ['', 'chiesa', '', 'moderno', 'moderno'];
export const fotoAerea = k => ind?.riquadri.includes(k) ? `dati/citta/a75/${k}.webp` : null;

// Mette insieme i riquadri attorno a (x, z) nello stesso formato di dati/mappa.json
export async function mappaZona(x, z, nome, k) {
  await indice(); const B = [x - RAGGIO, z - RAGGIO, x + RAGGIO, z + RAGGIO], i0 = Math.floor(B[0] / LATO), i1 = Math.floor(B[2] / LATO), j0 = Math.floor(B[1] / LATO), j1 = Math.floor(B[3] / LATO), tt = []; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) tt.push(riquadro(i, j));
  const L = (await Promise.all(tt)).filter(Boolean); if (!L.length) throw new Error('zona vuota');
  const m = { zona: true, nome, k, box: B, edifici: [], strade: [], muri: [], verde: [], acqua: [], alberi: [], piazze: [], fontane: [], binari: [], usi: [], filari: [], chiome: [], recinti: [], cancelli: [], orig: { lat: 45.5392, lon: 10.2215, mlat: 111132, mlon: 111320 * Math.cos(45.5392 * Math.PI / 180) } }, gia = { s: new Set(), v: new Set(), w: new Set(), f: new Set(), b: new Set() };
  const vic = p => p.some(q => q[0] > B[0] - 20 && q[0] < B[2] + 20 && q[1] > B[1] - 20 && q[1] < B[3] + 20), una = (s, id) => !s.has(id) && s.add(id);
  for (const t of L) {
    for (const [h, tp, c, p, b, n] of t.e) { const P = pti(p); if (!P.every(q => q[0] > B[0] + 2 && q[0] < B[2] - 2 && q[1] > B[1] + 2 && q[1] < B[3] - 2)) continue; const e = { p: P, h: /^Torre (Cimabue|Raffaello|Michelangelo|Tiziano)$/.test(n || '') ? 57 : h / 10, c54: c & 1, c75: c >> 1 & 1 }; if (b?.length) e.b = b.map(pti); if (n) e.n = n; if (TIPO[tp]) e.t = TIPO[tp]; else if (!(c & 1) && h > 135) e.t = 'moderno'; m.edifici.push(e); }
    for (const [id, c, l, s, n, g, p] of t.s) { if (!una(gia.s, id)) continue; const P = pti(p); if (!vic(P)) continue; const o = { p: P, l, s, c }; if (n) o.n = t.n[n - 1]; if (g) o.g = 1; m.strade.push(o); }
    for (const [id, b, p] of t.v) if (una(gia.v, id)) { const P = pti(p); m.verde.push({ p: P, bosco: b }); } for (const [id, p] of t.w) if (una(gia.w, id)) m.acqua.push(pti(p)); for (const [id, p] of t.b) if (una(gia.b, id)) m.binari.push(pti(p));
    for (const [id, p] of t.f) if (una(gia.f, id)) { const P = pti(p); if (vic(P)) m.filari.push(P); } for (const q of pti(t.a)) if (vic([q])) m.alberi.push(q); { const K = t.k || []; for (let i = 0; i < K.length; i += 4) if (vic([[K[i] / 10, K[i + 1] / 10]])) m.chiome.push(K[i], K[i + 1], K[i + 2], K[i + 3]); } for (const q of t.r || []) if (vic(pti(q[2]))) m.recinti.push(q); for (const q of t.c || []) if (vic([[q[0] / 10, q[1] / 10]])) m.cancelli.push(q);
    for (const [n, c, ...r] of t.u) m.usi.push({ n, c, r: r.map(pti) });
  }
  cascine(m); const passo = 25, nx = Math.ceil(2 * RAGGIO / passo) + 1, v = [], per = new Map(L.map(t => [t.i + '_' + t.j, t])); let ult = L[0].q[0] / 10;
  for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) { const X = B[0] + i * passo, Z = B[1] + j * passo, a = Math.floor(X / LATO), b = Math.floor(Z / LATO), t = per.get(a + '_' + b); if (t) { const u = Math.min(19.999, (X / LATO - a) * 20), w = Math.min(19.999, (Z / LATO - b) * 20), p = u | 0, q = w | 0, f = u - p, g = w - q, k = q * 21 + p, Q = t.q; ult = ((Q[k] * (1 - f) + Q[k + 1] * f) * (1 - g) + (Q[k + 21] * (1 - f) + Q[k + 22] * f) * g) / 10; } v.push(ult); }
  if (CAMPO.every(q => q[0] > B[0] + 45 && q[0] < B[2] - 45 && q[1] > B[1] + 45 && q[1] < B[3] - 45)) { // il Rigamonti: terreno in piano, niente alberi o strade sugli spalti
    const qui = v.map((_, n) => dentroStadio(B[0] + n % nx * passo, B[1] + Math.floor(n / nx) * passo, 1.3)), mq = v.filter((_, n) => qui[n]).reduce((a, b) => a + b, 0) / qui.filter(Boolean).length; qui.forEach((d, n) => { if (d) v[n] = mq; });
    const K = m.chiome; m.chiome = []; for (let i = 0; i < K.length; i += 4) if (!dentroStadio(K[i] / 10, K[i + 1] / 10, 1.03)) m.chiome.push(K[i], K[i + 1], K[i + 2], K[i + 3]); m.strade = m.strade.filter(s => !s.p.every(q => dentroStadio(...q))); m.edifici = m.edifici.filter(e => e.p.filter(q => dentroStadio(...q, 1.12)).length < e.p.length * .6); // compreso l'anello dello stadio, che altrimenti diventa una fila di case
    m.verde.push({ p: CAMPO }); m.stadio = { anno: ANNO, solidi: solidi() };
  }
  spiana(m, v, nx, passo); segna(m); const min = Math.min(...v); m.quote = { nx, nz: nx, passo, min, v: v.map(q => q - min) }; return m;
}

// La carta del 1954 segna le aree delle cascine, ma molte sono state demolite: dove non resta nessuna casa di allora ne mettiamo una tipica
// (casa padronale, stalla e portico attorno all'aia). La posizione è quella della carta, la forma è una nostra ricostruzione.
function cascine(m) {
  const D = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; }, cen = p => [p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length], vecchie = m.edifici.filter(e => e.c54).map(e => cen(e.p));
  for (const u of m.usi) { if (String(u.c) !== '11231') continue; const P = u.r[0]; if (vecchie.some(c => D(P, ...c))) continue; let lm = 0, A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > lm) { lm = l; A = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const [cx, cz] = cen(P), C = Math.cos(A), S = Math.sin(A), q = (x, z) => [cx + x * C - z * S, cz + x * S + z * C]; for (const k of [1.15, .9, .7, .5]) { const corpi = [[-19, -17, 19, -8, 7.6], [-19, -8, -10, 17, 6.4], [10, -8, 19, 17, 4.6]].map(([a, b, c, d, h]) => ({ p: [q(a * k, b * k), q(c * k, b * k), q(c * k, d * k), q(a * k, d * k)], h })); if (!corpi.every(e => e.p.filter(v => D(P, ...v)).length >= 3 && e.p.every(v => v[0] > m.box[0] + 3 && v[0] < m.box[2] - 3 && v[1] > m.box[1] + 3 && v[1] < m.box[3] - 3))) continue; for (const e of corpi) m.edifici.push({ ...e, c54: 1, c75: 0, persa: 1 }); break; }
  }
}
const PRINCIPALE = /^(primary|secondary|tertiary)/;
const COLTURA = c => /^11|^12/.test(c) ? '#9a9079' : /^13/.test(c) ? '#b3a78c' : /^14/.test(c) ? '#7c8a55' : /^221/.test(c) ? '#8f8a4e' : /^22/.test(c) ? '#7f8c4a' : /^23/.test(c) ? '#75894a' : /^2/.test(c) ? null : /^31/.test(c) ? '#4f6238' : /^3/.test(c) ? '#85855a' : /^5/.test(c) ? '#5b6f73' : '#8a8a5a';
const SOLCHI = ['#8f8350', '#a89760', '#7c8748', '#6f7f42', '#b5a46c', '#8a7a52', '#97904f'];

// Una Brescia più piccola con gli stessi muri, tetti e strade del centro, ma senza i pezzi fatti su misura
export class CittaZona extends Citta {
  constructor(mondo, centro) { Citta.madre = centro; super(mondo); Citta.madre = null; }
  muri() { this.pietra = Citta.madre.pietra; } castello() {} monumenti() { this.binari(); } facciate() {}
  piazze() { this.matPiazze = Citta.madre.matPiazze; this.parti = {}; const c = this.cantiere = new Cantiere(this.w); if (this.m.note.length) for (const [n, g] of Object.entries(c.fuori())) this.parti[n] = this.add(new T.Mesh(g, this.matPiazze), 3); if (this.m.stadio) { this.stadio = new Stadio(this.w); this.gruppo.add(this.stadio.gruppo); } }
  arredo() { const r = this.w.rioni; this.w.rioni = []; super.arredo(); this.w.rioni = r; }
  binari() { const l = [], w = this.w; for (const p of this.m.binari) for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 8), an = Math.atan2(b[0] - a[0], b[1] - a[1]), px = Math.cos(an), pz = -Math.sin(an); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + .5) / n, z = a[1] + (b[1] - a[1]) * (k + .5) / n; if (x < w.x0 || x > w.x1 || z < w.z0 || z > w.z1) continue; const y = w.quota(x, z); l.push({ x, z, y: y + .06, sx: 2.6, sy: .12, sz: L / n, a: an, c: '#6f675c' }); for (const s of [-1, 1]) l.push({ x: x + px * s * .72, z: z + pz * s * .72, y: y + .2, sx: .08, sy: .16, sz: L / n, a: an, c: '#8b8f93' }); } } if (l.length) this.scatole(l, materiale({}, { taglio: false })); }

  // Ridisegna suolo, tetti e alberi per l'anno chiesto
  async epoca(a, via) {
    for (const n in this.parti) this.parti[n].visible = vede(n, a); this.stadio?.epoca(a); if (this.m.stadio) this.m.stadio.via = a < ANNO; this.giro = (this.giro || 0) + 1; const g = this.giro, w = this.w, tolti = new Set(via), vivi = this.m.edifici.filter((_, i) => !tolti.has(i)); this.togli(via); this.mappaTetti(vivi); uni.uPeriferia.value = 1;
    for (const o of this.lampioni) this.filtra(o, (_, x, z) => a > 2000 || (a > 1960 && vivi.some(e => Math.abs(e.p[0][0] - x) < 40 && Math.abs(e.p[0][1] - z) < 40)));
    const S = 2, W = Math.round((w.x1 - w.x0) * S), c = document.createElement('canvas'); c.width = c.height = W; const k = c.getContext('2d'), poli = (l, f) => { k.beginPath(); for (const p of l) this.traccia(k, p, true, S); k.fillStyle = f; k.fill('evenodd'); };
    const strade = this.m.strade.filter(s => a > 2000 || this.stradaViva(s, vivi)); this.suolo(strade, '#00f', vivi, a > 2000);
    if (a > 2000) uni.uCampagna.value = 0;
    else if (a > 1960) { k.fillStyle = '#6c6c55'; k.fillRect(0, 0, W, W); await Promise.all(this.riquadri().map(([i, j]) => new Promise(ok => { const u = fotoAerea(i + '_' + j); if (!u) return ok(); const im = new Image(); im.onload = () => { k.drawImage(im, (i * LATO - w.x0) * S, (j * LATO - w.z0) * S, LATO * S, LATO * S); ok(); }; im.onerror = ok; im.src = u; }))); if (g !== this.giro) return;
      // la foto è in bianco e nero: tinta di campagna, ma grigia dove era già città e attorno alle case
      k.globalCompositeOperation = 'color'; k.fillStyle = '#7a7846'; k.fillRect(0, 0, W, W); for (const u of this.m.usi) if (/^1[12]/.test(u.c)) poli(u.r, '#8a867e'); k.strokeStyle = '#8a867e'; k.lineJoin = 'round'; k.lineWidth = 14 * S; for (const e of vivi) { k.beginPath(); this.traccia(k, e.p, true, S); k.stroke(); } k.globalCompositeOperation = 'source-over'; uni.uCampagna.value = 2; }
    else {
      k.fillStyle = '#8c8a58'; k.fillRect(0, 0, W, W); for (const u of this.m.usi) { const f = COLTURA(u.c); poli(u.r, f || '#8f8750'); if (f && !/^22/.test(u.c)) continue; // i campi sono strisce lunghe e strette
        k.save(); k.beginPath(); for (const p of u.r) this.traccia(k, p, true, S); k.clip('evenodd'); let X = 1e9, Z = 1e9, X1 = -1e9, Z1 = -1e9; for (const p of u.r[0]) { X = Math.min(X, p[0]); X1 = Math.max(X1, p[0]); Z = Math.min(Z, p[1]); Z1 = Math.max(Z1, p[1]); } const cel = 120; for (let x = Math.floor(X / cel) * cel; x < X1; x += cel) for (let z = Math.floor(Z / cel) * cel; z < Z1; z += cel) { const h = hash(x * 7 + z * 13), an = -.35 + (h < .3 ? 1.57 : 0) + (hash(x + z * 3) - .5) * .2; k.save(); k.beginPath(); k.rect((x - w.x0) * S, (z - w.z0) * S, cel * S, cel * S); k.clip(); k.translate((x + cel / 2 - w.x0) * S, (z + cel / 2 - w.z0) * S); k.rotate(an); for (let q = -90, n = 0; q < 90; n++) { const l = 14 + hash(x + z * 5 + n * 17) * 22; k.fillStyle = SOLCHI[Math.floor(hash(x * 3 + z + n * 31) * SOLCHI.length)]; k.fillRect(-100 * S, q * S, 200 * S, l * S); k.fillStyle = '#0000001c'; for (let r = 0; r < l; r += /^221/.test(u.c) ? 3 : 1.6) k.fillRect(-100 * S, (q + r) * S, 200 * S, .5 * S); q += l; } k.restore(); } k.restore(); }
      uni.uCampagna.value = 1;
    }
    const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; uni.uCampi.value?.dispose?.(); uni.uCampi.value = t; this.piante(a, vivi);
  }
  riquadri() { const w = this.w, o = []; for (let i = Math.floor(w.x0 / LATO); i <= Math.floor(w.x1 / LATO); i++) for (let j = Math.floor(w.z0 / LATO); j <= Math.floor(w.z1 / LATO); j++) o.push([i, j]); return o; }
  // tangenziali e svincoli sono venuti dopo; le altre strade si mostrano se avevano case vicino
  stradaViva(s, vivi) { if (/service|footway|cycleway|steps|motorway|trunk/.test(s.c)) return false; const P = PRINCIPALE.test(s.c), R = P ? 60 : 34; let n = 0, k = 0; for (let i = 0; i + 1 < s.p.length; i++) { const x = (s.p[i][0] + s.p[i + 1][0]) / 2, z = (s.p[i][1] + s.p[i + 1][1]) / 2; k++; if (vivi.some(e => Math.abs(e.p[0][0] - x) < R && Math.abs(e.p[0][1] - z) < R)) n++; } return n >= k * (P ? .25 : .5); }
  piante(a, vivi) {
    const vera = a > 2000; this.verde.gruppo.visible = vera; if (this.filari) { this.gruppo.remove(this.filari.gruppo); this.filari.libera(); this.filari = null; } if (vera) return;
    const w = this.w, l = [], met = (x, z, s) => { const i = w.i(x, z); if (i >= 0 && w.g[i] !== 1 && l.length < 2600) l.push([x, z, s]); };
    if (a < 1960) for (const p of this.m.filari) for (let i = 0, n = 0; i + 1 < p.length; i++) { const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); for (let d = 0; d < L; d += 7) met(p[i][0] + (p[i + 1][0] - p[i][0]) * d / L + (hash(++n * 7 + i) - .5) * 1.6, p[i][1] + (p[i + 1][1] - p[i][1]) * d / L + (hash(n * 3 + i) - .5) * 1.6, .7 + hash(n * 11) * .5); }
    const boschi = a < 1960 ? this.m.usi.filter(u => /^31/.test(u.c)).map(u => u.r[0]) : this.m.verde.filter(v => v.bosco).map(v => v.p); let k = 0; for (const P of boschi) { let X = 1e9, Z = 1e9, X1 = -1e9, Z1 = -1e9; for (const p of P) { X = Math.min(X, p[0]); X1 = Math.max(X1, p[0]); Z = Math.min(Z, p[1]); Z1 = Math.max(Z1, p[1]); } X = Math.max(X, w.x0); Z = Math.max(Z, w.z0); X1 = Math.min(X1, w.x1); Z1 = Math.min(Z1, w.z1); for (let z = Z; z < Z1; z += 7.5) for (let x = X; x < X1; x += 7.5) { const u = x + hash(++k) * 6, v = z + hash(k * 3) * 6; let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; if (d && !w.via[w.i(u, v)]) met(u, v, .8 + hash(k * 11) * .5); } }
    if (a > 1960) for (const q of this.m.alberi) if (hash(Math.round(q[0] * 3 + q[1])) < .5) met(q[0], q[1], .75);
    if (!l.length) return; this.filari = new Bosco(l.map(([x, z, s], i) => [x, w.quota(x, z), z, 6.2 * s, hash(i * 7) < .3 ? 'alto' : 'tondo', 2.1 * s])); this.gruppo.add(this.filari.gruppo);
  }
  libera() { this.gruppo.traverse(o => { if (o.isMesh) { if (!o.geometry.userData.comune) o.geometry.dispose(); o.dispose?.(); } }); }
}

// Scambia sul posto il contenuto di mondo e città: chi li usa (attori, vista, sotto) non si accorge di nulla
const copia = (a, b) => { for (const k of Object.keys(a)) if (!(k in b)) delete a[k]; Object.assign(a, b); }, UNI = ['uSuolo', 'uMappa', 'uAlt', 'uCampagna', 'uPeriferia'];
export class Trasloco {
  constructor(mondo, citta, scena) { this.mo = mondo; this.ci = citta; this.s = scena; this.via = null; }
  get fuori() { return !!this.via; }
  salva() { this.casa = { m: { ...this.mo }, c: { ...this.ci }, u: UNI.map(k => uni[k].value), b: uni.uBox.value.clone() }; }
  async va(x, z, nome, k) {
    const m = await mappaZona(x, z, nome, k); if (!this.via) this.salva(); else { uni.uAlt.value?.dispose?.(); this.s.remove(this.ci.gruppo); this.via.libera(); }
    const w = new Mondo(m); if (this.casa.c.gruppo.parent) this.s.remove(this.casa.c.gruppo); const c = new CittaZona(w, this.casa.c); this.via = c; copia(this.mo, w); c.w = this.mo; copia(this.ci, c); this.ci.epoca = (a, v) => c.epoca.call(this.ci, a, v); for (const k of ['riquadri', 'stradaViva', 'piante', 'binari', 'libera']) this.ci[k] = c[k].bind(this.ci); this.s.add(this.ci.gruppo);
  }
  torna() { if (!this.via) return; this.s.remove(this.ci.gruppo); this.via.libera(); this.via = null; copia(this.mo, this.casa.m); copia(this.ci, this.casa.c); UNI.forEach((k, i) => { uni[k].value = this.casa.u[i]; }); uni.uBox.value.copy(this.casa.b); this.s.add(this.ci.gruppo); }
}
