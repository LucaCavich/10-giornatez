// La stazione ferroviaria (1854): castelletto di mattoni con merli e archi bianchi. Pianta da OpenStreetMap, disegno e altezze dalle foto libere elencate in dati/facciate/CREDITI.md.
// Riferimento: u lungo i binari verso Verona, v verso la città; origine a metà del muro sul primo binario.
const O = [-670.9, 758.3], A = [.945, .327], B = [.327, -.945]; export const S = (u, v) => [O[0] + A[0] * u + B[0] * v, O[1] + A[1] * u + B[1] * v];
const META = [[6, 37], [6, 36], [11.5, 34], [15.2, 38.1], [32.4, 22.4], [32.4, 7.2], [45.7, 7.2], [45.7, 0]]; // mezza pianta, da centro a est
export const PIANTA = [...META, ...META.map(([u, v]) => [-u, v]).reverse()].map(q => S(...q)); // stesso verso degli altri edifici della mappa
export const dentroStazione = (x, z) => { const a = x - O[0], b = z - O[1], u = a * A[0] + b * A[1], v = a * B[0] + b * B[1]; return Math.abs(u) < 47 && v > -1 && v < 46; };
export const pianoBinari = (x, z) => { const a = x - O[0], b = z - O[1], u = a * A[0] + b * A[1], v = a * B[0] + b * B[1]; return u > -125 && u < 270 && v > -130 && v < 62; };
export const H = 11.4, COTTO = '#cf8462', PIETRA = '#dcd7ca', LAV = '#6b6a66';
// pensiline dei binari (tetti da OpenStreetMap) e treni fermi: [v del marciapiede, u da, u a, larghezza, dal]
export const PENSILINE = [[-6.6, -88, 165, 5.6, 1954], [-22.5, -78, 158, 6.2, 1960], [-37, -78, 146, 6, 1960], [-52, -58, 158, 6, 1960], [-75, -52, 220, 7, 2018], [-99, -56, 240, 6.8, 2018]];
export const TRENI = [[-14.6, -70, 5, '#f2f2ee', '#3d7a4a', 25], [-29.8, -30, 4, '#c8ccd0', '#2c5a8f', 25], [-66.5, -90, 8, '#a8201c', '#e4e4e0', 25]];
export const solidi = () => TRENI.map(([v, u, n, , , l]) => ({ nuovo: 1, p: [S(u, v - 1.45), S(u + n * l, v - 1.45), S(u + n * l, v + 1.45), S(u, v + 1.45)] }));

