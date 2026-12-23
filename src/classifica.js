// Classifica: sempre salvata sul dispositivo; se c'è il servizio condiviso, anche lì. In più, le sfide via link.
import { CLASSIFICA } from './config.js';
import { SCENARI } from './scenari.js';
import { DIFFICOLTA, PERSONAGGI } from './regole.js';

const CHIAVE = 'giornatez-classifica', URL_ = new URLSearchParams(location.search).get('classifica') === 'prova' && ['127.0.0.1', 'localhost'].includes(location.hostname) ? 'http://127.0.0.1:5860' : CLASSIFICA;
export const condivisa = !!URL_;
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const pulisci = n => String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const leggi = k => { try { return JSON.parse(localStorage.getItem(k)) ?? null; } catch { return null; } }, scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente memoria nel browser */ } };
export const nome = v => v === undefined ? leggi('giornatez-nome') || '' : scrivi('giornatez-nome', v);

const chiedi = async (via, opz) => { const r = await fetch(URL_ + via, { ...opz, signal: AbortSignal.timeout(6000) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.errore || 'servizio non raggiungibile'); return j; };
export const locali = (s, d) => (leggi(CHIAVE) || []).filter(v => v.scenario === s && v.livello === d).sort((a, b) => b.punti - a.punti);
export async function migliori(s, d) {
  if (!condivisa) return { righe: locali(s, d).slice(0, 20), dove: 'dispositivo' };
  try { return { righe: (await chiedi(`/classifica?scenario=${s}&livello=${d}`)).righe, dove: 'tutti' }; } catch { return { righe: locali(s, d).slice(0, 20), dove: 'dispositivo', errore: true }; }
}
export async function salva(v) {
  const l = leggi(CHIAVE) || []; v.quando = new Date().toISOString().slice(0, 10); l.push(v); scrivi(CHIAVE, l.sort((a, b) => b.punti - a.punti).slice(0, 300)); nome(v.nome);
  const qui = locali(v.scenario, v.livello).findIndex(q => q === v || (q.punti === v.punti && q.nome === v.nome)) + 1; if (!condivisa) return { posto: qui, dove: 'dispositivo' };
  try { const r = await chiedi('/classifica', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }); return { posto: r.posto, dove: 'tutti' }; } catch (e) { return { posto: qui, dove: 'dispositivo', errore: e.message }; }
}

// Sfida: il link porta con sé nome, punteggio e seme, così l'altro gioca la stessa identica partita
export function linkSfida(v) { const u = new URL(location.href); u.search = u.hash = ''; u.searchParams.set('sfida', [v.scenario, v.livello, v.punti, v.seme, v.nome].join('~')); return u.href; }
export function sfida() {
  const p = (new URLSearchParams(location.search).get('sfida') || '').split('~'), [s, d, punti, seme] = p, n = pulisci(p.slice(4).join(' ')); if (!Object.hasOwn(SCENARI, s) || !Object.hasOwn(DIFFICOLTA, d) || !(+punti > 0) || !(+seme > 0) || !n) return null;
  return { scenario: s, livello: d, punti: Math.min(999999, Math.round(+punti)), seme: +seme >>> 0, nome: n };
}
export const riga = (v, i, mio) => `<tr class="${mio ? 'mio' : ''}"><td>${i + 1}</td><td>${esc(v.nome)}</td><td>${Number(v.punti).toLocaleString('it')}</td><td>${v.vinta ? 'Vittoria' : 'Fermo a ' + (v.giorno | 0)}</td><td>${esc(PERSONAGGI[v.eroe]?.nome || '')}</td><td>${v.salvi | 0}</td><td>${esc(String(v.quando || '').split('-').reverse().join('/'))}</td></tr>`;
