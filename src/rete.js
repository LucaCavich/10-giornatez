// Giocare insieme. Un giocatore ospita: nel suo browser gira la partita vera. Gli altri mandano posizione e comandi e ricevono lo stato.
// Ciò che arriva dalla rete è sempre dato da controllare: nomi ripuliti, numeri forzati, testi presi dalle tabelle locali.
import { buono } from './guardaroba.js?my27c8kc';
import { POTERI } from './poteri.js?my27c8kc';
import { INCONTRI, PONTI } from './config.js?my27c8kc';
import { Sim, DT } from './sim.js?my27c8kc';
import { BANDE, DIFFICOLTA, PERSONAGGI, PREMI, TEMPO_SCELTA } from './regole.js?my27c8kc';
import { TEMPO_TG } from './telerutto.js?my27c8kc';
import { SCENARI } from './scenari.js?my27c8kc';
import { Arena, Duello } from './arena.js?my27c8kc';
import { pulisci } from './classifica.js?my27c8kc';
const VERS = 'bs60a', MASSIMO = 6, LOCALE = ['127.0.0.1', 'localhost'].includes(location.hostname), DOVE = LOCALE && new URLSearchParams(location.search).get('incontri') === 'prova' ? 'ws://127.0.0.1:5861/peerjs' : INCONTRI;
const LETTERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ', caso = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => LETTERE[b % 24]).join(''), N = v => Number.isFinite(+v) ? +v : 0, R1 = v => Math.round(v * 10) / 10, R2 = v => Math.round(v * 100) / 100;
const VIETATI = /(cazz|merd|stronz|puttan|troi[ae]|vaffa|porco ?d|dio ?(can|porc|bo)|nazi|hitler|negr|froci|ricchion)/i;
export const bravo = n => { const p = pulisci(n); return p.length < 2 || VIETATI.test(p.replace(/[ ._'-]/g, '')) ? 'Bresciano' : p; };
export const codiceBuono = c => /^[A-Z]{5}$/.test(c);
const BLOCCO = 'La compagnia esiste, ma le due reti non riescono a collegarsi direttamente. Prova dallo stesso Wi-Fi di chi ospita, oppure con un\'altra rete al posto di quella mobile.';
const STATI = ['attesa', 'marcia', 'rientro', 'assediati'], COMANDI = ['evoca', 'ordine', 'manda', 'bomba', 'usaDote', 'costruisci', 'difendi', 'partenza', 'viaggia', 'scegli'];

// ---------- collegamento ----------
class Filo { // un canale sicuro per comandi ed eventi (s) e uno veloce per le posizioni (v)
  constructor(rete, altro, cid) {
    this.r = rete; this.altro = altro; this.cid = cid; this.coda = []; const p = this.p = new RTCPeerConnection({ iceServers: DOVE === INCONTRI ? PONTI : [] }); this.s = p.createDataChannel('s', { negotiated: true, id: 0 }); this.v = p.createDataChannel('v', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); this.v.binaryType = 'arraybuffer';
    p.onicecandidate = e => e.candidate && rete.segnala('CANDIDATE', altro, { candidate: e.candidate, type: 'data', connectionId: cid }); p.onconnectionstatechange = () => { if (['failed', 'closed'].includes(p.connectionState)) this.cade(); else if (p.connectionState === 'disconnected') setTimeout(() => p.connectionState === 'disconnected' && this.cade(), 6000); };
    this.s.onopen = () => { this.vivo = true; rete.aperto(this); }; this.s.onclose = () => this.cade(); this.s.onmessage = e => this.arriva(e.data); this.v.onmessage = e => { if (typeof e.data === 'string') this.arriva(e.data); else if (e.data.byteLength < 60000) rete.foto(e.data); };
  }
  arriva(t) { if (typeof t !== 'string' || t.length > 200000) return; let j; try { j = JSON.parse(t); } catch { return; } if (j && typeof j === 'object') try { this.r.messaggio(this, j); } catch (e) { console.warn('messaggio di rete scartato', e); } }
  async segnale(t, q) { const p = this.p; if (t === 'OFFER') { await p.setRemoteDescription(q.sdp); await p.setLocalDescription(await p.createAnswer()); this.r.segnala('ANSWER', this.altro, { sdp: p.localDescription, type: 'data', connectionId: this.cid }); } else if (t === 'ANSWER') { this.risposto = true; await p.setRemoteDescription(q.sdp); } else if (t === 'CANDIDATE') { if (!p.remoteDescription) return void this.coda.push(q.candidate); await p.addIceCandidate(q.candidate); } if (t !== 'CANDIDATE') for (const c of this.coda.splice(0)) await p.addIceCandidate(c); }
  manda(j) { if (this.s.readyState === 'open') this.s.send(JSON.stringify(j)); } // ordinato e garantito
  veloce(d) { if (this.v.readyState === 'open' && this.v.bufferedAmount < 60000) this.v.send(d); }
  cade() { if (this.giu) return; this.giu = true; this.r.caduto(this); try { this.p.close(); } catch { /* già chiuso */ } }
}
export class Rete {
  // f: { lobby(), via(sim), fine(testo), cfg() -> {scenario, livello} }
  constructor(io, f) { this.io = io; this.f = f; this.fili = []; this.ospite = false; this.sim = null; this.saluto = () => { for (const l of this.fili) l.manda({ k: 'addio' }); }; addEventListener('pagehide', this.saluto); this.n = 0; this.posti = []; }
  async entra(codice) { // codice null = la piazza aperta a tutti: il primo che arriva la ospita
    this.codice = codice; this.id = `${VERS}-${codice || 'piazza'}`; if (await this.apri(this.id, true)) { this.ospite = true; this.posti = [{ i: 0, ...this.io }]; this.f.lobby(); return true; }
    if (this.finita) return false; return this.bussa();
  }
  async crea() { this.codice = caso(5); return this.entra(this.codice); }
  async raggiungi(codice) { this.codice = codice; this.id = `${VERS}-${codice}`; return this.bussa(); }
  async bussa() {
    if (!await this.apri(`${VERS}-${caso(12)}`)) return this.finisci('Il punto d\'incontro non risponde. Riprova tra poco.'), false; const cid = 'dc_' + caso(10), l = this.fili[0] = new Filo(this, this.id, cid); await l.p.setLocalDescription(await l.p.createOffer()); this.segnala('OFFER', this.id, { sdp: l.p.localDescription, type: 'data', connectionId: cid, label: cid, reliable: true, serialization: 'none' });
    return new Promise(r => { this.pronto = r; setTimeout(() => { if (!l.vivo && !this.finita) { this.finisci(l.risposto ? BLOCCO : this.codice ? 'Chi ospita non risponde: la compagnia potrebbe essere chiusa. Controlla il codice.' : 'La piazza non risponde: forse chi ospitava è appena uscito. Riprova tra un minuto.'); r(false); } }, 25000); });
  }
  apri(id, provo) { // collegamento al punto d'incontro
    return new Promise(ok => { const w = this.w = new WebSocket(`${DOVE}?key=peerjs&id=${id}&token=${caso(10).toLowerCase()}&version=1.5.5`); let fatto = false; const di = v => { if (!fatto) { fatto = true; ok(v); } }; setTimeout(() => { if (!fatto) { w.close(); if (provo) this.finisci('Il punto d\'incontro non risponde. Riprova tra poco.'); di(false); } }, 9000);
      w.onmessage = e => { let j; try { j = JSON.parse(e.data); } catch { return; } if (j.type === 'OPEN') { clearInterval(this.hb); this.hb = setInterval(() => w.readyState === 1 && w.send('{"type":"HEARTBEAT"}'), 5000); di(true); } else if (j.type === 'ID-TAKEN') { w.onclose = null; w.close(); di(false); } else if (['OFFER', 'ANSWER', 'CANDIDATE'].includes(j.type)) this.segnale(j); else if (j.type === 'EXPIRE' && !this.ospite && !this.fili[0]?.vivo && !this.fili[0]?.risposto) { this.finisci(this.codice ? 'Nessuna compagnia aperta con questo codice.' : 'La piazza si è appena liberata. Riprova.'); this.pronto?.(false); } };
      w.onerror = () => { if (!fatto && provo) this.finisci('Il punto d\'incontro non risponde. Controlla la connessione.'); di(false); };
      w.onclose = () => { clearInterval(this.hb); if (this.ospite && !this.finita && fatto) setTimeout(() => { if (!this.finita) this.apri(id); }, 4000); }; }); // chi ospita resta raggiungibile
  }
  segnala(type, dst, payload) { if (this.w?.readyState === 1) this.w.send(JSON.stringify({ type, payload, dst })); }
  segnale({ type, src, payload }) { if (!payload || typeof src !== 'string') return; const cid = payload.connectionId; let l = this.fili.find(l => l.altro === src && l.cid === cid); if (!l) { if (type !== 'OFFER' || !this.ospite || this.fili.length > 12) return; l = new Filo(this, src, cid); this.fili.push(l); } l.segnale(type, payload).catch(() => l.cade()); }
  aperto(l) { if (!this.ospite) { l.manda({ k: 'ciao', nome: this.io.nome, idP: this.io.idP, asp: this.io.asp }); this.pronto?.(true); } }
  caduto(l) {
    this.fili = this.fili.filter(q => q !== l); if (!this.ospite) return this.finisci(l.vivo ? 'Chi ospitava la partita se n\'è andato.' : BLOCCO);
    this.posti = this.posti.filter(p => p !== l.posto); if (l.g && this.sim) { this.sim.esce(l.g); this.sim.ev('compagno', { nome: l.g.nome, via: 1 }); } this.elenco();
  }
  finisci(t) { if (this.finita) return; this.chiudi(); this.f.fine(t); }
  chiudi() { this.finita = true; removeEventListener('pagehide', this.saluto); this.saluto(); clearInterval(this.hb); for (const l of this.fili) { l.giu = true; setTimeout(() => { try { l.p.close(); } catch { /* già chiuso */ } }, 300); } this.fili = []; if (this.w) { this.w.onclose = null; this.w.close(); } this.battito?.terminate(); }
  tutti(j) { const t = JSON.stringify(j); for (const l of this.fili) if (l.posto && l.s.readyState === 'open') l.s.send(t); }
  elenco() { const c = this.f.cfg(); this.tutti({ k: 'lobby', posti: this.posti.map(({ i, nome, idP, asp }) => ({ i, nome, idP, asp })), ...c, gioca: !!this.sim }); this.f.lobby(); }
  cambia(idP, asp = null) { Object.assign(this.io, { idP, asp }); if (this.ospite) { Object.assign(this.posti[0], { idP, asp }); this.elenco(); } else this.fili[0]?.manda({ k: 'eroe', idP, asp }); }

  // ---------- messaggi ----------
  messaggio(l, j) {
    l.ora = performance.now(); if (j.k === 'addio') return l.cade();
    if (this.ospite) {
      if (j.k === 'ciao' && !l.posto) { if (this.posti.length >= MASSIMO) { l.manda({ k: 'piena' }); setTimeout(() => l.cade(), 500); return; } l.posto = { i: ++this.n, nome: bravo(j.nome), idP: Object.hasOwn(PERSONAGGI, j.idP) ? j.idP : 'juan', asp: buono(j.asp) }; this.posti.push(l.posto); this.elenco(); if (this.sim && this.sim.fase !== 'sconfitta' && this.sim.fase !== 'vittoria') { this.siede(l); this.sim.ev('compagno', { nome: l.posto.nome }); this.invita(l); } }
      else if (!l.posto) return; else if (j.k === 'eroe' && Object.hasOwn(PERSONAGGI, j.idP)) { l.posto.idP = j.idP; l.posto.asp = buono(j.asp); this.elenco(); }
      else if (j.k === 'p' && l.g) { const g = l.g, I = g.inp; g.rete = { x: N(j.x), z: N(j.z), a: N(j.a), vx: N(j.vx), vz: N(j.vz), fiato: N(j.f), tp: j.tp | 0, q: N(j.q) }; g.arma = Math.max(0, Math.min(2, j.w | 0)); I.ax = N(j.ax); I.az = N(j.az); I.fuoco = !!(j.b & 1); I.sciabola = !!(j.b & 2); I.azione = !!(j.b & 4); I.smonta = !!(j.b & 8); }
      else if (j.k === 'c' && l.g && COMANDI.includes(j.n)) { const s = this.sim, a = (Array.isArray(j.a) ? j.a : []).slice(0, 3); s.con(l.g, () => { if (j.n === 'manda' || j.n === 'ordine') { const b = s.mie().find(b => b.id === (j.n === 'manda' ? a[0] : a[1])); if (j.n === 'ordine') { if (['segui', 'resta', 'difendi', 'attacca'].includes(a[0])) s.ordine(a[0], b); } else if (b && Number.isFinite(a[1]) && Number.isFinite(a[2])) s.manda(b, a[1], a[2]); } else if (j.n === 'viaggia') s.viaggia(String(a[0])); else if (['evoca', 'difendi', 'scegli'].includes(j.n)) s[j.n](Math.max(0, Math.min(3, a[0] | 0))); else s[j.n](); }); }
      return;
    }
    if (j.k === 'piena') { l.vivo = false; this.finisci('Sono già in sei. Riprova più tardi, oppure crea la tua compagnia.'); }
    else if (j.k === 'lobby' && Array.isArray(j.posti)) { this.posti = j.posti.slice(0, MASSIMO).filter(p => Object.hasOwn(PERSONAGGI, p.idP)).map(p => ({ i: p.i | 0, nome: bravo(p.nome), idP: p.idP, asp: buono(p.asp) })); this.dati = { scenario: Object.hasOwn(SCENARI, j.scenario) ? j.scenario : 'giornate', livello: Object.hasOwn(DIFFICOLTA, j.livello) ? j.livello : 'recluta' }; this.f.lobby(); }
    else if (j.k === 'via') { if (!Object.hasOwn(SCENARI, j.scenario) || !Object.hasOwn(DIFFICOLTA, j.livello)) return; this.f.via(this.sim = new SimLontana(this, j)); }
    else if (this.sim) { if (j.k === 'st') this.sim.stato(j); else if (j.k === 'p') { this.sim.vistoT = Math.max(this.sim.vistoT || 0, N(j.t)); this.sim.giocatori(j.g); } else if (j.k === 'e' && Array.isArray(j.e)) this.sim.accadono(j.e); }
  }
  comando(n, ...a) { this.fili[0]?.manda({ k: 'c', n, a }); return null; }
  foto(b) { this.sim?.foto?.(b); }

  // ---------- chi ospita ----------
  via() { // si comincia: vale anche per "Ancora"
    const { scenario, livello } = this.f.cfg(); this.seme = (Date.now() & 0xffffff) || 1; const s = this.sim = new (scenario === 'duello' ? Duello : Sim)(this.f.mondo, { difficolta: livello, personaggio: this.io.idP, nome: this.io.nome, aspetto: this.io.asp, scenario, seme: this.seme }); s.eventi.length = 0; for (const l of this.fili) if (l.posto) this.siede(l); if (s.duello) s.turno(); else s.iniziaGiorno(); for (const l of this.fili) if (l.posto) this.invita(l); this.k = 0; this.f.via(s);
    if (!this.battito) { this.battito = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); this.battito.onmessage = () => document.hidden && this.f.batti(); } // se chi ospita cambia scheda, la partita degli altri non si ferma
  }
  siede(l) { l.g = this.sim.entra(l.posto.idP, l.posto.nome, l.posto.asp); }
  invita(l) { const c = this.f.cfg(); l.manda({ k: 'via', ...c, seme: this.seme, io: l.g.i, gio: this.sim.gio.map(g => [g.i, g.idP, g.nome, g.asp]) }); l.manda(this.istantanea(true)); }
  passo(s) { // dopo ogni passo della simulazione
    if (!this.ospite) return; for (const l of this.fili) if (l.g && performance.now() - l.ora > 1200) { Object.assign(l.g.inp, { fuoco: false, sciabola: false, azione: false, smonta: false }); l.g.vx = l.g.vz = 0; } const ev = s.eventi.filter(e => !['alleatoMorto', 'mira0'].includes(e.t)); this.k = (this.k || 0) + 1;
    if (ev.length) for (const l of this.fili) if (l.g) { const m = ev.filter(e => (e.t !== 'no' && e.t !== 'ordine') || e.p === l.g.i).map(e => e.t === 'scelta' ? { ...e, sc: s.scelte.map(p => p.id) } : e.t === 'fine' ? { ...e, perche: s.perche, ok: s.duello ? s.vince === l.g.i : e.ok } : e.t === 'barricata' ? { ...e, b: { ...e.b } } : e); if (m.length) l.manda({ k: 'e', e: m }); }
    if (this.k % 2 === 0) { const t = JSON.stringify({ k: 'p', t: R2(s.t), g: s.gio.map(g => this.scheda(s, g)) }); for (const l of this.fili) if (l.g) l.veloce(t); } else { const b = this.scatta(s); for (const l of this.fili) if (l.g) l.veloce(b); }
    if (this.k % 6 === 0 || ev.some(e => ['scelta', 'giorno', 'fine', 'scelto', 'cassa', 'piatto', 'evoca', 'difesa', 'giro', 'vinceGiro', 'caduto'].includes(e.t))) this.tutti(this.istantanea(false));
  }
  scheda(s, g) { const V = g.viaggio, a = g.azione; return [g.i, R2(g.x), R2(g.z), R2(g.a), R1(g.vx), R1(g.vz), R1(g.hp), g.max, R1(g.morto), R1(g.dote), g.tp, g.arma, V ? [V.tipo, V.nome, R1(V.x0), R1(V.z0), R1(V.x1), R1(V.z1), R2(V.t), R2(V.T), R2(V.attesa)] : 0, [g.cdS, g.cdB, g.cdV, g.cdD, g.cdP, g.brio, g.forza, g.furia, g.serie, g.vite, g.fuori ? 1 : 0, s.t - g.colpito < .15 ? 1 : 0, g.uccisi].map(R1), a ? [a.tipo, a.r?.id || 0, a.b?.liv || 0, a.costo || 0, R2(a.k || 0)] : 0]; }
  scatta(s) { // posizioni di nemici, alleati e civili: 14 byte ciascuno
    const T = s.tipi ??= Object.keys(s.sc.nemici), n = s.nemici.length + s.alleati.length + s.civ.length, b = new ArrayBuffer(n * 14), d = new DataView(b); let o = 0; const M = (tipo, id, e, fl, ex) => { d.setUint8(o, tipo); d.setUint8(o + 1, fl); d.setUint16(o + 2, id & 65535); d.setInt16(o + 4, Math.round(e.x * 36)); d.setInt16(o + 6, Math.round(e.z * 36)); d.setUint8(o + 8, ((e.a % 6.2832 + 6.2832) % 6.2832) * 40.7); d.setUint8(o + 9, Math.max(0, Math.min(1, e.hp / e.max)) * 255); d.setUint8(o + 10, Math.min(255, e.v * 12)); d.setUint8(o + 11, Math.min(1, e.att) * 255); d.setUint16(o + 12, ex); o += 14; };
    for (const e of s.nemici) M(T.indexOf(e.tipo), e.id ??= s.uid++, e, (s.t - e.colpito < .12 ? 1 : 0) | (e.base ? 2 : 0), e.max > 1000 ? 1 : 0); for (const e of s.alleati) M(100, e.id ??= s.uid++, e, (e.sotto ? 1 : 0) | (e.sorge > 0 ? 2 : 0), e.b.id & 65535); for (const e of s.civ) M(101, e.id, e, STATI.indexOf(e.stato) | (e.paura ? 4 : 0) | (s.t - e.colpito < .12 ? 8 : 0), Math.floor(e.k * 1000)); return b;
  }
  istantanea(tutto) {
    const s = this.sim, A = s.asino, a = s.anello; return { k: 'st', du: s.duello ? { a: [a.x, a.z, a.r, a.x1, a.z1, a.r1, a.t].map(R2), st: a.stringe ? 1 : 0, via: R2(s.via), pg: R2(s.pausaG), n: s.giro, g: s.gio.map(g => [g.i, g.vinti, [...g.armi], R1(g.ris.munizioni), g.nebbia ? 1 : 0]), re: s.registro.map(q => [R1(s.t - q.t), q.chi, q.da, q.k]) } : 0, t: R2(s.t), tg: R2(s.tg), gn: s.giorno, fase: s.fase, ts: R1(s.tScelta || 0), ris: Object.values(s.ris).map(R1), mod: s.mod, stat: Object.fromEntries(Object.entries(s.stat).map(([k, v]) => [k, R1(v)])), gio: s.gio.map(g => [g.i, g.idP, g.nome, g.reliquie, g.p === PERSONAGGI[g.idP] ? 0 : 1, g.asp || 0]), pw: [R1(s.pot.pegol), R1(s.pot.gardone), R1(s.pot.pirlo), s.pot.spiedo ? [R1(s.pot.spiedo.x), R1(s.pot.spiedo.z), R1(s.pot.spiedo.t)] : 0],
      ri: s.rioni.map(r => [r.preso ? 1 : 0, R1(r.hp), R2(r.alzata), R1(s.t - r.colpito), r.ostili | 0]), us: s.uscite.map(u => [u.salvi, u.posti, u.oggi ? 1 : 0]), ba: s.barricate.map(b => tutto ? { ...b } : [b.id, b.liv, R1(b.hp), b.max, R1(s.t - b.colpita)]), tutto: tutto ? 1 : 0, bo: s.bombe.map(b => [R1(b.x), R1(b.z), R2(b.t), b.r]), gr: s.granate.map(b => [b.x0, b.z0, b.x, b.z, b.t, b.T].map(R2)),
      ca: s.casse.map(c => [c.uid ??= s.uid++, R1(c.x), R1(c.z), c.tipo, c.piatto ?? -1]), di: s.difese.map(d => [d.id, d.k, R2(d.x), R2(d.z), R2(d.a), d.r, R1(d.hp), d.max, R2(d.att), R1(s.t - d.colpito)]), bn: s.bande.map(b => [b.id, b.tipo.id, b.tipo.n, b.capo?.i ?? -1, b.segui ? 1 : 0, b.auto || 0, R1(b.x), R1(b.z), b.dove?.id || 0, b.guardia ? 1 : 0]),
      so: s.sos ? [R1(s.sos.x), R1(s.sos.z), R1(s.sos.t), s.sos.gente ? 1 : 0] : 0, as: A ? [R2(A.x), R2(A.z), R2(A.a), R1(A.v), R1(A.hp), A.stato, R1(A.t), A.casa ? [A.casa.x, A.casa.z] : 0] : 0, po: [...new Set(s.code.map(c => c.porta))], rl: s.reliquie.map(r => r.id), co: s.gio.map(g => { const c = s.con(g, () => s.colonna()); return c ? [g.i, c.r.id, c.u?.rione || 0, c.gr.length, c.inAttesa] : [g.i, 0]; }) };
  }
}

// ---------- chi si collega ----------
// Stessa interfaccia della simulazione vera, ma calcola solo il proprio movimento: il resto arriva da chi ospita.
export class SimLontana extends Sim {
  constructor(rete, j) {
    const io = j.gio.find(g => g[0] === j.io); super(rete.f.mondo, { difficolta: j.livello, scenario: j.scenario, seme: j.seme >>> 0, personaggio: Object.hasOwn(PERSONAGGI, io?.[1]) ? io[1] : 'juan', nome: bravo(io?.[2]), aspetto: buono(io?.[3]) });
    this.rete = rete; this.g.i = j.io; this.eventi.length = 0; for (const k of ['nemici', 'alleati', 'civ', 'bande', 'barricate', 'casse', 'code', 'difese', 'bombe', 'granate']) this[k] = []; this.gente = new Map(); this.tipi = Object.keys(this.sc.nemici); this.col = new Map(); this.eventi.push({ t: 'giorno', n: 0 });
    if (this.sc.duello) { this.arena = 'fame'; this.duello = true; Arena.prototype.campo.call(this); this.anello = { x: 0, z: 0, r: 60, x1: 0, z1: 0, r1: 40, t: 9 }; this.registro = []; this.via = 3.2; this.pausaG = 0; this.giro = 1; this.g.armi = new Set([0]); this.g.vinti = 0; this.progetto = this.rioneVicino = this.fermata = () => null; this.mete = () => []; }
    for (const n of COMANDI) this[n] = (...a) => rete.comando(n, ...a.map(q => q && typeof q === 'object' ? q.id : q).filter(q => q !== undefined));
  }
  get ostili() { return this.nemici; } get vivi() { return this.gio.filter(g => this.inCampo(g)).length; }
  colonna() { const c = this.col.get(this.g.i); return c && c[1] && this.rione(c[1]) ? { r: this.rione(c[1]), u: this.uscite.find(u => u.rione === c[2]), gr: { length: c[3] | 0 }, inAttesa: c[4] | 0 } : null; }
  passo() {
    const l0 = this.rete.fili[0]; if (l0?.ora && performance.now() - l0.ora > 8000) { setTimeout(() => l0.cade()); return; } // chi ospita è sparito senza salutare
    const dt = DT, g = this.g, I = g.inp; this.t += dt; if (this.fase === 'scelta') this.tScelta -= dt; if (this.fase === 'gioco') this.tg += dt;
    for (const e of this.gente.values()) { const d = Math.hypot(e.tx - e.x, e.tz - e.z), k = d > 8 ? 1 : .34; e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; let q = (e.ta - e.a) % 6.2832; if (q > 3.1416) q -= 6.2832; if (q < -3.1416) q += 6.2832; e.a += q * .4; e.att = Math.max(0, e.att - dt * 3); }
    for (const p of this.gio) if (p.tx !== undefined && (p !== g || !this.inCampo(g))) { const k = Math.hypot(p.tx - p.x, p.tz - p.z) > 9 ? 1 : .34; p.x += (p.tx - p.x) * k; p.z += (p.tz - p.z) * k; if (p !== g) p.a = p.ta; }
    for (const b of this.bombe) b.t = Math.max(0, b.t - dt); for (const b of this.granate) b.t = Math.min(b.T, b.t + dt); const A = this.asino; if (A?.tx !== undefined) { A.x += (A.tx - A.x) * .3; A.z += (A.tz - A.z) * .3; }
    const fermo = this.duello && (this.via > 0 || this.pausaG > 0); if (this.duello) { this.via = Math.max(0, this.via - dt); this.pausaG = Math.max(0, this.pausaG - dt); if (!g.armi.has(g.arma)) g.arma = 0; }
    if (fermo) { g.vx = g.vz = 0; g.a = Math.atan2(I.ax - g.x, I.az - g.z); } else if (this.inCampo(g) && this.fase === 'gioco') this.moto(dt); g.cdS = Math.max(0, g.cdS - dt);
    this.rete.fili[0]?.veloce(JSON.stringify({ k: 'p', q: this.vistoT || 0, x: R2(g.x), z: R2(g.z), a: R2(g.a), vx: R1(g.vx), vz: R1(g.vz), f: R1(g.fiato), tp: g.tp, w: g.arma, ax: R2(I.ax), az: R2(I.az), b: (I.fuoco ? 1 : 0) | (I.sciabola ? 2 : 0) | (I.azione ? 4 : 0) | (I.smonta ? 8 : 0) }));
  }
  accadono(l) { for (const e of l.slice(0, 400)) { if (!e || typeof e.t !== 'string') continue; if (e.t === 'barricata') { this.mura(e.b); e.b = this.barricate.at(-1); } if (e.t === 'crollo' || e.t === 'smonta') this.smura(e.id); if (e.t === 'scelta') { this.fase = 'scelta'; this.tScelta = TEMPO_TG + TEMPO_SCELTA; this.scelte = (e.sc || []).map(id => PREMI.find(p => p.id === id)).filter(Boolean); } if (e.t === 'fine') { this.perche = String(e.perche || '').slice(0, 160); this.fase = e.ok ? 'vittoria' : 'sconfitta'; } if (e.t === 'giorno') { this.giorno = Math.max(0, Math.min(this.sc.giornate.length - 1, e.n | 0)); e.n = this.giorno; this.fase = 'gioco'; } this.eventi.push(e); } }
  mura(b) { if (!b || !Array.isArray(b.celle) || this.barricate.some(q => q.id === b.id)) return; const o = { id: b.id | 0, x: N(b.x), z: N(b.z), dx: N(b.dx), dz: N(b.dz), len: Math.min(40, N(b.len)), liv: Math.max(1, Math.min(3, b.liv | 0)), hp: N(b.hp), max: N(b.max) || 1, costo: N(b.costo), colpita: -99, celle: b.celle.slice(0, 200).map(c => c | 0).filter(c => c >= 0 && c < this.w.barr.length) }; for (const c of o.celle) this.w.barr[c] = o.id; this.barricate.push(o); if (this.vivoGia) this.nuove = true; }
  smura(id) { const b = this.barricate.find(b => b.id === id); if (!b) return; for (const c of b.celle) if (this.w.barr[c] === id) this.w.barr[c] = 0; this.barricate = this.barricate.filter(q => q !== b); }
  giocatori(l) {
    if (!Array.isArray(l)) return; for (const q of l) { const g = this.gio.find(g => g.i === q[0]); if (!g) continue; const io = g === this.g, V = q[12], c = q[13] || []; g.tx = N(q[1]); g.tz = N(q[2]); g.ta = N(q[3]); if (!io) { g.vx = N(q[4]); g.vz = N(q[5]); g.arma = q[11] | 0; } g.hp = N(q[6]); g.max = N(q[7]) || 1; g.morto = N(q[8]); g.dote = N(q[9]);
      if (io && (q[10] | 0) !== g.tp) { g.tp = q[10] | 0; g.x = g.tx; g.z = g.tz; g.vx = g.vz = 0; }
      const era = g.viaggio; g.viaggio = V ? Object.assign(era || {}, { tipo: V[0] === 'metro' ? 'metro' : 'canali', nome: String(V[1]).slice(0, 40), x0: N(V[2]), z0: N(V[3]), x1: N(V[4]), z1: N(V[5]), t: N(V[6]), T: N(V[7]) || 1, attesa: N(V[8]) }) : null; ['cdS', 'cdB', 'cdV', 'cdD', 'cdP', 'brio', 'forza', 'furia', 'serie', 'vite'].forEach((k, i) => { g[k] = N(c[i]); }); g.fuori = !!c[10]; if (c[11]) g.colpito = this.t; g.uccisi = N(c[12]);
      const a = q[14]; g.azione = a && ['libera', 'lontano', 'ripara', 'migliora'].includes(a[0]) && (a[1] ? this.rione(a[1]) : true) ? { tipo: a[0], r: a[1] ? this.rione(a[1]) : null, b: { liv: Math.min(2, a[2] | 0) }, costo: N(a[3]), k: N(a[4]) } : null; }
  }
  foto(b) {
    const d = new DataView(b), visti = new Set(), ne = [], al = [], ci = []; for (let o = 0; o + 14 <= b.byteLength; o += 14) {
      const T = d.getUint8(o), fl = d.getUint8(o + 1), id = d.getUint16(o + 2), x = d.getInt16(o + 4) / 36, z = d.getInt16(o + 6) / 36, ex = d.getUint16(o + 12), ch = (T < 100 ? 'n' : T === 100 ? 'a' : 'c') + id; let e = this.gente.get(ch); if (T < 100 && !this.tipi[T]) continue; const nuovo = !e; if (nuovo) this.gente.set(ch, e = { id, x, z, a: 0, att: 0, colpito: -99, k: (id * 7919 % 1000) / 1000, vx: 0, vz: 0 });
      visti.add(ch); e.tx = x; e.tz = z; e.ta = d.getUint8(o + 8) / 40.7; if (nuovo) e.a = e.ta; const h = d.getUint8(o + 9) / 255; e.v = d.getUint8(o + 10) / 12; e.att = Math.max(e.att, d.getUint8(o + 11) / 255);
      if (T < 100) { e.tipo = this.tipi[T]; const m = this.sc.nemici[e.tipo]; e.max = m.hp; e.r = m.r; e.hp = Math.max(.01, h * e.max); if (fl & 1) e.colpito = this.t; e.base = !!(fl & 2); ne.push(e); }
      else if (T === 100) { e.b = this.bande.find(q => (q.id & 65535) === ex); if (!e.b) continue; e.max = e.b.tipo.hp || 100; e.hp = Math.max(.01, h * e.max); e.i ??= id % 8; e.sorge = fl & 2 ? Math.max(0, (e.sorge ?? 1.2) - .07) : 0; e.sotto = fl & 1; if (!e.sotto) al.push(e); } else { e.max = 100; e.hp = Math.max(.01, h * 100); e.stato = STATI[fl & 3]; e.paura = !!(fl & 4); if (fl & 8) e.colpito = this.t; e.k = ex / 1000; ci.push(e); }
    }
    for (const k of this.gente.keys()) if (!visti.has(k)) this.gente.delete(k); this.nemici = ne; this.alleati = al; this.civ = ci;
  }
  gara(d) {
    const A = this.anello; ['x', 'z', 'r', 'x1', 'z1', 'r1', 't'].forEach((k, i) => { A[k] = N(d.a?.[i]); }); A.stringe = !!d.st; this.via = N(d.via); this.pausaG = N(d.pg); this.giro = d.n | 0;
    for (const q of Array.isArray(d.g) ? d.g.slice(0, MASSIMO) : []) { const g = this.gio.find(g => g.i === q[0]); if (!g) continue; const v = g.armi || new Set([0]); g.vinti = q[1] | 0; g.armi = new Set((Array.isArray(q[2]) ? q[2] : []).filter(i => i === 0 || i === 1 || i === 2)); g.nebbia = !!q[4]; if (g === this.g) { this.ris.munizioni = N(q[3]); for (const i of g.armi) if (!v.has(i)) g.arma = i; } }
    this.registro = (Array.isArray(d.re) ? d.re.slice(0, 5) : []).map(q => ({ t: this.t - N(q[0]), chi: bravo(q[1]), da: bravo(q[2]), k: q[3] | 0 }));
  }
  stato(j) {
    this.t += Math.abs(j.t - this.t) > .5 ? j.t - this.t : (j.t - this.t) * .1; this.tg = N(j.tg); this.giorno = Math.max(0, Math.min(this.sc.giornate.length - 1, j.gn | 0)); if (['gioco', 'scelta'].includes(j.fase) && !['sconfitta', 'vittoria'].includes(this.fase)) this.fase = j.fase; this.tScelta = N(j.ts); ['materiali', 'munizioni', 'memoria'].forEach((k, i) => { this.ris[k] = N(j.ris[i]); }); for (const k in this.mod) this.mod[k] = N(j.mod[k]); for (const k in this.stat) this.stat[k] = N(j.stat[k]);
    const ids = new Set(); for (const [i, idP, nome, rel, , asp] of j.gio.slice(0, MASSIMO)) { ids.add(i); let g = this.gio.find(g => g.i === i); if (!g) { if (!Object.hasOwn(PERSONAGGI, idP)) continue; g = this.entra(idP, bravo(nome), buono(asp)); g.i = i; } g.reliquie = (Array.isArray(rel) ? rel : []).filter(r => this.w.reliquie.some(q => q.id === r)); } this.gio = this.gio.filter(g => ids.has(g.i) || g === this.g);
    { const [a, b, c, e] = Array.isArray(j.pw) ? j.pw : [], p = this.pot; p.pegol = N(a); p.gardone = N(b); p.pirlo = N(c); p.spiedo = Array.isArray(e) ? { x: N(e[0]), z: N(e[1]), t: N(e[2]) } : null; }
    this.rioni.forEach((r, i) => { const q = j.ri[i] || []; r.preso = !!q[0]; r.hp = N(q[1]); r.alzata = N(q[2]); r.colpito = this.t - N(q[3]); r.ostili = q[4] | 0; }); this.uscite.forEach((u, i) => { const q = j.us[i] || []; u.salvi = N(q[0]); u.posti = N(q[1]); u.oggi = !!q[2]; });
    if (j.tutto) for (const b of j.ba) { this.mura(b); this.eventi.push({ t: 'muratura', b: this.barricate.at(-1) }); } else { const v = new Set(); for (const q of j.ba) { v.add(q[0]); const b = this.barricate.find(b => b.id === q[0]); if (!b) continue; const liv = Math.max(1, Math.min(3, q[1] | 0)); if (liv !== b.liv) { b.liv = liv; this.eventi.push({ t: 'muratura', b }); } b.hp = N(q[2]); b.max = N(q[3]) || 1; b.colpita = this.t - N(q[4]); } }
    this.bombe = j.bo.map(b => ({ x: N(b[0]), z: N(b[1]), t: N(b[2]), r: N(b[3]) })); this.granate = j.gr.map(b => ({ x0: N(b[0]), z0: N(b[1]), x: N(b[2]), z: N(b[3]), t: N(b[4]), T: N(b[5]) || 1 }));
    const TC = ['materiali', 'munizioni', 'memoria', 'piatto', 'carro', 'fieno', 'doppietta', 'mitraglietta', 'potere']; this.casse = j.ca.filter(c => TC.includes(c[3]) && (c[3] !== 'potere' || POTERI[c[4]])).map(c => this.casse.find(o => o.uid === c[0]) || { uid: c[0], x: N(c[1]), z: N(c[2]), tipo: c[3], piatto: Math.max(0, c[4] | 0) }); this.difese = j.di.filter(d => d[1] >= 0 && d[1] < 3 && this.rione(d[5])).map(d => Object.assign(this.difese.find(o => o.id === d[0]) || {}, { id: d[0] | 0, k: d[1] | 0, x: N(d[2]), z: N(d[3]), a: N(d[4]), r: d[5], hp: N(d[6]), max: N(d[7]) || 1, att: N(d[8]), colpito: this.t - N(d[9]) }));
    const E = this.sc.eroe; this.bande = j.bn.map(b => { const T = BANDE.find(t => t.id === b[1]) || (b[1] === E.id ? { ...BANDE[0], id: E.id, nome: E.nome } : null); return T && Object.assign(this.bande.find(o => o.id === b[0]) || {}, { id: b[0], tipo: { ...T, n: b[2] | 0 }, capo: this.gio.find(g => g.i === b[3]) || null, segui: !!b[4], auto: ['difendi', 'attacca'].includes(b[5]) ? b[5] : null, x: N(b[6]), z: N(b[7]), dove: b[8] ? this.rione(b[8]) : null, guardia: !!b[9] }); }).filter(Boolean);
    this.sos = j.so ? { x: N(j.so[0]), z: N(j.so[1]), t: N(j.so[2]), gente: !!j.so[3] } : null; if (this.asino && j.as) { const A = this.asino, q = j.as; A.tx = N(q[0]); A.tz = N(q[1]); A.a = N(q[2]); A.v = N(q[3]); A.hp = N(q[4]); A.stato = ['cammina', 'fermo', 'consegna', 'fuga'].includes(q[5]) ? q[5] : 'cammina'; A.t = N(q[6]); A.casa = q[7] ? { x: N(q[7][0]), z: N(q[7][1]) } : null; if (Math.hypot(A.tx - A.x, A.tz - A.z) > 12) { A.x = A.tx; A.z = A.tz; } }
    if (this.duello && j.du) this.gara(j.du);
    this.code = j.po.filter(p => this.w.porte.some(q => q.id === p)).map(porta => ({ porta })); this.reliquie = this.w.reliquie.filter(r => j.rl.includes(r.id)); this.col = new Map(j.co.map(c => [c[0], c]));
  }
}
