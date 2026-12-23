// L'addestramento: una lezione alla volta, senza orde e senza sconfitta. Ogni passo dice cosa fare, dove, e quando è fatto.
// testo e tasto servono all'interfaccia (tocco = la versione per telefono).
export const LEZIONI = [
  { id: 'muovi', titolo: 'Muoviti', testo: 'Raggiungi il cerchio giallo.', tasto: 'W A S D, Maiusc per correre', tocco: 'Pollice sinistro: appoggialo e trascina',
    inizia: s => s.punto(s.L.x + 15, s.L.z + 8), fatto: s => s.vicino(s.meta, 4) },
  { id: 'spara', titolo: 'Spara', testo: 'Tre austriaci lenti. Mettili a dormire.', tasto: 'Mira col mouse, tieni premuto il clic', tocco: 'Mira e tiro sono automatici: basta avvicinarsi',
    inizia: s => { s.meta = null; for (let i = 0; i < 3; i++) s.zombie('fante', 14 + i * 2, 1.2 + i * .5, 30); }, fatto: s => !s.miei.some(n => n.hp > 0) },
  { id: 'cassa', titolo: 'Raccogli', testo: 'Le casse danno munizioni e materiali. I piatti bresciani curano.', tasto: 'Passaci sopra', tocco: 'Passaci sopra',
    inizia: s => { const p = s.punto(s.L.x - 12, s.L.z + 10); s.s.casse.push(s.cassa = { x: p.x, z: p.z, tipo: 'munizioni', q: 60 }); }, fatto: s => !s.s.casse.includes(s.cassa) },
  { id: 'libera', titolo: 'Libera un rione', testo: 'Batti le tre guardie, poi resta sotto la bandiera finché diventa azzurra.', tasto: 'Stai nel cerchio due secondi', tocco: 'Stai nel cerchio due secondi',
    inizia: s => { s.meta = s.s.rione('vittoria'); }, fatto: s => s.s.rione('vittoria').preso },
  { id: 'civili', titolo: 'Salva i civili', testo: 'Piazza Vittoria ha la metro: adesso i civili possono scappare. Falli partire.', tasto: 'C', tocco: 'Fai partire i civili', fai: 'partenza',
    inizia: s => { s.meta = s.s.uscite.find(u => u.rione === 'vittoria'); }, fatto: s => s.s.stat.salvi > 0 || s.s.civ.some(c => c.stato === 'marcia') },
  { id: 'memoria', titolo: 'La memoria', testo: 'La memoria risveglia i bresciani del 1849, che combattono per te. La danno alcuni rioni e i nemici battuti. Svegliane una banda.', tasto: '4, vicino a una tua bandiera', tocco: 'Tocca «Popolani», vicino a una tua bandiera',
    inizia: s => { s.s.ris.memoria = Math.max(s.s.ris.memoria, 60); s.meta = s.s.rione('vittoria'); }, fatto: s => s.s.contaBande() > 0 },
  { id: 'ordini', titolo: 'Dai ordini', testo: 'Una banda può seguirti, restare ferma, attaccare o difendere da sola dove serve. Mandala a difendere.', tasto: 'F, poi 3', tocco: 'Tocca «Ordini», poi «Difendete»',
    inizia: s => { s.meta = null; if (!s.s.contaBande()) s.s.ris.memoria = 60; }, fatto: s => s.s.mie().some(b => b.auto === 'difendi') },
  { id: 'difesa', titolo: 'Difendi la bandiera', testo: 'Le difese lavorano da sole mentre sei lontano. Monta una spingarda vicino alla bandiera.', tasto: 'R, poi 1', tocco: 'Tocca «Difese», poi «Spingarda»',
    inizia: s => { const R = s.s.ris; R.materiali = Math.max(R.materiali, 200); R.munizioni = Math.max(R.munizioni, 160); s.meta = s.s.rione('vittoria'); }, fatto: s => s.s.difese.length > 0 },
  { id: 'barricata', titolo: 'Chiudi una via', testo: 'Le barricate rallentano le orde. Vai al cerchio e alzane una verso la strada.', tasto: 'Tieni premuto B, poi rilascia', tocco: 'Tieni premuto «Barricata», poi lascia',
    inizia: s => { s.punto(...s.via()); s.s.ris.materiali = Math.max(s.s.ris.materiali, 160); }, fatto: s => s.s.barricate.length > 0 },
  { id: 'metro', titolo: 'Prendi la metro', testo: 'Dalle fermate si viaggia sottoterra, dalle tue bandiere si passa nei canali. Vai alla fermata Vittoria e scendi fino alla Stazione.', tasto: 'T alla fermata', tocco: 'Tocca «Metro» alla fermata',
    inizia: s => { s.meta = s.s.w.metro.find(m => m.id === 'm-vittoria'); }, fatto: s => s.s.g.viaggio?.tipo === 'metro' },
  { id: 'dote', titolo: 'La tua dote', testo: 'Ogni personaggio ha una dote speciale, che poi si ricarica. Usala.', tasto: 'Q', tocco: 'Il pulsante grande con la stella',
    inizia: s => { s.meta = null; s.s.g.cdD = 0; }, fatto: s => s.s.g.cdD > 0 },
  { id: 'prova', titolo: 'Prova finale', testo: 'Una piccola orda va verso le tue bandiere. Tieni la Loggia.', tasto: 'Tutto quello che hai imparato', tocco: 'Tutto quello che hai imparato',
    inizia: s => { s.meta = s.L; for (let i = 0; i < 14; i++) { const c = s.s.w.vicino(s.L.x + 45 + i % 4 * 2, s.L.z - 25 + (i >> 2) * 2); s.miei.push(s.s.crea(i % 5 === 4 ? 'grenzer' : 'fante', s.s.w.cx(c), s.s.w.cz(c), 40, 0)); } }, fatto: s => !s.miei.some(n => n.hp > 0) },
];
export class Scuola {
  constructor(s) { this.s = s; this.L = s.rioni[0]; this.k = -1; this.meta = null; this.miei = []; this.attesa = 1; }
  get lezione() { return LEZIONI[this.k]; }
  vicino(p, r) { return this.s.gio.some(g => Math.hypot(g.x - p.x, g.z - p.z) < r); }
  punto(x, z) { const c = this.s.w.vicino(x, z); return this.meta = { x: this.s.w.cx(c), z: this.s.w.cz(c), punto: true, nome: 'Qui' }; }
  zombie(tipo, d, a, hp) { const g = this.s.g, c = this.s.w.vicino(g.x + Math.sin(a) * d, g.z + Math.cos(a) * d); this.miei.push(this.s.crea(tipo, this.s.w.cx(c), this.s.w.cz(c), hp, 20)); }
  via() { // un punto vicino a piazza Vittoria dove una barricata chiude davvero la strada
    const s = this.s, r = s.rione('vittoria'), w = s.w; let b = null; for (const c of w.calpestabili) { const x = w.cx(c), z = w.cz(c), d = Math.hypot(x - r.x, z - r.z); if (d < 30 || d > 75 || c % 7) continue; for (const a of [0, 1.57]) { const p = s.progetto(x, z, a); if (p?.chiusa && p.len > 3 && p.len < 9 && (!b || d + p.len * 3 < b.v)) b = { v: d + p.len * 3, x, z }; } } return b ? [b.x, b.z] : [r.x + 30, r.z];
  }
  passo(dt) {
    const s = this.s; for (const k in s.ris) s.ris[k] = Math.max(s.ris[k], k === 'memoria' ? 0 : 60); for (const g of s.gio) g.vite = Math.max(3, g.vite); s.rioni[0].hp = Math.max(s.rioni[0].hp, 300);
    if (this.k >= 0 && !this.lezione.fatto(this)) return; if (this.k >= 0 && !this.pausa) { this.pausa = true; this.attesa = 1.1; s.ev('lezioneOk', { n: this.k, tot: LEZIONI.length }); }
    if ((this.attesa -= dt) > 0) return; if (this.k === LEZIONI.length - 1) { s.vittoria(); return; }
    this.k++; this.pausa = false; this.lezione.inizia(this); s.ev('lezione', { n: this.k });
  }
}
