// San Faustino: la chiesa dei Santi Faustino e Giovita, il campanile, San Giacomo, l'ex monastero e le case della via.
// Proporzioni della facciata misurate sulle foto (dati/facciate/CREDITI.md); altezza del campanile e case della via sono stime.
export const ALTEZZE = { 75: 11.6, 3: 10.6, 369: 11, 365: 9.4, 1388: 29, 1361: 16.8 /* Torre dell'Orologio: il corpo finisce al cornicione, sopra c'è solo la cima della foto */ }; // numero dell'edificio nella mappa -> altezza corretta
const MARMO = '#dcd6c8', CHIARO = '#e8e3d6', CREMA = '#ecd9a4', BIANCO = '#eeeae0', COTTO = '#a8654a', SASSO = '#c3b698';

// piastra con contorno qualsiasi (convesso o quasi), spessa da w0 a w1
export function piastra(f, P, w0, w1, mat, col) {
  let ar = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; ar += a[0] * b[1] - b[0] * a[1]; }); if (ar < 0) P = [...P].reverse();
  for (const [w, s] of [[w1, 1], [w0, -1]]) for (let i = 1; i + 1 < P.length; i++) f.tri([P[0], P[i], P[i + 1]], w, s, mat, col);
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > .001) f.quad([a[0], a[1], w0], [b[0], b[1], w0], [b[0], b[1], w1], [a[0], a[1], w1], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0], mat, col); });
}
export const trave = (f, x0, y0, x1, y1, h, w0, w1, mat, col) => piastra(f, [[x0, y0], [x1, y1], [x1, y1 + h], [x0, y0 + h]], w0, w1, mat, col);
const vaso = (c, p, h, col) => c.rotondo(p[0], p[2], [[h * .16, p[1]], [h * .16, p[1] + h * .08], [h * .07, p[1] + h * .16], [h * .2, p[1] + h * .4], [h * .17, p[1] + h * .58], [h * .08, p[1] + h * .66], [h * .11, p[1] + h * .78], [0, p[1] + h]], 'marmo', col, 8);
const lesena = (f, x, l, y0, y1, w, col = CHIARO, mat = 'marmo') => { f.box(x - l / 2, x + l / 2, y0, y1, 0, w, mat, col); f.box(x - l / 2 - .1, x + l / 2 + .1, y0, y0 + .55, 0, w + .1, 'marmo', MARMO); f.box(x - l / 2 - .07, x + l / 2 + .07, y1 - .75, y1 - .6, 0, w + .07, 'marmo', MARMO); f.box(x - l / 2 - .14, x + l / 2 + .14, y1 - .22, y1, 0, w + .14, 'marmo', MARMO); };

