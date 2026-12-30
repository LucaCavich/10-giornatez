// Mondo di gioco: trasforma la mappa in una griglia calpestabile. Nessuna dipendenza dalla grafica.
import { RELIQUIE } from './reliquie.js?my9yvn57';
import { grigliaForo, quotaForo } from './foro-dati.js?my9yvn57';
import { solidiChiese } from './chiese-dati.js?my9yvn57';
import { ritocca, PORTICI, fascia, METRO_VITTORIA, RAMPA, FONTANA, CENTRO_FONTANA, ARENGARIO, allarga } from './piazze-dati.js?my9yvn57';
export const CELLA = 1.5;
export const hash = n => { let h = Math.imul(n | 0, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// Capisaldi (dove si alza la bandiera). r = risorsa prodotta, v = rioni confinanti: si libera solo ciò che confina con i tuoi
export const RIONI = [
  { id: 'loggia', nome: 'Piazza della Loggia', lat: 45.5398, lon: 10.2201, r: 'tutto', v: 'speri duomo vittoria pallata sanfaustino' },
  { id: 'speri', nome: 'Piazzetta Tito Speri', lat: 45.5401, lon: 10.2217, r: 'memoria', v: 'loggia duomo foro sanfaustino castello' },
  { id: 'duomo', nome: 'Piazza Paolo VI', lat: 45.5387, lon: 10.2213, r: 'memoria', v: 'loggia speri vittoria zanardelli foro' },
  { id: 'vittoria', nome: 'Piazza della Vittoria', lat: 45.5383, lon: 10.2191, r: 'munizioni', v: 'loggia duomo zanardelli martiri pallata' },
  { id: 'pallata', nome: 'Torre della Pallata', lat: 45.5406, lon: 10.2161, r: 'materiali', v: 'loggia vittoria carmine martiri' },
  { id: 'sanfaustino', nome: 'San Faustino', lat: 45.5430, lon: 10.2197, r: 'munizioni', v: 'loggia speri carmine' },
  { id: 'carmine', nome: 'Carmine', lat: 45.5430, lon: 10.2172, r: 'materiali', v: 'pallata sanfaustino' },
  { id: 'foro', nome: 'Piazza del Foro', lat: 45.5392, lon: 10.2256, r: 'memoria', v: 'speri duomo brusato magenta castello' },
  { id: 'zanardelli', nome: 'Corso Zanardelli', lat: 45.5367, lon: 10.2211, r: 'materiali', v: 'duomo vittoria magenta martiri' },
  { id: 'magenta', nome: 'San Barnaba e corso Magenta', lat: 45.5361, lon: 10.2248, r: 'munizioni', v: 'zanardelli foro brusato' },
  { id: 'brusato', nome: 'Piazza Tebaldo Brusato', lat: 45.5377, lon: 10.2294, r: 'materiali', v: 'foro magenta castello' },
  { id: 'martiri', nome: 'San Francesco e corso Martiri', lat: 45.5372, lon: 10.2160, r: 'munizioni', v: 'vittoria pallata zanardelli' },
  { id: 'castello', nome: 'Castello', lat: 45.54300, lon: 10.22484, r: 'munizioni', v: 'speri foro brusato' },
];
// Vie di fuga dei civili: si aprono quando il rione è tuo. Le stazioni della metro sono quelle vere.
export const USCITE = [
  { rione: 'vittoria', nome: 'Metro Vittoria', sigla: 'M', lat: 45.53877, lon: 10.21870, posti: 36 },
  { rione: 'sanfaustino', nome: 'Metro San Faustino', sigla: 'M', lat: 45.54486, lon: 10.22033, posti: 40 },
  { rione: 'pallata', nome: 'Pullman alla Pallata', sigla: 'BUS', lat: 45.5409, lon: 10.2154, posti: 40 },
  { rione: 'martiri', nome: 'Navetta per il treno di Iseo', sigla: 'BUS', lat: 45.5367, lon: 10.2150, posti: 40 },
  { rione: 'brusato', nome: 'Pullman in piazza Brusato', sigla: 'BUS', lat: 45.5380, lon: 10.2288, posti: 40 },
];
// Le tre fermate della metro che cadono dentro la mappa sono quelle vere, nell'ordine vero. Stazione FS sta fuori dai rioni: è sempre aperta.
export const METRO = [
  { id: 'm-sanfaustino', nome: 'San Faustino', rione: 'sanfaustino', lat: 45.54486, lon: 10.22033 },
  { id: 'm-vittoria', nome: 'Vittoria', rione: 'vittoria', lat: 45.53877, lon: 10.21870 },
  { id: 'm-stazione', nome: 'Stazione FS', rione: null, lat: 45.5334, lon: 10.2137 },
];
// Cinta del castello, ricalcata sulle mura di OpenStreetMap. Coppie (est, sud) in centomillesimi di grado da CAST0.
// Dentro il terreno è un terrapieno, fuori c'è il fossato; il secondo anello è il ripiano del Mastio.
const CAST0 = { lat: 45.5452, lon: 10.2222 };
const coppie = t => t.split(' ').map(p => p.split(',').map(Number));
const CINTA = coppie('218,183 213,185 205,176 199,184 211,198 196,213 114,258 122,265 92,301 70,341 181,332 186,331 190,327 190,322 186,319 171,315 174,307 226,312 247,314 299,319 295,331 289,329 281,330 279,334 279,338 281,341 372,371 409,308 408,304 403,301 398,301 394,303 381,310 375,305 462,234 470,239 466,244 466,247 467,249 470,250 474,251 480,250 522,228 532,223 549,215 550,214 549,212 545,211 521,209 494,195 482,194 462,184 455,182 405,164 335,142 330,141 322,139 313,138 296,136 268,137 266,134 262,131 257,131 252,132 248,135 247,138 249,142 252,144 237,162');
const MASTIO = coppie('276,200 273,240 274,249 275,263 280,269 370,261 369,256 368,245 370,241 398,213 404,206 384,200 368,199 332,203 314,207 291,205');
const liscio = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const PORTE = [
  { id: 'soccorso', nome: 'Castello, Porta del Soccorso', lat: 45.5424, lon: 10.2250 },
  { id: 'torrelunga', nome: 'Porta Torrelunga', lat: 45.5362, lon: 10.2310 },
  { id: 'pusterla', nome: 'La Pusterla', lat: 45.5438, lon: 10.2303 },
  { id: 'pile', nome: 'Porta Pile', lat: 45.5449, lon: 10.2196 },
  { id: 'sangiovanni', nome: 'Porta San Giovanni', lat: 45.5415, lon: 10.2119 },
  { id: 'sannazaro', nome: 'Porta San Nazaro', lat: 45.5351, lon: 10.2120 },
  { id: 'alessandro', nome: "Porta Sant'Alessandro", lat: 45.5338, lon: 10.2222 },
];

export class Mondo {
  constructor(m) {
    if (!m.zona) ritocca(m); // le piazze rifatte a mano stanno solo nel centro
    this.m = m;
    [this.x0, this.z0, this.x1, this.z1] = m.box;
    this.W = Math.ceil((this.x1 - this.x0) / CELLA); this.H = Math.ceil((this.z1 - this.z0) / CELLA);
    const N = this.W * this.H;
    this.g = new Uint8Array(N);       // 0 libero, 1 edificio, 2 muro, 3 ingombro, 4 acqua, 5 irraggiungibile
    this.via = new Uint16Array(N); this.nomi = [''];
    this.barr = new Int16Array(N);    // id barricata sulla cella (0 = nessuna)
    this.rilievo(); this.costruisciGriglia();
  }
  xy(p) { const o = this.m.orig; return [(p.lon - o.lon) * o.mlon, -(p.lat - o.lat) * o.mlat]; }
  i(x, z) { const a = Math.floor((x - this.x0) / CELLA), b = Math.floor((z - this.z0) / CELLA); return a < 0 || b < 0 || a >= this.W || b >= this.H ? -1 : b * this.W + a; }
  cx(i) { return this.x0 + (i % this.W + .5) * CELLA; }
  cz(i) { return this.z0 + ((i / this.W | 0) + .5) * CELLA; }
  // Modifiche provvisorie alla griglia (l'arena, le vecchie piazze): ripristina() le annulla
  cambia(c, v) { this.prima ??= new Map(); if (!this.prima.has(c)) this.prima.set(c, this.g[c]); this.g[c] = v; }
  ripristina() { if (!this.prima) return; for (const [c, v] of this.prima) this.g[c] = v; this.prima = null; }
  libero(x, z) { const i = this.i(x, z); return i >= 0 && this.g[i] === 0; }
  nomeVia(x, z) { const i = this.i(x, z); return i < 0 ? '' : this.nomi[this.via[i]]; }
  quota(x, z) { return (this.m.zona ? null : quotaForo(x, z, this.terreno ??= (a, b) => this.suolo(a, b))) ?? this.suolo(x, z); } // dove appoggia i piedi chi cammina
  suolo(x, z) { // terreno + rilievo del castello
    const R = this.ril; let e = 0;
    if (R && x > R.x0 && z > R.z0 && x < R.x1 && z < R.z1) {
      const u = (x - R.x0) / R.p, v = (z - R.z0) / R.p, i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * R.nx + i, d = R.d;
      e = (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + R.nx] * (1 - a) + d[k + R.nx + 1] * a) * b;
    }
    return this.terra(x, z) + e;
  }
  // Le quote pubbliche hanno un punto ogni 15 m e "sciolgono" le mura: qui si ricostruiscono i salti veri
  rilievo() {
    if (this.m.zona) { this.cinta = []; this.mastio = []; this.varchi = []; this.ril = null; return; }
    const o = this.m.orig, X0 = (CAST0.lon - o.lon) * o.mlon, Z0 = -(CAST0.lat - o.lat) * o.mlat, met = l => l.map(([a, b]) => [X0 + a * 1e-5 * o.mlon, Z0 + b * 1e-5 * o.mlat]);
    const c1 = this.cinta = met(CINTA), c2 = this.mastio = met(MASTIO), xs = c1.map(p => p[0]), zs = c1.map(p => p[1]), p = 1.5;
    const R = { p, x0: Math.min(...xs) - 24, z0: Math.min(...zs) - 24, x1: Math.max(...xs) + 24, z1: Math.max(...zs) + 24 };
    R.nx = Math.ceil((R.x1 - R.x0) / p) + 2; R.nz = Math.ceil((R.z1 - R.z0) / p) + 2; R.d = new Float32Array(R.nx * R.nz);
    const segno = (r, x, z) => { let m = 1e9, den = false; for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const [xa, za] = r[k], [xb, zb] = r[i], A = xb - xa, B = zb - za, t = Math.max(0, Math.min(1, ((x - xa) * A + (z - za) * B) / (A * A + B * B || 1))); m = Math.min(m, Math.hypot(xa + A * t - x, za + B * t - z)); if ((za > z) !== (zb > z) && x < A * (z - za) / B + xa) den = !den; } return den ? m : -m; };
    // dove una strada attraversa la cinta resta un passaggio in piano: porta, ponte o rampa
    this.varchi = []; const taglio = (r, n) => { for (const s of this.m.strade) if (!s.x) for (let i = 0; i + 1 < s.p.length; i++) for (let k = 0, l = r.length - 1; k < r.length; l = k++) {
      const [ax, az] = s.p[i], [bx, bz] = s.p[i + 1], [cx, cz] = r[l], [dx, dz] = r[k], D = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(D) < 1e-6) continue;
      const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / D, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const L = Math.hypot(bx - ax, bz - az); let ux = (bx - ax) / L, uz = (bz - az) / L; const x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (segno(r, x + ux * 2, z + uz * 2) > 0) { ux = -ux; uz = -uz; } // verso l'esterno
      if (!this.varchi.some(v => v.n === n && Math.hypot(v.x - x, v.z - z) < 5)) this.varchi.push({ n, x, z, ux, uz, l: s.l / 2 + .8, c: s.c });
    } }; taglio(c1, 1); taglio(c2, 2);
    for (let j = 0; j < R.nz; j++) for (let i = 0; i < R.nx; i++) {
      const x = R.x0 + i * p, z = R.z0 + j * p; let e = 0;
      for (const [r, n, su, giu, largo] of [[c1, 1, 2.6, 5.5, 9], [c2, 2, 4.5, 1, 3]]) {
        const s = segno(r, x, z); let f = s > 0 ? su : -giu * (1 - liscio(largo * .7, largo * 1.7, -s)); if (Math.abs(s) < 1.2) f = -giu + (su + giu) * liscio(-1.2, 1.2, s);
        for (const v of this.varchi) if (v.n === n) { const a = Math.max(-3, Math.min(14, (x - v.x) * v.ux + (z - v.z) * v.uz)), d = Math.hypot(x - v.x - v.ux * a, z - v.z - v.uz * a); f *= liscio(v.l, v.l + (s > 0 ? 9 : 1.6), d); }
        e += f;
      }
      R.d[j * R.nx + i] = e;
    }
    this.ril = R;
  }
  terra(x, z) {
    const q = this.m.quote, u = Math.max(0, Math.min(q.nx - 1.001, (x - this.x0) / q.passo)), v = Math.max(0, Math.min(q.nz - 1.001, (z - this.z0) / q.passo));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * q.nx + i;
    return (q.v[k] * (1 - a) + q.v[k + 1] * a) * (1 - b) + (q.v[k + q.nx] * (1 - a) + q.v[k + q.nx + 1] * a) * b;
  }
  riempi(anelli, fn) { // scansione per righe, regola pari-dispari (gestisce i cortili)
    let a = 1e9, b = -1e9; for (const p of anelli[0]) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    const j0 = Math.max(0, Math.floor((a - this.z0) / CELLA)), j1 = Math.min(this.H - 1, Math.floor((b - this.z0) / CELLA));
    for (let j = j0; j <= j1; j++) {
      const z = this.z0 + (j + .5) * CELLA, xs = [];
      for (const r of anelli) for (let i = 0, k = r.length - 1; i < r.length; k = i++) {
        const [xa, za] = r[k], [xb, zb] = r[i];
        if ((za > z) !== (zb > z)) xs.push(xa + (z - za) / (zb - za) * (xb - xa));
      }
      xs.sort((p, q) => p - q);
      for (let n = 0; n + 1 < xs.length; n += 2) {
        const s = Math.max(0, Math.ceil((xs[n] - this.x0) / CELLA - .5)), e = Math.min(this.W - 1, Math.floor((xs[n + 1] - this.x0) / CELLA - .5));
        for (let i = s; i <= e; i++) fn(j * this.W + i);
      }
    }
  }
  linea(p, raggio, fn) {
    const R = Math.ceil(raggio / CELLA);
    for (let k = 0; k + 1 < p.length; k++) {
      const [xa, za] = p[k], [xb, zb] = p[k + 1], L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.ceil(L / .7));
      for (let s = 0; s <= n; s++) {
        const x = xa + (xb - xa) * s / n, z = za + (zb - za) * s / n, a = Math.floor((x - this.x0) / CELLA), b = Math.floor((z - this.z0) / CELLA);
        for (let j = b - R; j <= b + R; j++) for (let i = a - R; i <= a + R; i++) {
          if (i < 0 || j < 0 || i >= this.W || j >= this.H) continue;
          const c = j * this.W + i;
          if ((i === a && j === b) || Math.hypot(this.cx(c) - x, this.cz(c) - z) <= raggio) fn(c);
        }
      }
    }
  }
  costruisciGriglia() {
    const { m, g } = this;
    for (const e of m.edifici) this.riempi([e.p, ...(e.b || [])], c => { g[c] = 1; });
    for (const w of m.muri) this.linea(w.p, w.m ? 1 : .5, c => { if (!g[c]) g[c] = 2; });
    for (const r of [this.cinta, this.mastio]) if (r.length) this.linea([...r, r[0]], 1.2, c => { if (!g[c]) g[c] = 2; });
    for (const [k, , f] of m.recinti || []) if (!m.zona || k === 3) { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i] / 10, f[i + 1] / 10]); this.linea(p, .4, c => { if (!g[c]) g[c] = k === 3 ? 2 : 3; }); } // inferriate e siepi fermano chi cammina, non i colpi
    for (const a of m.acqua) this.riempi([a], c => { if (!g[c]) g[c] = 4; });
    if (!m.zona) for (const q of PORTICI) this.riempi([fascia(q)], c => { g[c] = 0; }); // i portici delle piazze si attraversano davvero
    // le strade aprono varchi: larghi nei passaggi coperti e nei muri, minimi se sfiorano un edificio
    for (const s of m.strade) {
      if (s.g) this.linea(s.p, Math.max(1.5, s.l / 2), c => { g[c] = 0; });
      else { this.linea(s.p, .8, c => { g[c] = 0; }); this.linea(s.p, s.l / 2, c => { if (g[c] === 2 || g[c] === 3) g[c] = 0; }); }
    }
    for (const s of m.stadio?.solidi || []) this.riempi([s.p], c => { g[c] = 1; }); // gli spalti; i varchi agli angoli restano aperti
    for (const s of m.fissi || []) this.riempi([s.p], c => { g[c] = 1; }); // treni, basamenti e altri pezzi dei luoghi rifatti
    const nomi = new Map();
    for (const giro of [0, 1]) for (const s of m.strade) if (s.n) {
      if (!nomi.has(s.n)) { nomi.set(s.n, this.nomi.length); this.nomi.push(s.n); }
      const id = nomi.get(s.n);
      this.linea(s.p, giro ? s.l / 2 : s.l / 2 + 4, c => { if (giro || !this.via[c]) this.via[c] = id; });
    }
    for (const p of m.piazze) if (p.n) { if (!nomi.has(p.n)) { nomi.set(p.n, this.nomi.length); this.nomi.push(p.n); } const id = nomi.get(p.n); this.riempi([p.p], c => { this.via[c] = id; }); }
    if (!m.zona) for (const { a, b, l } of [METRO_VITTORIA, RAMPA]) this.linea([a, b], l / 2, c => { g[c] = 2; });
    if (!m.zona) { this.riempi([allarga(FONTANA, CENTRO_FONTANA, 1.05)], c => { g[c] = 4; }); const [x, z] = ARENGARIO; this.riempi([[[x - 3, z - 3], [x + 3, z - 3], [x + 3, z + 3], [x - 3, z + 3]]], c => { g[c] = 2; }); }
    const [lx, lz] = m.zona ? [(this.x0 + this.x1) / 2, (this.z0 + this.z1) / 2] : this.xy(RIONI[0]);
    if (!m.zona) grigliaForo(this);
    if (!m.zona) for (const r of solidiChiese(m)) this.riempi([r], c => { g[c] = 2; });
    this.parcheggia();
    // tieni solo ciò che si raggiunge a piedi da piazza della Loggia
    const visto = new Uint8Array(g.length), q = [this.vicino(lx, lz)]; visto[q[0]] = 1;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], i = c % this.W;
      for (const d of [i > 0 ? -1 : 0, i < this.W - 1 ? 1 : 0, -this.W, this.W]) { const n = c + d; if (d && n >= 0 && n < g.length && !visto[n] && !g[n]) { visto[n] = 1; q.push(n); } }
    }
    for (let c = 0; c < g.length; c++) if (!g[c] && !visto[c]) g[c] = 5;
    this.calpestabili = q;
    const aggancia = l => l.map(p => { const c = this.vicino(...this.xy(p)); return { ...p, x: this.cx(c), z: this.cz(c), c }; });
    this.rioni = aggancia(RIONI); this.porte = aggancia(PORTE); this.uscite = aggancia(USCITE); this.metro = aggancia(METRO); this.reliquie = aggancia(RELIQUIE);
  }
  vicino(x, z, R = 60) { // cella libera più vicina
    let best = -1, bd = 1e9; const c0 = this.i(Math.max(this.x0 + 1, Math.min(this.x1 - 1, x)), Math.max(this.z0 + 1, Math.min(this.z1 - 1, z))), a = c0 % this.W, b = c0 / this.W | 0;
    for (let r = 0; r <= R; r++) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const I = a + i, J = b + j; if (I < 0 || J < 0 || I >= this.W || J >= this.H) continue;
        const c = J * this.W + I; if (!this.g[c] && i * i + j * j < bd) { bd = i * i + j * j; best = c; }
      }
      if (best >= 0) return best;
    }
    return c0;
  }
  parcheggia() { // auto abbandonate lungo le strade larghe, mai dove chiuderebbero il passaggio
    this.auto = []; let k = 0;
    for (const s of this.m.strade) {
      if (!/secondary$|tertiary|residential|unclassified/.test(s.c) || s.l < 6 || s.g) continue;
      for (let n = 0; n + 1 < s.p.length; n++) {
        const [xa, za] = s.p[n], [xb, zb] = s.p[n + 1], L = Math.hypot(xb - xa, zb - za), ux = (xb - xa) / L, uz = (zb - za) / L;
        for (let d = 5; d < L - 5; d += 6.2) {
          const r = hash(++k * 7 + 13); if (r > .3) continue;
          const lato = hash(k * 31) > .5 ? 1 : -1, o = s.l / 2 - .9, x = xa + ux * d - uz * o * lato, z = za + uz * d + ux * o * lato;
          const px = -uz * lato, pz = ux * lato;
          let ok = true; for (const t of [-2, 0, 2]) if (!this.libero(x + ux * t, z + uz * t)) ok = false;
          for (const t of [-3, -4.5, -6]) if (!this.libero(x + px * t, z + pz * t)) ok = false;
          if (!ok) continue;
          for (const t of [-1.5, -.5, .5, 1.5]) { const c = this.i(x + ux * t, z + uz * t); if (c >= 0) this.g[c] = 3; }
          this.auto.push({ x, z, a: Math.atan2(ux, uz) + (hash(k * 5) - .5) * .25, c: hash(k * 11) });
        }
      }
    }
  }
  vista(xa, za, xb, zb) { // linea di tiro libera? (le auto e l'acqua non fermano i colpi)
    const L = Math.hypot(xb - xa, zb - za), n = Math.ceil(L / .7);
    for (let s = 1; s < n; s++) { const i = this.i(xa + (xb - xa) * s / n, za + (zb - za) * s / n); if (i < 0 || this.g[i] === 1 || this.g[i] === 2 || this.g[i] === 5) return false; }
    return true;
  }
}

