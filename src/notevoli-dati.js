// I luoghi rifatti su misura fuori dal gruppo "chiese e piazze": dove sono, quanto sono alti, da quando esistono (niente three qui dentro).
// x, z = un punto dentro l'edificio; h = altezza del corpo; dal = anno di costruzione (decide in quali epoche si vede); pianta = contorno corretto
import { dentroStazione, H as HS, PENSILINE, pianoBinari, PIANTA, solidi as solidiStazione } from './stazione.js?myau3f4y';
const quadro = (x, z, l, p = l) => () => [{ p: [[x - l / 2, z - p / 2], [x + l / 2, z - p / 2], [x + l / 2, z + p / 2], [x - l / 2, z + p / 2]] }], mon = (x, z, l, dal, o) => ({ x, z, solo: 1, dal, fissi: quadro(x, z, l), ...o });
export const NOTEVOLI = {
  // quartieri: x, z = un punto dentro l'edificio; dal = anno (dopo il 1954 non compare nelle epoche più vecchie)
  vantiniano: { x: -1511, z: -176, h: 6.4, dal: 1815 }, portici: { x: -1532, z: -194, h: 5.8, dal: 1815 }, portici2: { x: -1482, z: -177, h: 5.8, dal: 1815 }, portici3: { x: -1448, z: -165.8, h: 5.8, dal: 1815 }, portici4: { x: -1407, z: -65, h: 5.8, dal: 1850 }, portici5: { x: -1662, z: -150, h: 5.8, dal: 1850 }, portici6: { x: -1467, z: -57, h: 5.8, dal: 1850 }, faro: { x: -1532, z: -107, h: 1, dal: 1864 }, bossini: { x: -1559, z: -32, h: 3.2, dal: 1890 },
  ospedale: { x: 740, z: -1973, h: 21, dal: 1950 }, chiesaosp: { x: 761, z: -2024, h: 14, dal: 1950 },
  crystal: { x: -457, z: 1622, h: 88, dal: 1990 }, cap: { x: -562, z: 1619, h: 82, dal: 1980 }, skyline: { x: -948, z: 343, h: 62, dal: 2010 }, metrofs: { ...mon(-521, 793, 11, 2013), solo: 1 },
  termo: { x: -878, z: 3069, h: 40, dal: 1998, fissi: quadro(-875.5, 3122, 10) }, lamarmora: { x: -780, z: 2520, h: 28, dal: 1972 }, gasometro: { x: -410, z: 1322, h: 1, dal: 1930 },
  scienze: { x: 419, z: -1500, h: 9.8, dal: 1975 }, millemiglia: { x: 3546, z: 1614, nome: 'Museo Mille Miglia', h: 9.5, dal: 1000 }, millemiglia2: { x: 3570, z: 1671, h: 9.5, dal: 1000 }, millemiglia3: { x: 3569, z: 1627, nome: 'Ex Monastero di Sant\'Eufemia', h: 9.5, dal: 1000 }, eufemia: { x: 3593, z: 1672, h: 8.4, dal: 1000 }, giustizia: { x: 0, z: 930, h: 28, dal: 2009 }, pala: { x: -3636, z: 1326, h: 15, dal: 2018 }, wuhrer: { x: 2683, z: 1235, h: 13.6, dal: 1829 }, cane: { x: 1330, z: 184, h: 4.6, dal: 1860 },
  silva: { x: -945, z: 760, h: 14, dal: 1500 }, patrocinio: { x: 2384, z: 137, h: 9, dal: 1700 }, giacomo: { x: -2822, z: -843, h: 8.6, dal: 1200 }, crocifissa: { x: 368, z: -900, h: 14.4, dal: 1940 }, pastore: { x: 1348, z: 623, h: 9.4, dal: 1960 }, volta: { x: 510, z: 2338, h: 13.6, dal: 1930 }, bartolomeo: { x: -84, z: -3159, h: 14, dal: 1700 }, gaudenzio: { x: 1660, z: -3380, h: 14.4, dal: 1750 },
  // pezzi unici del centro
  teatrogrande: { centro: 1, n: 279, h: 15.6, tinta: '#b5714d' }, grani: { centro: 1, n: 1215, h: 8.4, tinta: '#e0d9c6' }, granarolo: { centro: 1, n: 280, h: 12.6, tinta: '#dccb9c' }, ercole: { centro: 1, n: 1400, h: 19, tinta: '#cfc6b0' }, bruciata: { centro: 1, n: 1440 }, casello: { centro: 1, n: 93, h: 5.6, tinta: '#dcd5c3' },
  garibaldi: mon(-773, -272, 5, 1889, { centro: 1 }), zanardelli: mon(-220, 601, 5.6, 1909, { centro: 1 }), moretto: mon(294, 479, 3, 1898, { centro: 1 }), tartaglia: mon(480, 237, 3, 1918, { centro: 1 }), arnaldo: mon(756, 330, 8.5, 1882, { centro: 1 }), speri: mon(17, -97, 2.8, 1888, { centro: 1 }), bellitalia: mon(-79, -86, 3.6, 1864, { centro: 1 }), lupi: mon(-645, -657, 5, 1940, { centro: 1 }), mostasu: { x: -320, z: -161, solo: 1, centro: 1, dal: 0 },
  stazione: { x: -671, z: 740, h: HS, dal: 1854, pianta: PIANTA, fissi: solidiStazione, piano: dentroStazione, piatto: pianoBinari },
  // palazzi del centro: n = numero nella mappa, tinta = colore delle pareti che restano generiche
  tosio: { centro: 1, n: 94, h: 12, tinta: '#e4dfb9' },
  novarino: { centro: 1, n: 58, h: 13.6, tinta: '#dccb98' },
  palatini: { centro: 1, n: 63, h: 12, tinta: '#cd9a4e' },
  colleoni: { centro: 1, n: 207, h: 15.4, tinta: '#a9a56a' },
  gambara: { centro: 1, n: 347, h: 14, tinta: '#d5dfba' },
  bargnani: { centro: 1, n: 1286, h: 14.6, tinta: '#e6d9a4' },
  salvadego: { centro: 1, n: 18, h: 13.8, tinta: '#dcd6c4' },
  calini: { centro: 1, n: 77, h: 11.4, tinta: '#d9ddc6' },
  uggeri: { centro: 1, n: 350, h: 14.6, tinta: '#8d8b86' },
  feostiani: { centro: 1, n: 265, h: 15.2, tinta: '#d9d9d6' },
  queriniana: { centro: 1, n: 13, h: 11.6, tinta: '#d8b98a' },
  vender: { centro: 1, n: 749, h: 13.4, tinta: '#dcd3c0' },
  liceo: { centro: 1, n: 214, h: 12.4, tinta: '#cdb891' },
  gnutti: { centro: 1, n: 688, h: 15.8, tinta: '#e0a052' },
  averoldi: { centro: 1, n: 176, h: 11.6, tinta: '#cfcfc6' },
  gaifami: { centro: 1, n: 427, h: 12, tinta: '#c9ab74' },
  mercanzie: { centro: 1, n: 1525, h: 12, tinta: '#d9a864' },
  beretta: { centro: 1, n: 282, h: 16.2, tinta: '#e0cc58' },
  fenaroli: { centro: 1, n: 1516, h: 11.8, tinta: '#dcd2ba' },
  tosiocasa: { centro: 1, n: 700, h: 14.2, tinta: '#cbb274' },
  bettoni: { centro: 1, n: 930, h: 9, tinta: '#ece6cf' },
  colleonipace: { centro: 1, n: 1268, h: 12.4, tinta: '#d8c79e' },
  giulia: { centro: 1, n: 43, h: 9.6, tinta: '#d8b48b' },
  diocesano: { centro: 1, n: 8, h: 11.6, tinta: '#c9c8c2' },
  mombello: { centro: 1, n: 90, h: 12.4, tinta: '#d8c08c' }, mombello2: { centro: 1, n: 89, h: 12.4, tinta: '#d8c08c' }, mombello3: { centro: 1, n: 87, h: 12.4, tinta: '#d8c08c' },
  sociale: { centro: 1, n: 937, h: 14.4, tinta: '#d9c79c' },
};
const dentro = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
// Segna sulla mappa gli edifici da rifare: va chiamata prima di costruire griglia e grafica
const PIANI = new Set('ospedale crystal cap skyline termo lamarmora gasometro scienze giustizia pala faro portici bossini cane vantiniano'.split(' ')); // tetto piano o rifatto a parte: niente falde
export function segna(m) {
  m.note = []; m.fissi = []; const [x0, z0, x1, z1] = m.box;
  for (const [k, q] of Object.entries(NOTEVOLI)) { if (m.zona ? q.centro : !q.centro) continue; if (!q.centro && (q.x < x0 || q.x > x1 || q.z < z0 || q.z > z1)) continue;
    let n = q.solo ? -1 : q.n !== undefined ? q.n : m.edifici.findIndex(e => dentro(e.p, q.x, q.z) && (!q.nome || e.n === q.nome)); if (n < 0 && q.nome) n = m.edifici.findIndex(e => e.n === q.nome && !e.nota); if (n < 0 && !q.solo) continue; const e = m.edifici[n];
    if (e) { e.nota = k; if (q.h) e.h = q.h; if (PIANI.has(k.replace(/\d$/, ''))) e.liscio = 1; if (q.pianta) { e.p = q.pianta; delete e.b; } if (m.zona) { e.c54 = q.dal <= 1954 ? 1 : 0; e.c75 = q.dal <= 1975 ? 1 : 0; } if (q.t) e.t = q.t; }
    if (q.fissi) for (const s of q.fissi()) m.fissi.push({ p: s.p, dal: s.nuovo ? 2018 : q.dal }); m.note.push({ k, n }); }
  // sotto i luoghi rifatti niente alberi stimati dalle foto aeree
  const P = m.note.map(o => NOTEVOLI[o.k].piano).filter(Boolean); if (P.length) { const K = m.chiome || [], o = []; for (let i = 0; i < K.length; i += 4) if (!P.some(f => f(K[i] / 10, K[i + 1] / 10))) o.push(K[i], K[i + 1], K[i + 2], K[i + 3]); m.chiome = o; m.alberi = m.alberi.filter(q => !P.some(f => f(...q))); }
}
export { PENSILINE };
// dove serve il terreno in piano (stazione, piazzali): le quote pubbliche hanno un punto ogni 25 m e farebbero gobbe sotto i marciapiedi
export function spiana(m, v, nx, passo) { const [x0, z0, x1, z1] = m.box; for (const q of Object.values(NOTEVOLI)) { if (!q.piatto || q.centro || q.x < x0 || q.x > x1 || q.z < z0 || q.z > z1) continue; const I = []; v.forEach((_, n) => { if (q.piatto(x0 + n % nx * passo, z0 + Math.floor(n / nx) * passo)) I.push(n); }); if (!I.length) continue; const M = I.reduce((a, n) => a + v[n], 0) / I.length; for (const n of I) v[n] = M; } }