function chiesa(c) {
  const SO = [-129.03, -494.47], NO = [-124.75, -515.7], NE = [-91.43, -507.3], SE = [-96.12, -487.86], ang = [-99.18, -488.47];
  const f = c.lato(SO, NO), L = f.L, m = L / 2, nicchia = (x, y) => ({ x, y, w: 1.15, h: 2.5, arco: true, p: .7, t: 'marmo', c: '#a8a294', k: .16, ks: .1 });
  // primo ordine
  f.muro(0, L, 0, 9, 'marmo', CHIARO, [{ x: m, y: 0, w: 2, h: 4.2, p: .7, t: 'legno', c: '#4a2c1c', k: .22, ks: .14 }, nicchia(m - 3.55, 3.7), nicchia(m + 3.55, 3.7)]);
  f.box(0, m - 1.9, 0, 1.15, 0, .3, 'marmo', MARMO); f.box(m + 1.9, L, 0, 1.15, 0, .3, 'marmo', MARMO);
  for (const s of [-1, 1]) {
    for (const [x, l] of [[2.35, .85], [4.85, .95], [8.45, .9], [10.25, .95]]) lesena(f, m + s * x, l, 1.15, 9, x === 4.85 ? .5 : .32);
    f.box(m + s * 6.65 - 1.15, m + s * 6.65 + 1.15, 2.1, 7.7, 0, .06, 'marmo', MARMO); f.box(m + s * 6.65 - 1, m + s * 6.65 + 1, 2.25, 7.55, .06, .1, 'marmo', CHIARO);
    const x = m + s * 3.55; f.box(x - .85, x + .85, 6.35, 6.6, 0, .5, 'marmo', MARMO); piastra(f, [[x - .85, 6.6], [x + .85, 6.6], [x + .4, 6.95], [x - .4, 6.95]], 0, .45, 'marmo', CHIARO); f.box(x - .55, x + .55, 7.3, 8.15, 0, .07, 'marmo', MARMO); f.box(x - .4, x + .4, 7.45, 8, .07, .14, 'marmo', CHIARO);
    const p = f.P(x, 3.72, -.25); c.statua(p[0], p[1], p[2], 2.2, '#f2eee4');
    // portale: colonne, timpano spezzato e angeli
    f.colonnaIntera(m + s * 1.42, 0, 4.35, .5, .2, 'marmo', CHIARO); piastra(f, [[m + s * 1.75, 5.05], [m + s * .85, 5.05], [m + s * .85, 5.75]], 0, .75, 'marmo', MARMO); const q = f.P(m + s * 1.2, 5.5, .45); c.statua(q[0], q[1], q[2], .95, CHIARO);
  }
  f.box(m - 1.75, m + 1.75, 4.35, 4.85, 0, .62, 'marmo', CHIARO); f.box(m - 1.95, m + 1.95, 4.85, 5.05, 0, .82, 'marmo', MARMO); f.box(m - .82, m + .82, 5.05, 7.3, 0, .28, 'marmo', MARMO); f.box(m - .5, m + .5, 5.5, 6.75, .28, .34, 'marmo', '#b9b3a4'); f.box(m - 1.05, m + 1.05, 7.3, 7.5, 0, .45, 'marmo', CHIARO); piastra(f, [[-.75, 0], [-.55, .4], [0, .62], [.55, .4], [.75, 0]].map(([x, y]) => [m + x, 7.5 + y]), 0, .4, 'marmo', CHIARO); { const q = f.P(m, 8.1, .2); c.statua(q[0], q[1], q[2], .85, CHIARO); }
  // trabeazione, con il risalto al centro, e timpano
  for (const [y0, y1, s, col] of [[9, 9.3, .4, MARMO], [9.3, 10, .34, CHIARO], [10, 10.2, .62, MARMO], [10.2, 10.45, .95, CHIARO]]) { f.box(-.25, L + .25, y0, y1, -.6, s, 'marmo', col); f.box(m - 5.45, m + 5.45, y0, y1, s, s + .2, 'marmo', col); }
  f.timpano(m, 10.45, 5.3, 2.05, -.4, .55, CHIARO); for (const s of [-1, 1]) trave(f, m + s * 5.75, 10.45, m, 12.68, .34, -.4, 1.15, 'marmo', MARMO); piastra(f, [[-.6, 0], [.6, 0], [.8, .7], [.5, 1.35], [-.5, 1.35], [-.8, .7]].map(([x, y]) => [m + x, 10.6 + y]), .55, .8, 'marmo', '#c9c3b4');
  // secondo ordine: una quinta di marmo più alta della navata
  const w = -.35, d = -1.5; f.box(m - 8.75, m + 8.75, 10.45, 12, d, w, 'marmo', CHIARO, 1); f.box(m - 8.9, m + 8.9, 12, 12.25, d - .1, w + .2, 'marmo', MARMO, 1);
  f.muro(m - 5.6, m + 5.6, 12.25, 18.2, 'marmo', CHIARO, [{ x: m, y: 13, w: 1.95, h: 2.5, arco: .35, p: .4, t: 'vetro', k: .24, ks: .14 }, ...[-1, 1].map(s => ({ x: m + s * 3.55, y: 13.4, w: 1, h: 2.2, arco: true, p: .6, t: 'marmo', c: '#a8a294', k: .16, ks: .1 }))], w);
  f.quad([m - 5.6, 12.25, d], [m + 5.6, 12.25, d], [m + 5.6, 18.2, d], [m - 5.6, 18.2, d], [0, 0, -1], 'marmo', MARMO); for (const s of [-1, 1]) f.quad([m + s * 5.6, 12.25, d], [m + s * 5.6, 12.25, w], [m + s * 5.6, 18.2, w], [m + s * 5.6, 18.2, d], [s, 0, 0], 'marmo', CHIARO);
  for (const s of [-1, 1]) {
    for (const x of [2.35, 4.95]) { f.box(m + s * x - .42, m + s * x + .42, 12.25, 18.2, w, w + .3, 'marmo', CHIARO); f.box(m + s * x - .55, m + s * x + .55, 17.5, 18.2, w, w + .42, 'marmo', MARMO); f.box(m + s * x - .5, m + s * x + .5, 12.25, 12.75, w, w + .38, 'marmo', MARMO); }
    const x = m + s * 3.55, p = f.P(x, 13.42, w - .2); c.statua(p[0], p[1], p[2], 1.9, '#f2eee4'); f.box(x - .75, x + .75, 15.85, 16.05, w, w + .4, 'marmo', MARMO); f.timpano(x, 16.05, .75, .45, w, w + .35, CHIARO);
    // volute, obelischi e fiaccole
    const V = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * 1.5708; V.push([m + s * (5.6 + 2.5 * (1 - Math.cos(a))), 12.25 + 2.7 * (1 - Math.sin(a))]); } for (let i = 0; i < 8; i++) piastra(f, [[V[i][0], 12.25], [V[i + 1][0], 12.25], V[i + 1], V[i]], d + .3, w, 'marmo', MARMO);
    c.disco(f, m + s * 7.15, 12.95, .62, CHIARO, w + .03); c.disco(f, m + s * 7.15, 12.95, .3, '#b9b3a4', w + .05); { const q = f.P(m + s * 6.6, 13.1, -.9); vaso(c, q, 3.3, CHIARO); }
    { const q = f.P(m + s * 8.3, 12.25, -.9), y = q[1]; c.rotondo(q[0], q[2], [[.62, y], [.62, y + .8], [.44, y + .85], [.1, y + 5], [.17, y + 5.15], [.17, y + 5.4], [0, y + 5.6]], 'marmo', CHIARO, 4); }
    { const q = f.P(m + s * 10.3, 10.45, -.3); vaso(c, q, 1.3, CHIARO); }
    { const q = f.P(m + s * 3.45, 22.1, -.9), y = q[1]; c.rotondo(q[0], q[2], [[.55, y], [.55, y + .5], [.45, y + .5], [.45, y + .7]], 'marmo', MARMO, 4); c.statua(q[0], y + .7, q[2], 2, CHIARO); }
  }
  f.box(m - 1.35, m + 1.35, 15.65, 15.9, w, w + .5, 'marmo', MARMO); piastra(f, [[-1.35, 0], [-.9, .6], [0, .85], [.9, .6], [1.35, 0]].map(([x, y]) => [m + x, 15.9 + y]), w, w + .4, 'marmo', CHIARO);
  for (const [y0, y1, s, col] of [[18.2, 18.5, .4, MARMO], [18.5, 19.3, .3, CHIARO], [19.3, 19.55, .6, MARMO], [19.55, 19.85, .95, CHIARO]]) f.box(m - 5.65 - s * .6, m + 5.65 + s * .6, y0, y1, d - .1, w + s, 'marmo', col, 1);
  { // timpano curvo
    const A = 5.9, H = 2.75, R = (A * A + H * H) / 2 / H, y0 = 19.85, arco = (r, t) => [m + Math.sin(t) * r, y0 + H - R + Math.cos(t) * r], T = Math.asin(A / R), N = 14; for (let i = 0; i < N; i++) { const a = -T + i / N * 2 * T, b = a + 2 * T / N, p = arco(R - .3, a), q = arco(R - .3, b); if (Math.max(p[1], q[1]) > y0 + .02) piastra(f, [[p[0], y0], [q[0], y0], [q[0], Math.max(y0 + .01, q[1])], [p[0], Math.max(y0 + .01, p[1])]], d, w + .1, 'marmo', CHIARO); piastra(f, [p, q, arco(R + .12, b), arco(R + .12, a)], d - .1, w + .85, 'marmo', MARMO); }
    f.box(m - 1.6, m + 1.6, 20.4, 21.2, w + .1, w + .18, 'marmo', MARMO); f.box(m - .8, m + .8, 22.6, 24.2, d + .1, w, 'marmo', CHIARO, 1); f.box(m - 1, m + 1, 24.2, 24.45, d - .05, w + .15, 'marmo', MARMO, 1); const q = f.P(m, 24.45, -.9); vaso(c, q, 1.5, CHIARO); f.box(m - .05, m + .05, 25.8, 28, -.95, -.85, 'metallo', '#2b2d2b', 1); f.box(m - .6, m + .6, 27.1, 27.2, -.95, -.85, 'metallo', '#2b2d2b', 1); }
  // paracarri davanti al sagrato
  for (let i = 0; i < 9; i++) { const x = .8 + i * (L - 1.6) / 8; if (Math.abs(x - m) < 1) continue; const p = f.P(x, 0, 5.2), y = c.w.quota(p[0], p[2]); c.rotondo(p[0], p[2], [[.17, y], [.17, y + .6], [.2, y + .62], [.2, y + .7], [.12, y + .85], [0, y + .9]], 'marmo', BIANCO, 8); }

  // navata: lato sul sagrato, con lunette e portale laterale
  const cima = c.cima(75), e = c.lato(ang, SO), H = cima - e.y, n = 4, B = e.L / n, F = []; for (let i = 0; i < n; i++) F.push({ x: B * (i + .5), y: 6.1, w: 3.5, h: 1.75, arco: 1.72, p: .35, t: 'vetro', k: .1, ks: .05, kc: CREMA });
  const px = B * 2.5; F.push({ x: px, y: 0, w: 1.9, h: 3.9, p: .4, t: 'legno', c: '#6b3c22', k: .28, ks: .16 }); e.muro(0, e.L, 0, H, 'intonaco', CREMA, F); e.box(0, px - 1.35, 0, .95, 0, .16, 'marmo', BIANCO); e.box(px + 1.35, e.L, 0, .95, 0, .16, 'marmo', BIANCO);
  e.box(px - 1.5, px + 1.5, 4.2, 4.45, 0, .5, 'marmo', MARMO); e.timpano(px, 4.45, 1.6, .95, 0, .5, CHIARO); for (const s of [-1, 1]) { trave(e, px + s * 1.7, 4.42, px, 5.42, .14, 0, .6, 'marmo', BIANCO); e.box(px + s * 1.3 - .14, px + s * 1.3 + .14, 3.3, 4.2, 0, .35, 'marmo', CHIARO); }
  for (let i = 0; i <= n; i++) for (const s of i === 0 ? [1.4] : i === n ? [-.6] : [-.62, .62]) lesena(e, B * i + s, .72, .95, H - 1.5, .14, BIANCO, 'intonaco');
  for (const [y0, y1, s] of [[H - 1.5, H - 1.15, .2], [H - 1.15, H - .5, .14], [H - .5, H - .25, .35], [H - .25, H, .6]]) e.box(0, e.L, y0, y1, 0, s, 'intonaco', BIANCO);
  // tetto a due falde
  { const y = cima + .03, h = cima + 4.2, S = f.P(m, 0, -1.5), W = [S[0], h, S[2]], E = [(NE[0] + SE[0]) / 2, h, (NE[1] + SE[1]) / 2], P = (p, k) => [p[0], y, p[1]], fuori = .7, nS = e.n, nN = [-e.n[0], -e.n[1]], G = Math.hypot(W[0] - E[0], W[2] - E[2]);
    for (const [a, b, u] of [[SO, SE, nS], [NO, NE, nN]]) { const A = [a[0] + u[0] * fuori, y - .25, a[1] + u[1] * fuori], D = [b[0] + u[0] * fuori, y - .25, b[1] + u[1] * fuori]; c.quad([A, D, E, W], [u[0] * .37, .93, u[1] * .37], 17, '#a3664a', [[0, 0], [G, 0], [G, 12], [0, 12]]); }
    c.tri([[SE[0], y, SE[1]], [NE[0], y, NE[1]], E], [-f.n[0], 0, -f.n[1]], 5, CREMA, [[0, 0], [20, 0], [10, 4]]); }
}

