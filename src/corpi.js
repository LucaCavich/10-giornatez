// I corpi di fabbrica veri del centro (dati/citta/corpi.json, da strumenti/importa-corpi.mjs): altezze, tetti e cortili misurati dal rilievo regionale del 2007.
import { hash } from './mondo.js?mye31681';
import { famiglia, quanto, tinta } from './stili.js?mye31681';

const coppie = (v, k = 20) => { const o = []; for (let i = 0; i < v.length; i += 2) o.push([v[i] / k, v[i + 1] / k]); return o; };
const PALAZZI = new Set([4, 43, 314, 1047, 1046, 1041, 270, 756, 758, 643, 645, 282, 1337, 41, 740]), CHIESA = /^(ex-?)?\s*(chiesa|auditorium|cattedrale|concattedrale)/i; // Broletto, Santa Giulia, palazzi attorno alle piazze
const RAME = new Set([314, 1046, 1047]); // tetti in rame verde visti nell'ortofoto 2021
// Attacca i corpi agli edifici; interi = edifici con un modello su misura, che restano come sono. Va chiamata prima di costruire la griglia
export function mettiCorpi(m, interi) {
  for (const [n, v] of Object.entries(m.corpi || {})) {
    const e = m.edifici[n]; if (!e || e.m || e.liscio) continue; const palazzo = PALAZZI.has(+n) || (e.nota && !CHIESA.test(e.n || '')); if (!palazzo && (e.nota || interi.has(+n))) continue; // i palazzi con la facciata su misura prendono tetti e cortili veri, ma il fronte resta alto come la facciata
    e.v = { c: v.c.map(([h, t, a, r, g]) => ({ h, t, a, r, g: g.map(k => coppie(k)) })), f: v.f, s: v.s }; if (v.b) e.b = v.b.map(k => coppie(k)); if (palazzo) { e.v.fronte = e.h; continue; }
    let A = 0, H = 0, mx = 0; for (const c of e.v.c) { let s = 0; c.g[0].forEach((p, i) => { const q = c.g[0][(i + 1) % c.g[0].length]; s += p[0] * q[1] - q[0] * p[1]; }); s = Math.abs(s); A += s; H += s * c.h; if (s > 180) mx = Math.max(mx, c.h); } e.h = Math.round(H / A * 10) / 10; if (!palazzo && !e.n && (mx > 23.5 || (A > 700 && e.h > 18.5))) e.v.mod = mx;
  }
}
// Altezza della falda sopra la gronda in un punto, e il verso in cui scende l'acqua
function falda(c) {
  if (!c.t || c.r < .2) return null; const ux = Math.cos(c.a), uz = Math.sin(c.a); let lo = 1e9, hi = -1e9; for (const p of c.g[0]) { const t = p[0] * ux + p[1] * uz; lo = Math.min(lo, t); hi = Math.max(hi, t); } const W = hi - lo, t = c.t, mez = (lo + hi) / 2, largo = t === 1 ? W / 2 : W;
  return { ux, uz, lo, hi, mez, t, pen: c.r / largo, su: (x, z) => { const k = x * ux + z * uz; return Math.max(0, t === 1 ? c.r * (1 - Math.abs(k - mez) / largo) : t === 2 ? c.r * (k - lo) / W : c.r * (hi - k) / W); } };
}
const taglia = (P, f) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], A = f(a), B = f(b); if (A >= 0) o.push(a); if ((A >= 0) !== (B >= 0)) { const t = A / (A - B); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return o; };
// s = { T, C, w, cantiere, muro(a, b, y0, y1, nx, nz, inf, colore, fam, q), tetto(tri, attributi), parete(dati) }
export function costruisci(e, n, q, tipo, s) {
  const { T, C, w } = s, V = e.v, cx = e.p[0][0], cz = e.p[0][1], uno = !!e.n || tipo !== 0 || (V.fronte > 0 && V.c.length < 60), F0 = famiglia(n, e.h, cx, cz, tipo, false, 0);
  const casa = i => { const k = n * 131 + (uno ? 0 : i * 7 + 1), c = V.c[i]; return { k, s: hash(k * 17 + 5), f: uno ? F0 : V.mod && c.h > 15 ? 5 : famiglia(k, c.h, cx, cz, 0, false, 0) }; }, D = V.c.map((c, i) => ({ ...casa(i), top: q + c.h, r: falda(c) }));
  if (V.fronte) for (const [x0, z0, x1, z1, i] of V.f) if (Math.hypot(x1 - x0, z1 - z0) > 30 && s.cantiere.coperta([x0 / 20, z0 / 20], [x1 / 20, z1 / 20])) D[i].top = q + V.fronte;
  const col = i => tipo === 0 || tipo === 3 ? tinta(D[i].f, D[i].k) : s.colore; V.gronde = []; V.cime = D.map(d => d.top);
  // fronti: ogni casa appoggia al suo pezzo di strada, non alla media dell'isolato
  for (const [x0, z0, x1, z1, i] of V.f) { const a = [x0 / 20, z0 / 20], b = [x1 / 20, z1 / 20], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || s.cantiere.coperta(a, b)) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, d = D[i], qa = w.quota(a[0] + nx, a[1] + nz), qb = w.quota(b[0] + nx, b[1] + nz), y = Math.min(d.top - 2.4, (qa + qb) / 2), H = d.top - y;
    C.set(col(i)); s.muro(a, b, Math.min(qa, qb, y) - 1.5, d.top, nx, nz, [L, H, d.s, tipo], d.f, y); if (tipo === 0 || tipo === 3) s.pareti.push({ n, a, b, nx, nz, L, H, q: y, s: quanto(d.s), f: d.f, k: d.k, dx: true });
    V.gronde.push({ a, b, nx, nz, L, y: d.top, i, piana: !d.r || Math.abs(nx * d.r.ux + nz * d.r.uz) < .6, su: d.r && d.r.t > 1 && (nx * d.r.ux + nz * d.r.uz) * (d.r.t === 2 ? 1 : -1) > .6 }); }
  const cieco = (a, b, y0, y1, i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || Math.max(...y1) - Math.min(...y0) < .03) return; C.set(col(i)).multiplyScalar(.93); s.muro(a, b, y0, y1, (b[1] - a[1]) / L, -(b[0] - a[0]) / L, [1, 90, D[i].s, tipo === 3 ? 0 : tipo], tipo ? 0 : D[i].f === 5 ? 2 : D[i].f, q - 6); };
  for (const [x0, z0, x1, z1, i, o] of V.s) cieco([x0 / 20, z0 / 20], [x1 / 20, z1 / 20], [D[o].top - .2, D[o].top - .2], [D[i].top, D[i].top], i);
  V.c.forEach((c, i) => {
    const d = D[i], r = d.r, G = c.g.map(k => k.map(p => new T.Vector2(p[0], p[1]))), P = G.flat(); let f; try { f = T.ShapeUtils.triangulateShape(G[0], G.slice(1)); } catch { return; }
    if (r) for (const k of c.g) for (let j = 0; j < k.length; j++) { const a = k[j], b = k[(j + 1) % k.length], ta = a[0] * r.ux + a[1] * r.uz - r.mez, tb = b[0] * r.ux + b[1] * r.uz - r.mez, pezzi = [a]; if (r.t === 1 && ta * tb < -.01) { const t = ta / (ta - tb); pezzi.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } pezzi.push(b); for (let u = 0; u + 1 < pezzi.length; u++) { const A = pezzi[u], B = pezzi[u + 1]; cieco(A, B, [d.top, d.top], [d.top + r.su(...A), d.top + r.su(...B)], i); } } // timpani
    const lati = !r ? [[null, 0]] : r.t === 1 ? [[p => r.mez - p[0] * r.ux - p[1] * r.uz, -1], [p => p[0] * r.ux + p[1] * r.uz - r.mez, 1]] : [[null, r.t === 2 ? -1 : 1]];
    for (const t of f) { const tri = t.map(j => [P[j].x, P[j].y]); for (const [g, v] of lati) { const o = g ? taglia(tri, g) : tri; for (let j = 1; j + 1 < o.length; j++) { let R = [o[0], o[j], o[j + 1]]; if ((R[1][0] - R[0][0]) * (R[2][1] - R[0][1]) - (R[1][1] - R[0][1]) * (R[2][0] - R[0][0]) > 0) R = [R[0], R[2], R[1]];
      for (const p of R) { const k = p[0] * r?.ux + p[1] * r?.uz; s.tetto(p[0], d.top + (r ? r.su(...p) : 0), p[1], d.s, RAME.has(n) ? 3 : r ? 0 : 1, r ? [r.ux * v, r.uz * v, r.pen] : [0, 0, 0], r ? [v > 0 ? r.hi - k : k - r.lo, r.t === 1 ? Math.abs(k - r.mez) : 9] : [9, 9]); } } } }
  });
}
// Punto alto per un comignolo: dentro un corpo, vicino al colmo
export function cima(c, top, x, z) { const r = falda(c); return top + (r ? r.su(x, z) : 0); }
// Condomini del dopoguerra: il rilievo è del 2007, ma nel 1932 un grattacielo in città c'era solo in piazza Vittoria. Nelle epoche vecchie li riportiamo all'altezza delle case attorno.
// È una nostra ipotesi basata sull'altezza, non una data letta su un documento. Rende [numero, fattore]
// Rende [numero, altezza massima]
export function moderni(m, anno) { if (anno > 2000) return []; const o = []; m.edifici.forEach((e, n) => { if (e.v?.mod > (anno > 1940 ? 27 : 0)) o.push([n, anno > 1940 ? 18.5 : 15]); }); return o; }