// Campo di flusso: distanza di ogni cella dal bersaglio più vicino. Calcolato una volta, seguito da centinaia di zombie.
const LISTE = 256;
export class Campo {
  constructor(mondo) { this.w = mondo; this.d = null; this.lav = null; }
  avvia(fonti, { costoBarr = 0, max = 1e9 } = {}) {
    const N = this.w.g.length;
    if (!this.a) { this.a = new Int32Array(N); this.b = new Int32Array(N); }
    const d = this.d === this.a ? this.b : this.a; d.fill(1e9);
    this.lav = { d, costoBarr, max: max / CELLA * 5, L: Array.from({ length: LISTE }, () => []), v: 0, n: 0 };
    for (const c of fonti) if (c >= 0) { d[c] = 0; this.lav.L[0].push(c); this.lav.n++; }
    return this;
  }
  passo(budget = 1e9) { // ritorna true quando il campo nuovo è pronto
    const l = this.lav; if (!l) return false;
    const { d, L } = l, { g, barr, W } = this.w, N = g.length;
    while (l.n > 0 && budget > 0) {
      const lista = L[l.v % LISTE];
      while (lista.length && budget > 0) {
        const c = lista.pop(); l.n--; if (d[c] !== l.v) continue;
        budget--; if (l.v > l.max) { l.n = 0; break; }
        const x = c % W, sx = x > 0 && !g[c - 1], dx = x < W - 1 && !g[c + 1], su = c >= W && !g[c - W], gi = c + W < N && !g[c + W];
        const prova = (n, k) => { const v = l.v + k + (barr[n] ? l.costoBarr : 0); if (v < d[n]) { d[n] = v; L[v % LISTE].push(n); l.n++; } };
        if (sx) prova(c - 1, 5); if (dx) prova(c + 1, 5); if (su) prova(c - W, 5); if (gi) prova(c + W, 5);
        if (sx && su && !g[c - W - 1]) prova(c - W - 1, 7); if (dx && su && !g[c - W + 1]) prova(c - W + 1, 7);
        if (sx && gi && !g[c + W - 1]) prova(c + W - 1, 7); if (dx && gi && !g[c + W + 1]) prova(c + W + 1, 7);
      }
      if (!lista.length) l.v++;
    }
    if (l.n > 0) return false;
    this.d = d; this.lav = null; return true;
  }
  dist(c) { return this.d && c >= 0 ? this.d[c] / 5 * CELLA : 1e9; }
  prossima(c) { // cella vicina più prossima al bersaglio
    const { g, W } = this.w, d = this.d; if (!d || c < 0 || d[c] >= 1e9) return -1;
    let b = c, bv = d[c]; const x = c % W, N = g.length;
    const sx = x > 0 && !g[c - 1], dx = x < W - 1 && !g[c + 1], su = c >= W && !g[c - W], gi = c + W < N && !g[c + W];
    const p = n => { if (d[n] < bv) { bv = d[n]; b = n; } };
    if (sx) p(c - 1); if (dx) p(c + 1); if (su) p(c - W); if (gi) p(c + W);
    if (sx && su && !g[c - W - 1]) p(c - W - 1); if (dx && su && !g[c - W + 1]) p(c - W + 1);
    if (sx && gi && !g[c + W - 1]) p(c + W - 1); if (dx && gi && !g[c + W + 1]) p(c + W + 1);
    return b === c ? -1 : b;
  }
}