function campanile(c) { // pietra fino alla prima cella, poi cotto: bifore sotto, arcate sopra
  const A = [-79.04, -490.58], B = [-80.7, -484.32], C = [-87.59, -486.15], D = [-85.93, -492.4], cima = c.cima(1388), y = Math.min(...[A, B, C, D].map(p => c.w.quota(...p))) - .5, H = cima - y;
  const F = [[A, B], [B, C], [C, D], [D, A]].map(([a, b]) => c.lato(a, b, y));
  for (const f of F) { const L = f.L, m = L / 2, dop = (yy, h, l, o) => [-1, 1].map(s => ({ x: m + s * o, y: yy, w: l, h, arco: true, p: .8, t: 'buio', k: .22, ks: .05, kc: '#b87558' }));
    f.muro(0, L, 0, H - 10.6, 'sasso', SASSO, [{ x: m, y: H - 17, w: .35, h: 1.3, p: .4, t: 'buio' }]); f.muro(0, L, H - 10.6, H, 'mattone', COTTO, [...dop(H - 10.3, 2.5, 1.05, .72), ...dop(H - 4.7, 3, 1.15, 1.05)]);
    f.colonna(m, H - 10.3, H - 8.4, -.3, .13, 'marmo', BIANCO, 8); f.box(m - .3, m + .3, H - 8.4, H - 8.15, -.7, .06, 'marmo', BIANCO); f.box(0, L, H - 10.75, H - 10.5, 0, .1, 'sasso', SASSO); f.box(-.3, L + .3, H - .65, H, 0, .35, 'intonaco', '#d9d3c6'); for (const x of [.45, L - .45]) f.box(x - .45, x + .45, H - 10.5, H - .65, 0, .05, 'sasso', SASSO); }
  const o = [(A[0] + C[0]) / 2, cima + 1.9, (A[1] + C[1]) / 2], P = [A, B, C, D].map(p => [o[0] + (p[0] - o[0]) * 1.16, cima - .02, o[2] + (p[1] - o[2]) * 1.16]); P.forEach((p, i) => { const q = P[(i + 1) % 4]; c.tri([p, q, o], [F[i].n[0] * .45, .89, F[i].n[1] * .45], 17, '#9c5f45', [[0, 0], [7, 0], [3.5, 4]]); });
}