export function stazione(c, { trave, arco, tondo, anello, MAT }) {
  const y0 = c.w.quota(...S(0, 46)), L = (p, q, copri = true) => c.lato(S(...p), S(...q), y0, copri); // visti da fuori: q a sinistra, p a destra
  const merli = (f, x0, x1, y) => { f.box(x0 - .25, x1 + .25, y, y + .35, -.5, .3, 'marmo', PIETRA, 1); const n = Math.max(2, Math.round((x1 - x0) / 1.15)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + d * (i + .5); f.box(x - .32, x + .32, y + .35, y + 1.2, -.42, .16, 'mattone', COTTO, 1); f.box(x - .38, x + .38, y + 1.2, y + 1.32, -.48, .22, 'mattone', '#a05f44', 1); } };
  // archetti pensili sotto le cornici: la firma dell'edificio
  const archetti = (f, x0, x1, y) => { const n = Math.max(2, Math.round((x1 - x0) / .8)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + d * (i + .5); arco(f, x, y - .34, d * .34, d * .5, .15, '#dc9470', 'mattone'); f.box(x - d / 2 - .06, x - d / 2 + .06, y - .72, y - .34, 0, .15, 'marmo', PIETRA); } f.box(x0, x1, y, y + .28, 0, .3, 'marmo', PIETRA); };
  const paraste = (f, y1, l = .62) => { for (const x of [l / 2, f.L - l / 2]) { f.box(x - l / 2, x + l / 2, 0, y1, 0, .16, 'marmo', PIETRA); f.box(x - l / 2 - .08, x + l / 2 + .08, 0, .9, 0, .24, 'marmo', LAV); for (const y of [7.6, y1]) f.box(x - l / 2 - .08, x + l / 2 + .08, y - .45, y, 0, .26, 'marmo', PIETRA); } };
  const G = (x, w, h, o = {}) => ({ x, y: 0, w, h, arco: true, p: .35, t: 'vetro', k: .32, ks: .12, kc: PIETRA, ...o }), W = (x, w = 1.45, h = 2.9, y = 8.2) => ({ x, y, w, h, arco: true, p: .28, t: 'vetro', c: '#e7c9a4', k: .3, ks: .1, kc: PIETRA });
  const occhio = (f, x, y, r = .42) => { tondo(f, x, y, r, .05, 'buio', '#22262a'); anello(f, x, y, r, r + .26, .12, PIETRA); };
  const base = (f, fori, alto = H) => { f.box(0, f.L, -2.5, 0, -.3, 0, 'marmo', LAV); f.muro(0, f.L, 0, alto, 'mattone', COTTO, fori); f.box(0, f.L, 0, .55, 0, .1, 'marmo', LAV); };
  // torre merlata: corpo che sale sopra il tetto, sui quattro lati
  const torre = (p, q, prof, y1, occhi = 1) => { const F = c.volume(S(...p), S(...q), prof, y0); F.forEach((f, i) => { f.muro(0, f.L, H - .6, y1, 'mattone', COTTO); f.box(0, f.L, H - .1, H + .2, 0, .26, 'marmo', PIETRA); for (const x of [.31, f.L - .31]) f.box(x - .31, x + .31, H, y1, 0, .16, 'marmo', PIETRA); if (occhi === 1 || !i) occhio(f, f.L / 2, (H + y1) / 2 - .05, .45); archetti(f, .62, f.L - .62, y1 - .28); merli(f, 0, f.L, y1); }); c.tetto(F, y1, 'marmo', '#8b8880'); return F; };

  { // corpo centrale: tre porte ad arco, tre finestroni, l'orologio
    const f = L([-6, 37], [6, 37]), m = 6; base(f, [...[-3.4, 0, 3.4].map(x => G(m + x, 2.2, 4.7)), ...[-3.3, 0, 3.3].map(x => W(m + x, 2, 3.2, 8))], 13); paraste(f, 16.6, .8); archetti(f, .8, f.L - .8, 12);
    f.muro(0, f.L, 13, 17, 'mattone', COTTO); for (const s of [-1, 1]) occhio(f, m + s * 3.3, 14.5, .55); tondo(f, m, 14.5, 1.05, .1, 'intonaco', '#f3f1ea'); anello(f, m, 14.5, 1.05, 1.32, .2, PIETRA); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; f.box(m + Math.sin(a) * .85 - .05, m + Math.sin(a) * .85 + .05, 14.44 + Math.cos(a) * .85, 14.56 + Math.cos(a) * .85, .1, .12, 'metallo', '#222'); } trave(f, m, 14.5, m + .45, 14.95, .09, .1, .14, 'metallo', '#1c1c1c'); trave(f, m, 14.5, m - .2, 15.25, .07, .1, .14, 'metallo', '#1c1c1c'); archetti(f, .8, f.L - .8, 16.2); merli(f, 0, f.L, 17);
    const F = c.volume(S(-6, 37), S(6, 37), 13, y0); F.slice(1).forEach(g => { g.muro(0, g.L, H - .6, 17, 'mattone', COTTO, [], 0); archetti(g, .3, g.L - .3, 16.2); merli(g, 0, g.L, 17); }); c.tetto(F, 17, 'marmo', '#8b8880'); f.scritta(m - 3.4, 6.05, .55, 'STAZIONE', '#24324a');
  }
  for (const s of [-1, 1]) {
    const E = (p, q, ...r) => s > 0 ? L(p, q, ...r) : L([-q[0], q[1]], [-p[0], p[1]], ...r); // la metà ovest è allo specchio
    { const f = E([6, 37], [6, 36]); base(f, []); } { const f = E([6, 36], [11.5, 34]); base(f, [W(f.L / 2, 1.3, 2.7)]); archetti(f, 0, f.L, 10.9); }
    { const f = E([11.5, 34], [15.2, 38.1]); base(f, [G(f.L / 2, 2.3, 4.9), W(f.L / 2, 1.7, 3)]); paraste(f, H); archetti(f, .62, f.L - .62, 10.9); }
    { const f = E([15.2, 38.1], [32.4, 22.4]), X = s < 0 ? x => x : x => f.L - x, F = [2.75, 7.6, 10.4, 13.2, 16, 20.6]; base(f, F.flatMap((x, i) => [G(X(x), i % 5 ? 1.7 : 2.2, 4.6), W(X(x), i % 5 ? 1.35 : 1.6)])); f.box(0, f.L, 6.9, 7.2, 0, .24, 'marmo', PIETRA); for (const x of F) { f.balaustra(X(x) - .85, X(x) + .85, 7.2, .2, .8, .3, PIETRA); }
      for (const x of [.31, 5.5, 18.1, 22.97]) f.box(X(x) - .31, X(x) + .31, 0, H, 0, .16, 'marmo', PIETRA); archetti(f, .3, f.L - .3, 10.9); }
    { const f = E([32.4, 22.4], [32.4, 7.2]); base(f, f.fila(5, .8, f.L - .8, G(0, 1.6, 4.3)).concat(f.fila(5, .8, f.L - .8, W(0, 1.3, 2.6)))); paraste(f, H); f.box(0, f.L, 6.9, 7.2, 0, .24, 'marmo', PIETRA); archetti(f, .62, f.L - .62, 10.9); }
    // l'ala bassa verso il binario, con la torretta d'avvistamento in fondo
    { const f = E([32.4, 7.2], [45.7, 7.2]); base(f, f.fila(4, .5, f.L - .5, G(0, 2, 3.9)), H); archetti(f, .3, f.L - .3, 10.9); f.box(0, f.L, 6.9, 7.2, 0, .24, 'marmo', PIETRA); } { const f = E([45.7, 7.2], [45.7, 0]); base(f, [G(f.L / 2, 2.2, 4.2), W(f.L / 2)]); paraste(f, H); archetti(f, .62, f.L - .62, 10.9); }
    const d = [.7386, -.6741], n = [.6741, .7386]; // direzione dell'ala e suo esterno
    const T = (p, q, prof, y) => s > 0 ? torre(p, q, prof, y) : torre([-q[0], q[1]], [-p[0], p[1]], prof, y); T([15.2, 38.1], [15.2 + d[0] * 5.6, 38.1 + d[1] * 5.6], 5.5, 15.6); T([32.4 - d[0] * 4.6, 22.4 - d[1] * 4.6], [32.4, 22.4], 4.4, 14.2); T([41.2, 7.2], [45.7, 7.2], 4.5, 14.4);
  }
  { // verso i binari: un lungo portico di archi, con le scritte dei servizi
    const f = L([45.7, 0], [-45.7, 0]); base(f, f.fila(23, .6, f.L - .6, G(0, 2.3, 4.2, { k: .26 })).concat(f.fila(23, .6, f.L - .6, W(0, 1.25, 2.4)))); f.box(0, f.L, 6.9, 7.2, 0, .24, 'marmo', PIETRA); archetti(f, .3, f.L - .3, 10.9);
  }
  { // la grande pensilina di legno e ghisa davanti all'ingresso
    const P = [[-16.4, 37], [-9, 45.6], [9, 45.6], [16.4, 37], [11.5, 34], [6, 37], [-6, 37], [-11.5, 34]].map(q => S(...q)), h = 6.5, V = P.map(p => [p[0], y0 + h, p[1]]), C0 = S(0, 38.5), up = [C0[0], y0 + h + 1, C0[1]];
    for (let i = 0; i < 3; i++) { const a = V[i], b = V[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]); c.tri([a, b, up], [0, 1, 0], MAT.metallo, '#7d7f7b', [[0, 0], [l, 0], [l / 2, 7]]); const f = c.lato(S(...[[-16.4, 37], [-9, 45.6], [9, 45.6]][i]), S(...[[-9, 45.6], [9, 45.6], [16.4, 37]][i]), y0, false); f.box(0, f.L, h - .3, h + .2, -.25, .12, 'legno', '#4a4038', 1); const n = Math.round(f.L / .36); for (let j = 0; j < n; j++) { const x = (j + .5) * f.L / n; f.box(x - .13, x + .13, h - .62, h - .3, 0, .05, 'legno', '#5d5145', 1); } }
    for (const [a, b, d] of [[0, 1, 7], [1, 2, 6], [1, 6, 7], [2, 3, 4], [2, 4, 5]]) { const k = [V[a], V[b], V[d]].map(p => [p[0], p[1] - .06, p[2]]); c.tri(k, [0, -1, 0], MAT.legno, '#6a4a34', k.map(p => [p[0], p[2]])); }
    for (const [u, v] of [[-14.6, 38], [-8.7, 44], [-7.7, 44], [7.7, 44], [8.7, 44], [14.6, 38]]) { const [x, z] = S(u, v), y = c.w.quota(x, z), N = '#3d3b38'; c.rotondo(x, z, [[.3, y], [.3, y + .5], [.13, y + .7], [.11, y0 + h - 1], [.2, y0 + h - .8], [.13, y0 + h - .6], [.34, y0 + h - .1]], 'metallo', N, 9); }
  }
  tettoie(c); treni(c);
}
function tettoie(c) { for (const [v, a, b, l, dal] of PENSILINE) { c.parte(dal > 2000 ? 'nota-oggi' : dal > 1955 ? 'nota-1960' : 'nota-stazione'); const f = c.lato(S(a, v + l / 2), S(b, v + l / 2), 0, false), passo = 9.2, n = Math.round(f.L / passo); for (let i = 0; i < n; i++) { const x0 = i * f.L / n, x1 = (i + 1) * f.L / n, m = f.P((x0 + x1) / 2, 0, -l / 2), y = c.w.quota(m[0], m[2]); f.y = y;
    f.box(x0, x1, .02, .42, -l * .98, -l * .02, 'marmo', '#a7a49b', 1); f.box(x0, x1, .42, .43, -l * .98, -l * .9, 'intonaco', '#e2b63a'); f.box(x0, x1, .42, .43, -l * .1, -l * .02, 'intonaco', '#e2b63a'); f.box(x0, x1, 4.55, 4.8, -l, 0, 'intonaco', dal > 2000 ? '#d5d8d8' : '#cfcabd', 1); f.box((x0 + x1) / 2 - .16, (x0 + x1) / 2 + .16, .42, 4.55, -l / 2 - .16, -l / 2 + .16, 'metallo', dal > 2000 ? '#9aa2a5' : '#5b665f', 1); if (i % 4 === 2) { f.box(x0 + 1.5, x0 + 3.6, 3.5, 4.1, -l / 2 - .06, -l / 2 + .06, 'intonaco', '#1f3f7a', 1); f.box(x0 + 5.6, x0 + 7.4, .42, .9, -l / 2 - .3, -l / 2 + .3, 'legno', '#7a5a3a', 1); } } } }
