// Il giorno di Natale la città cambia faccia: neve, luminarie, alberi di luce, cappelli. Solo estetica: regole, griglia e punteggi restano uguali,
// così chi gioca in compagnia o si sfida con un link non ha vantaggi né sorprese. Finito il giorno, tutto torna come prima da solo.
import * as T from 'three';
import { hash } from './mondo.js?my2ddvut';
const GIORNO = '2026-12-25', Q = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search), QUI = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' });
// Vale l'ora di Brescia, anche per chi gioca da lontano. ?natale lo accende per prova, ?natale=no lo spegne
export const eNatale = (ora = new Date()) => Q.has('natale') ? Q.get('natale') !== 'no' : QUI.format(ora) === GIORNO;

const COLORI = ['#ffb52e', '#ffc040', '#ff9d2e', '#ff2a1c', '#1fc45a', '#ffb52e'].map(c => new T.Color(c));
export class Addobbi {
  constructor(scena, w) { this.s = scena; this.w = w; this.g = null; }
  accendi(si) { if (si && !this.g) this.crea(); if (this.g) this.g.visible = si; }
  crea() {
    const w = this.w, G = this.g = new T.Group(), P = [], C = [], D = [], F = [], filo = [], L0 = w.rioni[0];
    const luce = (x, y, z, c, d) => { P.push(x, y, z); C.push(c.r, c.g, c.b); D.push(d); F.push(hash(x * 3.1, z * 1.7)); };
    // luminarie: un filo da una facciata all'altra, dove la via ha case da tutti e due i lati
    const muro = (x, z, dx, dz) => { for (let d = 1; d < 11; d += .5) { const c = w.i(x + dx * d, z + dz * d); if (c < 0) return 0; if (w.g[c] === 1) return d; } return 0; }, posti = []; let n = 0;
    for (const s of w.m.strade) {
      if (!s.n || /steps|busway|service|cycleway|path/.test(s.c)) continue; let resto = 9;
      for (let i = 0; i + 1 < s.p.length; i++) { const [ax, az] = s.p[i], [bx, bz] = s.p[i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
        for (; resto < l; resto += 19) { const x = ax + ux * resto, z = az + uz * resto; if (Math.hypot(x - L0.x, z - L0.z) > 620) continue; const a = muro(x, z, -uz, ux), b = muro(x, z, uz, -ux); if (!a || !b || a + b < 4 || a + b > 17 || posti.some(q => Math.hypot(q[0] - x, q[1] - z) < 14)) continue; posti.push([x, z]);
          const X = x - uz * a, Z = z + ux * a, lar = a + b, N = Math.max(8, Math.round(lar * 1.7)), alto = w.quota(x, z) + 6.6, tinta = hash(x, z) < .6; let q = null;
          for (let k = 0; k <= N; k++) { const t = k / N, px = X + uz * lar * t, pz = Z - ux * lar * t, y = alto - 4 * t * (1 - t) * (.7 + lar * .05); luce(px, y - .12, pz, tinta ? COLORI[k % 3] : COLORI[(k + n) % 6], 1.35); if (q) filo.push(...q, px, y, pz); q = [px, y, pz]; }
          if (n++ % 2 === 0) { const mx = X + uz * lar / 2, mz = Z - ux * lar / 2, my = alto - .7 - lar * .05 - .75; for (let k = 0; k < 10; k++) { const an = k / 10 * 6.2832, r = k % 2 ? .24 : .62; luce(mx + uz * Math.sin(an) * r, my + Math.cos(an) * r, mz - ux * Math.sin(an) * r, COLORI[0], 1.05); } } // la stella appesa in mezzo
        } resto -= l; }
    }
    // alberi di luce: solo fili tesi da un anello in alto, ci si passa sotto
    for (const id of ['loggia', 'duomo']) { const r = w.rioni.find(q => q.id === id), p = r && this.spiazzo(r); if (!p) continue; const y = w.quota(p.x, p.z), H = 15, R = 4.6;
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.2832; let q = null; for (let j = 0; j <= 20; j++) { const t = j / 20, d = R * (1 - t), px = p.x + Math.cos(a + t * .5) * d, pz = p.z + Math.sin(a + t * .5) * d, py = y + 2.7 + (H - 2.7) * t; luce(px, py, pz, (k + j) % 5 ? COLORI[k % 2 ? 4 : 0] : COLORI[3], 1.1); if (q) filo.push(...q, px, py, pz); q = [px, py, pz]; } }
      for (let k = 0; k < 40; k++) { const a = k / 40 * 6.2832; luce(p.x + Math.cos(a) * R, y + 2.7, p.z + Math.sin(a) * R, COLORI[0], 1.2); } for (let k = 0; k < 20; k++) { const a = k / 20 * 6.2832, d = k % 2 ? .45 : 1.15; luce(p.x + Math.sin(a) * d, y + H + 1 + Math.cos(a) * d, p.z, COLORI[0], 1.6); }
    }
    const g = new T.BufferGeometry(), A = (k, v, m) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(v), m)); A('position', P, 3); A('aC', C, 3); A('aD', D, 1); A('aF', F, 1); this.u = { uT: { value: 0 }, uK: { value: 900 }, uN: { value: 0 } };
    const punti = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: 'attribute vec3 aC; attribute float aD,aF; uniform float uT,uK,uN; varying vec3 c; varying float w; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float v=.62+.38*sin(uT*(1.5+aF*2.)+aF*40.); c=aC*(.75+.5*v); w=v*smoothstep(280.,140.,-p.z); gl_PointSize=clamp(aD*(1.+.5*uN)*uK/-p.z,3.,90.); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'uniform float uN; varying vec3 c; varying float w; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float n=smoothstep(.36,.26,d); gl_FragColor=vec4(mix(c,vec3(1.,.96,.85),smoothstep(.24,.0,d)*.8),max(n,(.35+.3*uN)*pow(1.-d,2.))*w); }' })); punti.frustumCulled = false; punti.renderOrder = 7; G.add(punti);
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(new Float32Array(filo), 3)); const fili = new T.LineSegments(fg, new T.LineBasicMaterial({ color: '#1d2420' })); fili.frustumCulled = false; G.add(fili); this.n = [posti.length, D.length]; this.s.add(G);
  }
  // lo spazio libero più vicino al centro della piazza, ma non addosso alla bandiera
  spiazzo(r) { const w = this.w; let m = null; for (let dz = -30; dz <= 30; dz += 1.5) for (let dx = -30; dx <= 30; dx += 1.5) { const d = Math.hypot(dx, dz); if (d < 10 || (m && d >= m.d)) continue; let ok = true; for (let a = 0; a < 6.3 && ok; a += .4) for (const q of [0, 2, 4, 5.5]) if (w.g[w.i(r.x + dx + Math.cos(a) * q, r.z + dz + Math.sin(a) * q)]) ok = false; if (ok) m = { x: r.x + dx, z: r.z + dz, d }; } return m; }
  aggiorna(dt, k, notte, vedi = true) { if (!this.g?.visible && !vedi) return; if (!this.g) return; this.g.children.forEach(o => { o.visible = vedi; }); this.u.uT.value += dt; this.u.uK.value = k; this.u.uN.value = notte; }
}
export const AUGURI = '<div class="lucine" aria-hidden="true">' + '<i></i>'.repeat(24) + '</div><p class="auguri"><b>Buon Natale da Brescia!</b> Solo per oggi: neve sui tetti, luminarie nelle vie e zombie col cappello.</p>';