function sanGiacomo(c) { // in fondo al sagrato: muro basso e tempietto giallo con il frontone
  const G = '#e2b84c', f = c.lato([-102.01, -478.63], [-99.18, -488.47]), L = f.L, H = c.cima(365) - f.y, x0 = 0, l = 7.9, m = x0 + l / 2, W = .5; // a sinistra il muro verso la chiesa
  const s0 = L - l, k = s0 + l / 2; f.muro(0, s0, 0, H, 'intonaco', '#dcbb6a', [{ x: s0 / 2, y: 0, w: 1, h: 2.4, p: .25, t: 'legno', c: '#b98a3e', k: .12 }]); f.box(0, s0, 4.1, 4.3, 0, .25, 'tegole', '#a3664a');
  f.muro(s0, L, 0, 5.4, 'intonaco', G, [{ x: k, y: 0, w: 1.4, h: 3, p: .35 + W, t: 'legno', c: '#3a2a20', k: .2 }], W); for (const x of [s0, L]) f.quad([x, 0, 0], [x, 0, W], [x, 6.3, W], [x, 6.3, 0], [x === L ? 1 : -1, 0, 0], 'intonaco', G); f.muro(s0, L, 5.4, H, 'intonaco', '#dcbb6a');
  for (const s of [-1, 1]) { for (const x of [1.35, 2.05, 3.55]) { f.box(k + s * x - .24, k + s * x + .24, .95, 5.4, W, W + .16, 'intonaco', '#efd58a'); f.box(k + s * x - .32, k + s * x + .32, 5, 5.4, W, W + .24, 'marmo', BIANCO); } f.box(k + s * (l / 4 + .5) - (l / 4 - .5), k + s * (l / 4 + .5) + (l / 4 - .5), 0, .95, W, W + .25, 'marmo', BIANCO); trave(f, k + s * (l / 2 + .35), 6.3, k, 8.1, .24, 0, W + .65, 'intonaco', '#efd58a'); }
  f.box(k - 1.05, k + 1.05, 3.5, 4.7, W, W + .08, 'marmo', BIANCO); f.box(s0 - .1, L + .1, 5.4, 6.05, 0, W + .2, 'intonaco', '#e8c767'); f.box(s0 - .3, L + .3, 6.05, 6.3, 0, W + .55, 'intonaco', '#efd58a'); f.timpano(k, 6.3, l / 2 + .2, 1.75, 0, W + .2, G, 'intonaco');
  const q = f.P(k, 8.3, W); c.rotondo(q[0], q[2], [[.05, q[1]], [.05, q[1] + 1.3]], 'metallo', '#2b2d2b', 5); f.box(k - .35, k + .35, 9.15, 9.23, W - .04, W + .04, 'metallo', '#2b2d2b', 1);
}

