// Capitolium e teatro romano: misure, quote e griglia. Senza grafica: lo usa anche il motore.
// Riferimento locale: s = metri lungo la facciata da ovest, w = metri davanti alla facciata, verso piazza del Foro.
export const O = [315.4, -90.6], U = [.9933, .1154], N = [-.1154, .9933], LUN = 37.25, ASSE = 20, PIANO = 22.9, W1 = 9, P0 = 11.6, P1 = 30.4, WP = 16.2, S0 = 13.4, S1 = 28.5, WS = 23.7, GR = 15;
export const sw = (x, z) => { const X = x - O[0], Z = z - O[1]; return [X * U[0] + Z * U[1], X * N[0] + Z * N[1]]; }, xz = (s, w) => [O[0] + U[0] * s + N[0] * w, O[1] + U[1] * s + N[1] * w];
export const COL = [0, 1, 2, 3, 4, 5].map(i => ASSE + (i - 2.5) * 3.35), WC = 14.7; // le sei colonne della fronte
export const ALTRE = [[COL[5], 11.3, 12], [COL[5], 7.9, 12], [4.6, 7.4, 10.8], [8.2, 6.6, 3.8], [10.4, 7.2, 3], [COL[0], 11.3, 3.6], [32.4, 6.9, 2.3], [35.2, 6.6, 2.7]];
export const TE = [395, -77], R0 = 13, FILE = 10, A0 = -.96, A1 = 1.05, RM = 29; // teatro: centro, prima fila, numero di file, ampiezza, muro di fondo
export const h1 = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
export const fila = (x, z) => { const X = x - TE[0], Z = z - TE[1], r = Math.hypot(X, Z); if (r < R0 || r >= R0 + FILE) return null; const a = Math.atan2(X, -Z); if (a < A0 || a > A1) return null; const k = Math.floor(r - R0), j = Math.floor((a - A0) / .1); return k > 5 && h1(k * 31 + j) < .12 * (k - 4) ? null : [k, a]; };
const [px, pz] = xz(12.5, 24.4); export const PORTA = { x: px, z: pz }; // la porta che scende al santuario: nel muro accanto ai gradini, a sinistra

// Tolgo dalla mappa ciò che qui viene costruito a mano
export function ritoccaForo(m) {
  m.muri = m.muri.filter(q => !(Math.abs(q.p[0][0] - 311.27) < .1 && Math.abs(q.p[0][1] + 65.57) < .1)); const via = (x, z) => { const [s, w] = sw(x, z); return (s > -2 && s < 46 && w > -1 && w < 28) || (Math.hypot(x - TE[0], z - TE[1]) < RM + 2 && z < -50); };
  const K = m.chiome || [], n = []; for (let i = 0; i < K.length; i += 4) if (!via(K[i] / 10, K[i + 1] / 10)) n.push(K[i], K[i + 1], K[i + 2], K[i + 3]); m.chiome = n;
  m.verde.push({ p: Array.from({ length: 26 }, (_, i) => { const a = -1.75 + i / 25 * 3.4; return [TE[0] + Math.sin(a) * 28, TE[1] - Math.cos(a) * 28]; }) }, { p: [xz(31, 10), xz(41, 10), xz(41, 30), xz(31, 30)] }, { p: [xz(-1, 10), xz(10.8, 10), xz(10.8, 24), xz(6, 24), xz(-1, 18)] });
}
// Quota di chi cammina: podio, gradinata, rampa a est e gradoni del teatro. null = vale il terreno
export function quotaForo(x, z, terra) {
  if (x < 305 || x > 425 || z < -108 || z > -58) return null; const [s, w] = sw(x, z);
  if (w > -1 && w <= W1 && s >= -.2 && s <= LUN + .2) return PIANO; if (s >= P0 && s <= P1 && w > W1 && w <= WP) return PIANO;
  if (s >= S0 - 1.2 && s <= S1 + 1.2 && w > WP && w < WS) { const b = terra(...xz(ASSE, WS)); return PIANO + (b - PIANO) * (w - WP) / (WS - WP); }
  if (s > LUN && s < 44 && w > 4.4 && w < 8.4) { const b = terra(...xz(44, 6.4)); return Math.max(terra(x, z), PIANO + (b - PIANO) * (s - LUN) / (44 - LUN)); }
  const f = fila(x, z); if (f) { const r = R0 + f[0] + .5; return terra(TE[0] + Math.sin(f[1]) * r, TE[1] - Math.cos(f[1]) * r) + .35; } return null;
}
export function grigliaForo(w) {
  const g = w.g, dentro = (s, q) => (s > 1 && s < LUN - .8 && q > 1 && q < W1 - .9) || (s > P0 + 1 && s < P1 - 1 && q >= W1 - .9 && q < WP + .1) || (s > S0 + .7 && s < S1 - .7 && q >= WP + .1 && q < WS + 1) || (s >= LUN - .8 && s < 45 && q > 5.1 && q < 7.7), orlo = (s, q) => (s > -.8 && s < LUN + .8 && q > -.5 && q < W1 + .8) || (s > P0 - .8 && s < P1 + .8 && q > 0 && q < WS + .2) || (s >= LUN && s < 44 && q > 2.6 && q < 10.2);
  for (let z = -108; z < -48; z += 1.5) for (let x = 305; x < 428; x += 1.5) { const c = w.i(x, z), X = w.cx(c), Z = w.cz(c), [s, q] = sw(X, Z); if (g[c] !== 1 || q > .6) { if (dentro(s, q)) g[c] = 0; else if (orlo(s, q)) g[c] = 2; } const r = Math.hypot(X - TE[0], Z - TE[1]), a = Math.atan2(X - TE[0], TE[1] - Z); if (g[c] !== 1 && a > A0 - .04 && a < A1 + .04 && Math.abs(r - RM) < 1.1) g[c] = 2; }
  for (const [s, q] of [...COL.map(s => [s, WC]), ...ALTRE]) g[w.i(...xz(s, q))] = 3;
  const sasso = (x, z, l) => { for (const d of [-l * .6, l * .6]) { const c = w.i(x + d, z); if (!g[c]) g[c] = 3; } }; for (let i = 0; i < 16; i++) sasso(...xz(-3 + h1(i) * 12, 11 + h1(i + 40) * 8), .4 + h1(i + 9) * .7); for (let i = 0; i < 14; i++) sasso(386 + h1(i + 70) * 34, -63 - h1(i + 90) * 9, .4 + h1(i) * .6); // i blocchi di pietra sparsi
  for (let x = 394; x < 422; x += .7) { const c = w.i(x, -59.6); if (g[c] !== 1) g[c] = 2; } // il muro della scena
}
