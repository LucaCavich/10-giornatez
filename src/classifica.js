// Classifica: sempre salvata sul dispositivo; se c'è il servizio condiviso, anche lì. In più, le sfide via link.
import { CLASSIFICA } from './config.js?my2ddvut';
import { SCENARI } from './scenari.js?my2ddvut';
import { DIFFICOLTA, PERSONAGGI } from './regole.js?my2ddvut';

const CHIAVE = 'giornatez-classifica', URL_ = new URLSearchParams(location.search).get('classifica') === 'prova' && ['127.0.0.1', 'localhost'].includes(location.hostname) ? 'http://127.0.0.1:5860' : CLASSIFICA;
export const condivisa = !!URL_;
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const pulisci = n => String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const leggi = k => { try { return JSON.parse(localStorage.getItem(k)) ?? null; } catch { return null; } }, scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente memoria nel browser */ } };
export const nome = v => v === undefined ? leggi('giornatez-nome') || '' : scrivi('giornatez-nome', v);

const chiedi = async (via, opz) => { const r = await fetch(URL_ + via, { ...opz, signal: AbortSignal.timeout(6000) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.errore || 'servizio non raggiungibile'), { stato: r.status }); return j; };
// La chiave di questo dispositivo: nasce qui a caso, prova che il nickname è tuo e nel servizio ne resta solo l'impronta
const chiave = () => { let k = leggi('giornatez-chiave'); if (!/^[0-9a-f]{64}$/.test(k || '')) scrivi('giornatez-chiave', k = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('')); return k; };
// Contatore anonimo: dice al servizio solo "aperto", "partita iniziata" o "finita" e in che modalità. Non parte dal PC di sviluppo né con ?nonconto
const contabile = !!URL_ && !new URLSearchParams(location.search).has('nonconto') && (!['127.0.0.1', 'localhost'].includes(location.hostname) || URL_ !== CLASSIFICA);
export function conta(e, m) {
  if (!contabile) return; if (e === 'apertura') try { if (sessionStorage.getItem('giornatez-aperto')) return; sessionStorage.setItem('giornatez-aperto', '1'); } catch { /* si conta lo stesso */ }
  fetch(URL_ + '/conta', { method: 'POST', body: JSON.stringify({ e, m }), keepalive: true }).catch(() => {}); // testo semplice: una richiesta sola
}
const manda = (via, j) => chiedi(via, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...j, chiave: chiave() }) });
export const mio = n => !!n && leggi('giornatez-registrato') === n;
// Registra il nickname su questo dispositivo. Se il servizio non risponde si gioca lo stesso: { ok, dove } oppure { errore }
export async function registra(n) {
  if (mio(n)) { nome(n); return { ok: true, dove: 'tutti' }; } // già nostro: chi firma viene comunque ricontrollato dal servizio
  if (condivisa) try { await manda('/nome', { nome: n }); scrivi('giornatez-registrato', n); nome(n); return { ok: true, dove: 'tutti' }; } catch (e) { if ([400, 409, 429].includes(e.stato)) return { errore: e.message[0].toUpperCase() + e.message.slice(1) + '.' }; }
  nome(n); return { ok: true, dove: 'dispositivo' };
}
export const locali = (s, d) => (leggi(CHIAVE) || []).filter(v => v.scenario === s && v.livello === d).sort((a, b) => b.punti - a.punti);
export async function migliori(s, d) {
  if (!condivisa) return { righe: locali(s, d).slice(0, 20), dove: 'dispositivo' };
  try { return { righe: (await chiedi(`/classifica?scenario=${s}&livello=${d}`)).righe, dove: 'tutti' }; } catch { return { righe: locali(s, d).slice(0, 20), dove: 'dispositivo', errore: true }; }
}
export async function salva(v) {
  const l = leggi(CHIAVE) || []; v.quando = new Date().toISOString().slice(0, 10); l.push(v); scrivi(CHIAVE, l.sort((a, b) => b.punti - a.punti).slice(0, 300)); nome(v.nome);
  const qui = locali(v.scenario, v.livello).findIndex(q => q === v || (q.punti === v.punti && q.nome === v.nome)) + 1; if (!condivisa) return { posto: qui, dove: 'dispositivo' };
  try { const r = await manda('/classifica', v); return { posto: r.posto, dove: 'tutti' }; } catch (e) { return { posto: qui, dove: 'dispositivo', errore: e.message }; }
}

// Oggetti unici: il primo che firma ne diventa proprietario. Senza servizio condiviso vale solo su questo dispositivo
const TES = 'giornatez-tesori';
export async function tesori() { if (condivisa) try { return { mappa: (await chiedi('/tesori')).tesori, dove: 'tutti' }; } catch { /* si ripiega su quelli locali */ } return { mappa: leggi(TES) || {}, dove: 'dispositivo' }; }
export async function reclama(n, ids) {
  if (condivisa) try { return await manda('/tesori', { nome: n, ids }); } catch { /* si ripiega su quelli locali */ }
  const M = leggi(TES) || {}, tue = [], altrui = []; for (const id of ids) { if (!M[id]) M[id] = { nome: n, quando: new Date().toISOString().slice(0, 10) }; if (M[id].nome === n) tue.push(id); else altrui.push([id, M[id].nome]); } scrivi(TES, M); return { tue, altrui };
}

// Sfida: il link porta con sé nome, punteggio e seme, così l'altro gioca la stessa identica partita
export function linkSfida(v) { const u = new URL(location.href); u.search = u.hash = ''; u.searchParams.set('sfida', [v.scenario, v.livello, v.punti, v.seme, v.nome].join('~')); return u.href; }
export function sfida() {
  const p = (new URLSearchParams(location.search).get('sfida') || '').split('~'), [s, d, punti, seme] = p, n = pulisci(p.slice(4).join(' ')); if (!Object.hasOwn(SCENARI, s) || !Object.hasOwn(DIFFICOLTA, d) || !(+punti > 0) || !(+seme > 0) || !n) return null;
  return { scenario: s, livello: d, punti: Math.min(999999, Math.round(+punti)), seme: +seme >>> 0, nome: n };
}
export const riga = (v, i, mio) => `<tr class="${mio ? 'mio' : ''}"><td>${i + 1}</td><td>${esc(v.nome)}</td><td>${Number(v.punti).toLocaleString('it')}</td><td>${v.vinta ? 'Vittoria' : 'Fermo a ' + (v.giorno | 0)}</td><td>${esc(PERSONAGGI[v.eroe]?.nome || '')}</td><td>${v.salvi | 0}</td><td>${esc(String(v.quando || '').split('-').reverse().join('/'))}</td></tr>`;