function monastero(c) { // muri lisci color calce, poche finestre: oggi è dell'Università
  const p = [[-129.35, -524.37], [-115.23, -562.38], [-112.67, -569.3], [-104.16, -592.2], [-43.13, -571.72]], cima = c.cima(3), col = '#e0d3b2';
  for (const [a, b] of [[[-124.75, -515.7], [-123.01, -523.08]], [[-123.01, -523.08], [-129.35, -524.37]]]) { const f = c.lato(a, b), H = cima - f.y; f.muro(0, f.L, 0, H, 'intonaco', col, [{ x: f.L / 2, y: H - 3.9, w: .95, h: 1.75, p: .3, t: 'vetro', k: .1, ks: .03, kc: '#cbbfa2' }]); f.box(0, f.L, H - .3, H, 0, .3, 'legno', '#6b4a34'); }
  for (let i = 0; i + 1 < p.length; i++) { const f = c.lato(p[i], p[i + 1]), H = cima - f.y, n = Math.max(1, Math.round(f.L / 4.1)), F = f.fila(n, .6, f.L - .6, { y: H - 3.9, w: .95, h: 1.75, p: .3, t: 'vetro', k: .1, ks: .03, kc: '#cbbfa2' }); f.fila(n, .6, f.L - .6, {}).forEach((a, j) => { const r = (j * 7 + i * 3) % 9; if (r === 4) F.push({ x: a.x, y: 0, w: 1.7, h: 3, arco: true, p: .4, t: 'legno', c: '#5b3a28', k: .22 }); else if (r % 3 === 0) F.push({ x: a.x, y: 3, w: .75, h: .75, p: .3, t: 'vetro' }); });
    f.muro(0, f.L, 0, H, 'intonaco', col, F); f.box(0, f.L, H - .3, H, 0, .3, 'legno', '#6b4a34'); }
}