function treni(c) { c.parte('nota-oggi'); for (const [v, u, n, col, fascia, l] of TRENI) for (let i = 0; i < n; i++) { const f = c.lato(S(u + i * l + .4, v + 1.45), S(u + (i + 1) * l - .4, v + 1.45), 0, false), m = f.P(f.L / 2, 0, -1.45), y = f.y = c.w.quota(m[0], m[2]), W = 2.9; f.box(0, f.L, .95, 3.9, -W, 0, 'metallo', col, 1); f.box(.15, f.L - .15, 3.9, 4.2, -W + .3, -.3, 'metallo', '#8b8f92', 1);
    for (const [w0, w1] of [[0, .03], [-W - .03, -W]]) { f.box(.6, f.L - .6, 2.35, 3.25, w0, w1, 'vetro', '#ffffff', 1); f.box(0, f.L, 1.35, 1.75, w0, w1, 'metallo', fascia, 1); for (const x of [f.L * .25, f.L * .75]) f.box(x - .65, x + .65, 1.1, 3.3, w0 * 1.6, w1 * 1.6, 'metallo', fascia, 1); } for (const x of [3, f.L - 3]) f.box(x - 1.4, x + 1.4, .22, .95, -W + .35, -.35, 'metallo', '#25282a', 1); void y; } }
