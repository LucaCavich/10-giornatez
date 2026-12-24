// Power-up: cadono ogni tanto dagli zombie battuti (sempre dai capi) e restano a terra pochi secondi.
import { Campo } from './mondo.js?my0wqmfu';
export const POTERI = [
  { id: 'ruggito', nome: 'Ruggito della Leonessa', desc: 'chi ti sta attorno vola via', colore: '#ffb02e' },
  { id: 'pegol', nome: 'Rintocco del Pégol', desc: 'gli zombie rallentano per 9 secondi', colore: '#7fc4ff', durata: 9 },
  { id: 'gardone', nome: 'Fuoco di Gardone', desc: 'raffica gratis per 10 secondi', colore: '#ff4a2a', durata: 10 },
  { id: 'pirlo', nome: 'Doppio pirlo', desc: 'punti e memoria doppi per 15 secondi', colore: '#ff7ab0', durata: 15 },
  { id: 'spiedo', nome: 'Spiedo fumante', desc: 'li attira tutti, poi scoppia', colore: '#c96a2a', durata: 6 },
  { id: 'fuochi', nome: 'Fuochi di San Faustino', desc: 'sei botti sugli zombie più vicini', colore: '#b07aff' },
];
const PAUSA = 24, CADE = .06, RESTA = 22, RAGGIO = 34; // secondi tra uno e l'altro, probabilità per zombie, secondi a terra, metri a cui lo spiedo attira
export const poteriVuoti = () => ({ pegol: 0, gardone: 0, pirlo: 0, fuochi: 0, tF: 0, ultimo: -8, spiedo: null });
export function forse(s, n, capo) {
  if (s.scuola || s.passeggio || s.duello || s.arena === 'fame' || (!capo && (s.t - s.pot.ultimo < PAUSA || s.rnd() > CADE))) return; s.pot.ultimo = s.t; const c = s.w.vicino(n.x, n.z);
  s.casse.push({ tipo: 'potere', piatto: Math.floor(s.rnd() * POTERI.length), x: s.w.cx(c), z: s.w.cz(c), q: 0, scade: s.t + RESTA });
}
export function usaPotere(s, i, x, z) {
  const P = POTERI[i], p = s.pot, k = s.g.p.poteri || 1; s.stat.poteri = (s.stat.poteri || 0) + 1; s.ev('potere', { x, z, i });
  if (P.id === 'ruggito') for (const n of [...s.nemici]) { if (Math.hypot(n.x - x, n.z - z) < 17) { n.lento = s.t + 3 * k; s.ferisci(n, 90, x, z, 9); } }
  else if (P.id === 'fuochi') { p.fuochi = Math.round(6 * k); p.tF = 0; }
  else if (P.id === 'spiedo') { const c = s.w.vicino(x, z); p.campo ??= new Campo(s.w); p.campo.avvia([c], { max: 60 }).passo(); p.spiedo = { x: s.w.cx(c), z: s.w.cz(c), t: P.durata * k }; }
  else p[P.id] = P.durata * k;
}
export function passoPoteri(s, dt) {
  const p = s.pot; for (const k of ['pegol', 'gardone', 'pirlo']) p[k] = Math.max(0, p[k] - dt); s.casse = s.casse.filter(c => !(c.scade < s.t));
  if (p.fuochi > 0 && (p.tF -= dt) <= 0) { p.tF = .32; p.fuochi--; const g = s.g, v = s.nemici.filter(n => n.hp > 0 && Math.hypot(n.x - g.x, n.z - g.z) < 45).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; if (v) s.esplodi(v.x, v.z, 5, 130, 0, 0); }
  if (p.spiedo && (p.spiedo.t -= dt) <= 0) { const { x, z } = p.spiedo; p.spiedo = null; s.esplodi(x, z, 8, 240, 0, 0); }
}
export const attratto = (s, n, capo) => { const e = s.pot.spiedo; return e && !capo && Math.hypot(e.x - n.x, e.z - n.z) < RAGGIO && s.pot.campo ? e : null; };