// Le case della via: ogni palazzo della mappa diviso in facciate da 7-12 metri, ognuna con il suo colore
const COLORI = ['#e3bf6a', '#d99a5e', '#e8d3a0', '#c9805a', '#dcae7c', '#e6c987', '#cf8f78', '#d8c6a0', '#c87052', '#e9dbb8'], IMPOSTE = ['#2f5a48', '#4a3020', '#3f5a48', '#5b3a28', '#56625c'];
function distanza(p, S) { let b = 1e9; for (const [a, c] of S) { const L = (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (c[0] - a[0]) + (p[1] - a[1]) * (c[1] - a[1])) / L)); b = Math.min(b, Math.hypot(p[0] - a[0] - t * (c[0] - a[0]), p[1] - a[1] - t * (c[1] - a[1]))); } return b; }
function viaSanFaustino(c) {
  const M = c.w.m, segmenti = f => M.strade.filter(f).flatMap(s => s.p.slice(1).map((b, i) => [s.p[i], b])), via = segmenti(s => s.n === 'Via San Faustino' && /residential|unclassified/.test(s.c)), coperti = segmenti(s => s.g); let k = 0;
  M.edifici.forEach((e, n) => {
    if (n in ALTEZZE || e.m || e.t || e.h < 7 || e.p.every(p => distanza(p, via) > 30)) return; const cima = c.cima(n), N = e.p.length, corse = []; let r = null;
    e.p.forEach((a, i) => { const b = e.p[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, d = distanza([mx, mz], via); if (L < .05) return;
      const buona = d < 13 && distanza([mx + nx * 3, mz + nz * 3], via) < d - 1.2; if (!buona) { r = null; return; }
      const A = Math.atan2(nx, nz), gira = r && Math.abs(Math.atan2(Math.sin(A - r.A), Math.cos(A - r.A))); if (r && gira < .09) r.b = b; else { r = { a, b, A }; corse.push(r); } r.lati = [...(r.lati || []), [a, b]]; });
    for (const { a, b, lati } of corse) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2.4) continue; for (const l of lati) c.coperte.push(l); const q = Math.max(1, Math.round(L / 9.5)), T = [0]; for (let i = 1; i < q; i++) T.push((i + Math.sin((n + i) * 12.9) * .16) / q); T.push(1);
      for (let i = 0; i < q; i++) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = c.parte('viafaustino' + (P(T[i])[1] < -330 ? 1 : 0)).lato(P(T[i]), P(T[i + 1]), undefined, false); let varco = null; for (let x = .6; x < f.L; x += .4) { const p = f.P(x, 0), v = distanza([p[0], p[2]], coperti); if (v < 1 && (!varco || v < varco.v)) varco = { v, x }; } k++;
        c.casa(f, cima - f.y, COLORI[(k * 7 + n) % COLORI.length], IMPOSTE[(k * 3 + n) % IMPOSTE.length], { conci: k % 4 === 1, varco: varco?.x }); } } });
}
// androni: pareti e soffitto dove la strada passa sotto le case (prima si vedeva il vuoto)
function androni(c) {
  const M = c.w.m, via = M.strade.filter(s => s.n === 'Via San Faustino' && /residential|unclassified/.test(s.c)).flatMap(s => s.p.slice(1).map((b, i) => [s.p[i], b])); c.parte('sanfaustino');
  const verso = (p, q, d) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L]; }, [A, B] = [M.strade[1880].p, M.strade[1881].p]; // due vicoli proseguono dentro il palazzo e finiscono lì: in fondo un portone
  const ciechi = [{ p: A, l: 3, porta: 1 }, { p: [B[0], verso(B[0], B[1], 3.4)], l: 3, porta: 1 }];
  for (const s of [...M.strade.filter(s => s.g && s.p.some(p => distanza(p, via) <= 22)), ...ciechi]) { const R = Math.max(1.9, s.l / 2 + .4);
    for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], ya = c.w.quota(...a) - .2, yb = c.w.quota(...b) - .2, h = 4, P = (p, y, k) => [p[0] + n[0] * R * k, y, p[1] + n[1] * R * k];
      for (const k of [-1, 1]) c.quad([P(a, ya, k), P(b, yb, k), P(b, yb + h, k), P(a, ya + h, k)], [-n[0] * k, 0, -n[1] * k], 5, '#cdbfa6', [[0, 0], [L, 0], [L, h], [0, h]]); c.quad([P(a, ya + h, -1), P(b, yb + h, -1), P(b, yb + h, 1), P(a, ya + h, 1)], [0, -1, 0], 18, '#d8cfbd', [[0, 0], [L, 0], [L, R * 2], [0, R * 2]]); if (s.porta && i === s.p.length - 1) { c.quad([P(b, yb, -1), P(b, yb, 1), P(b, yb + h, 1), P(b, yb + h, -1)], [-u[0], 0, -u[1]], 5, '#cdbfa6', [[0, 0], [R * 2, 0], [R * 2, h], [0, h]]); const q = [b[0] - u[0] * .06, b[1] - u[1] * .06]; c.quad([P(q, yb, -.75), P(q, yb, .75), P(q, yb + 3.1, .75), P(q, yb + 3.1, -.75)], [-u[0], 0, -u[1]], 15, '#5b3a28', [[0, 0], [R * 1.5, 0], [R * 1.5, 3.1], [0, 3.1]]); } } }
}
export function sanFaustino(c) { c.parte('sanfaustino'); chiesa(c); campanile(c); sanGiacomo(c); monastero(c); viaSanFaustino(c); androni(c); }
