// Correzioni alla mappa per le piazze, usate sia dalla simulazione sia dalla grafica (niente three qui dentro).
// Le altezze sono stimate dalle foto elencate in dati/facciate/CREDITI.md.
import { ritoccaForo } from './foro-dati.js?mye31681';
import { mettiCorpi } from './corpi.js?mye31681'; import { INTERI } from './stili-dati.js?mye31681';
import { ALTEZZE_CHIESE } from './chiese-dati.js?mye31681'; import { segna } from './notevoli-dati.js?mye31681';
const ALTEZZE = { 643: 22, 645: 20, 644: 9.6, 642: 9.6, 1042: 9.6, 1430: 9.6, 1040: 9.6, 62: 10.6, 1043: 10.6, 314: 17.4, 1047: 17.4, 1046: 17.4, 1041: 17.4, 68: 21, 270: 23, 756: 17, 758: 17.5, 282: 17, 1428: 8.4, 455: 17, 76: 21.4, 41: 16.4, 740: 16.4, 1337: 16.4, 351: 17.6, 732: 17.6, 744: 16, 737: 16, 747: 17.6, 1440: 14.4, 73: 22, 74: 8.4 };
// Portici percorribili: dal punto A al punto B lungo la facciata (l'esterno è a sinistra andando da A a B), profondità in metri
export const PORTICI = [
  { a: [-197.1, 101.7], b: [-202.9, 147.1], p: 4.2 }, // Assicurazioni
  { a: [-187.9, 66.9], b: [-190.9, 91.7], p: 5.5 }, { a: [-213.4, 64], b: [-187.9, 66.9], p: 4.5 }, // sotto il Torrione
  { a: [-149.8, 151.8], b: [-139.8, 72.1], p: 5 }, // lato est
  { a: [-153.4, -85.7], b: [-158.5, -56.9], p: 8 }, // Loggia
  { a: [-143.4, -48.9], b: [-130.6, -46.7], p: 6 }, // loggetta del Monte di Pietà
  { a: [-73.4, -37], b: [-70.2, -55.2], p: 4 }, { a: [-69.4, -60.2], b: [-63.8, -100.3], p: 4 }, { a: [-84.9, 39.8], b: [-73.4, -37], p: 4 }, // via Dieci Giornate
];
export function fascia({ a, b, p }, da = 0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; return [[a[0] + nx * da, a[1] + nz * da], [b[0] + nx * da, b[1] + nz * da], [b[0] - nx * p, b[1] - nz * p], [a[0] - nx * p, a[1] - nz * p]]; }
// L'ingresso della metro accanto a Sant'Agata e la rampa del parcheggio: nella mappa erano solo "muretti"
export const METRO_VITTORIA = { a: [-217, 48.2], b: [-204.2, 49.8], l: 5 }, RAMPA = { a: [-194.6, 149], b: [-192.2, 126], l: 4.6 };
const taglia = (P, nx, nz, c) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * nz - c, db = b[0] * nx + b[1] * nz - c; if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return o; };
// La fontana esagonale del Bigio (1932, rifatta nel 2012-13) e l'arengario: contorno dalla mappa, forma dalle foto degli anni Trenta
export const FONTANA = [[-178.25, 107.83], [-181.49, 111.73], [-186.39, 110.93], [-188.14, 106.01], [-184.88, 102.54], [-180.43, 103.31]], CENTRO_FONTANA = [-183.26, 107.06], ARENGARIO = [-148.2, 66];
export const allarga = (P, [cx, cz], d) => P.map(([x, z]) => { const L = Math.hypot(x - cx, z - cz); return [x + (x - cx) / L * d, z + (z - cz) / L * d]; });
export function ritocca(m) {
  if (m.ritoccata) return m; m.ritoccata = true; for (const [i, h] of Object.entries(ALTEZZE_CHIESE)) if (m.edifici[i]) m.edifici[i].h = h; for (const [i, h] of Object.entries(ALTEZZE)) if (m.edifici[i]) m.edifici[i].h = h; segna(m);
  // il palazzo lungo a est di piazza Vittoria è in realtà fatto di tre corpi di altezza diversa
  const e = m.edifici[56]; if (e) { const nx = -.125, nz = .992, C = [112.6 * nz + 144.9 * -nx, 124.6 * nz + 146.4 * -nx], pezzo = (P, k) => { let q = P; if (k > 0) q = taglia(q, nx, nz, C[k - 1]); if (k < 2) q = taglia(q, -nx, -nz, -C[k]); return q; }, H = [23, 12.5, 20], b = e.b || [], P = e.p; [0, 1, 2].forEach(k => { const n = { ...e, h: H[k], p: pezzo(P, k), b: b.map(r => pezzo(r, k)).filter(r => r.length > 2) }; if (k) m.edifici.push(n); else m.edifici[56] = n; }); }
  m.muri = m.muri.filter(w => !(w.p.length === 4 && ((Math.abs(w.p[0][0] + 204) < 2 && Math.abs(w.p[0][1] - 47.3) < 2) || (Math.abs(w.p[0][0] + 243) < 2 && Math.abs(w.p[0][1] - 66) < 2))));
  m.acqua = m.acqua.filter(p => !(Math.hypot(p[0][0] + 189.55, p[0][1] - 119.04) < 2)); // giochi d'acqua accanto alla rampa: nella mappa il contorno si incrocia da solo e lasciava tasche invisibili
  ritoccaForo(m); mettiCorpi(m, INTERI); return m;
}
