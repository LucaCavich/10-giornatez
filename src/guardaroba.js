// Il personaggio creato dal giocatore: aspetto, abiti, oggetti speciali e i traguardi che li sbloccano.
// Niente grafica e niente browser: gira uguale nel gioco, in rete e nelle prove.
export const PELLI = ['#f0cdb0', '#e0b08e', '#d9a67e', '#c98f64', '#a06a45', '#8a5a3c', '#5f3d28'];
export const CHIOME = ['#17120e', '#2a1a12', '#5a3418', '#7a4a22', '#b5651d', '#ecc965', '#d9d6cc', '#8f8b84', '#b3262a', '#2f7fc4'];
export const STOFFE = ['#1d1f24', '#f2f2ee', '#8f8a80', '#a5281f', '#d8322a', '#d9662b', '#f4c430', '#1f7a45', '#4f7a4a', '#2f9c8c', '#2467b0', '#24406b', '#6a3fa0', '#d4708f', '#7a5230', '#22262e'];
export const TAGLI = ['Corti', 'Lunghi', 'Ricci', 'Coda', 'Cresta', 'Rasati'], CORPI = ['Snella', 'Media', 'Robusta'], VISI = ['Pulito', 'Baffi', 'Barba', 'Occhiali'];
const S = 'sfera', C = 'cil';

// Cosa sblocca cosa. k = voce dei progressi, n = quanto ne serve
const T = (k, n, t) => ({ k, n, t });
export const TESTE = [
  { nome: 'Niente' }, { nome: 'Coppola', p: [[0, '#5b5347', .43, .17, .46, 0, 1.9, -.01, S], [0, '#474037', .27, .035, .17, 0, 1.865, .2]] },
  { nome: 'Berretto', p: [[0, '#2467b0', .41, .24, .43, 0, 1.87, -.02, S], [0, '#1b4f8e', .3, .035, .22, 0, 1.83, .24]] },
  { nome: 'Occhiali da sole', p: [[0, '#101114', .34, .08, .05, 0, 1.695, .175], [0, '#101114', .36, .03, .3, 0, 1.71, .03]] },
  { nome: 'Elmetto da cantiere', u: T('opere', 40, 'Costruisci 40 tra barricate e difese'), p: [[0, '#f2b21b', .44, .32, .46, 0, 1.88, -.01, S], [0, '#f2b21b', .5, .04, .56, 0, 1.82, .02, C], [0, '#d99a10', .08, .06, .44, 0, 2.03, -.01]] },
  { nome: 'Casoncello', u: T('piatti', 25, 'Mangia 25 piatti'), p: [[0, '#f0d27a', .62, .3, .46, 0, 1.94, 0, S], [0, '#e2bd5a', .7, .06, .3, 0, 1.9, .06], [0, '#5a7a3a', .12, .04, .2, .1, 2.09, .02]] },
  { nome: 'Corona d\'alloro', u: T('vinte', 1, 'Vinci una partita'), p: [[0, '#4f8a3a', .46, .5, .46, 0, 1.86, 0, 'anello'], ...[-1, 1].flatMap(s => [0, 1, 2].map(i => [0, '#6aa84a', .07, .13, .05, s * (.19 - i * .045), 1.88 + i * .02, .02 + i * .075]))] },
  { nome: 'Cilindro del barone', u: T('boss', 8, 'Batti 8 capi'), p: [[0, '#15161a', .58, .04, .58, 0, 1.87, 0, C], [0, '#15161a', .36, .42, .36, 0, 2.07, 0, C], [0, '#a5281f', .375, .07, .375, 0, 1.92, 0, C]] },
  { nome: 'Aureola', u: T('reliquie', 3, 'Raccogli 3 oggetti nascosti'), p: [[0, '#ffd85a', .7, .7, .7, 0, 2.14, -.03, 'anello']] },
];
const fibbia = (c, L) => [0, c, .13 * L, .1, .04, 0, .9, .19 * L];
export const ABITI = [ // v = colori imposti, p(L) = pezzi in più, testa = porta già il suo copricapo
  { nome: 'I tuoi colori', d: 'Scegli tu ogni tinta' },
  { nome: 'Alpino', d: 'Penna nera e pantaloni alla zuava', u: T('scuola', 1, 'Completa l\'addestramento'), testa: 1, v: { giacca: '#5c6b4a', maglia: '#8c8a6a', gambe: '#4a4f3c' }, p: L => [[0, '#4d5a3e', .56, .05, .6, 0, 1.85, .02, C], [0, '#4d5a3e', .38, .24, .4, 0, 1.96, 0, S], [0, '#c9b27a', .4, .05, .42, 0, 1.89, 0, C], [0, '#111', .045, .34, .1, -.19, 2.08, -.02], [0, '#7a5230', .6 * L, .09, .4 * L, 0, .9, 0]] },
  { nome: 'Tifoso della Leonessa', d: 'Maglia azzurra, V bianca, sciarpa anche d\'estate', u: T('partite', 5, 'Gioca 5 partite'), v: { giacca: '#1f5fb8', maglia: '#1f5fb8', gambe: '#f2f2ee' }, p: L => [...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [0, '#ffffff', .1, .13, .03, s * (.05 + i * .065) * L, 1.08 + i * .1, .195 * L])), [0, '#ffffff', .42, .1, .4, 0, 1.48, 0, C], [0, '#1f5fb8', .1, .5, .06, .13, 1.24, .22]] },
  { nome: 'Oste', d: 'Grembiule bianco, toque e tanta pazienza', u: T('piatti', 12, 'Mangia 12 piatti'), testa: 1, v: { giacca: '#f3f1ea', maglia: '#a5281f', gambe: '#2a2a2e' }, p: L => [[0, '#fbfaf5', .5 * L, .8, .05, 0, .86, .2 * L], [0, '#fff', .34, .22, .34, 0, 1.95, 0, C], [0, '#fff', .46, .26, .46, 0, 2.12, 0, S], [0, '#a5281f', .42, .08, .4, 0, 1.48, 0, C]] },
  { nome: 'Insorto del 1849', d: 'Blusa, coccarda e fascia tricolore', u: T('uccisi', 400, 'Rimanda sotto 400 zombie'), testa: 1, v: { giacca: '#6b4a35', maglia: '#e9e2cf', gambe: '#3f4a38' }, p: L => [[0, '#1d8a45', .07, .66, .39 * L, -.09, 1.17, 0], [0, '#fff', .07, .66, .395 * L, -.02, 1.17, 0], [0, '#c1272d', .07, .66, .39 * L, .05, 1.17, 0], [0, '#3a2a1c', .62, .05, .62, 0, 1.86, 0, C], [0, '#3a2a1c', .36, .26, .36, 0, 1.98, 0, C], [0, '#c1272d', .12, .12, .04, .14, 1.96, .14], [0, '#1d8a45', .06, .06, .05, .14, 1.96, .15]] },
  { nome: 'Pilota della Freccia Rossa', d: 'Tuta bianca, casco di cuoio e occhialoni', u: T('serie', 45, 'Fai una serie da 45 di fila'), testa: 1, v: { giacca: '#f4f1e8', maglia: '#f4f1e8', gambe: '#f4f1e8' }, p: L => [[0, '#c1272d', .16, .5, .03, -.12 * L, 1.18, .195 * L], [0, '#6b4323', .4, .36, .42, 0, 1.84, -.03, S], [0, '#6b4323', .37, .3, .3, 0, 1.66, -.08, S], [0, '#2a2a2a', .36, .11, .05, 0, 1.86, .17], [0, '#9fd4e6', .13, .08, .05, -.08, 1.86, .19], [0, '#9fd4e6', .13, .08, .05, .08, 1.86, .19], fibbia('#c9ced4', L)] },
  { nome: 'Santa Lucia', d: 'Velo, corona di candele e nessuna paura del buio', u: T('v_lucia', 1, 'Vinci la notte di Santa Lucia'), testa: 1, v: { giacca: '#f6f3ea', maglia: '#f6f3ea', gambe: '#f6f3ea' }, p: L => [[0, '#f6f3ea', .74 * L, .78, .62, 0, .56, 0, 'gonna'], [0, '#c1272d', .56 * L, .09, .4 * L, 0, .95, 0, C], [0, '#fff', .42, .8, .1, 0, 1.44, -.24], [0, '#3f7a3a', .44, .5, .44, 0, 1.88, 0, 'anello'], ...[[-.17, .07], [-.07, .17], [.07, .17], [.17, .07]].flatMap(([x, z]) => [[0, '#fbf7e8', .05, .16, .05, x, 1.98, z], [0, '#ffb02e', .05, .09, .05, x, 2.1, z, S]])] },
  { nome: 'Capitano del Sacco', d: 'Corazza e morione del 1512', u: T('v_sacco', 1, 'Vinci il Sacco'), testa: 1, v: { giacca: '#a5281f', maglia: '#a5281f', gambe: '#3a2f4a' }, p: L => [[0, '#aeb6bd', .64 * L, .58, .44 * L, 0, 1.18, .01], [3, '#aeb6bd', .26, .2, .28, -.38 * L, 1.44, 0, S], [4, '#aeb6bd', .26, .2, .28, .38 * L, 1.44, 0, S], [0, '#c4ccd2', .42, .32, .44, 0, 1.88, 0, S], [0, '#c4ccd2', .5, .05, .62, 0, 1.83, 0, C], [0, '#e8c14a', .05, .2, .44, 0, 2.02, 0], [0, '#d9362b', .08, .26, .2, 0, 2.12, -.2]] },
  { nome: 'Cavaliere del 1238', d: 'Cotta bianca e azzurra, elmo a secchio', elmo: 1, u: T('v_federico', 1, 'Vinci l\'assedio di Federico II'), testa: 1, v: { giacca: '#8d969e', maglia: '#8d969e', gambe: '#7a838b' }, p: L => [[0, '#ffffff', .31 * L, .9, .42 * L, -.155 * L, 1.02, 0], [0, '#2467b0', .31 * L, .9, .42 * L, .155 * L, 1.02, 0], [0, '#7a5230', .64 * L, .07, .44 * L, 0, .92, 0], [0, '#b9c0c6', .4, .46, .42, 0, 1.74, 0, C], [0, '#15130f', .3, .04, .05, 0, 1.74, .2], [0, '#e8c14a', .05, .4, .05, 0, 1.74, .205]] },
  { nome: 'Zombie pentito', d: 'Divisa austriaca, colorito così così', u: T('uccisi', 2500, 'Rimanda sotto 2500 zombie'), testa: 1, v: { giacca: '#e6e2d2', maglia: '#c9c4b0', gambe: '#5b7ca3', pelle: '#8fa88a' }, p: L => [[0, '#e8e4d4', .1, .8, .4 * L, .1, 1.15, 0], [0, '#1d1d22', .36, .34, .36, 0, 1.98, 0, C], [0, '#e8c14a', .1, .1, .04, 0, 1.98, .18], [0, '#111', .34, .03, .16, 0, 1.82, .16], [0, '#e8c14a', .07, .16, .07, 0, 2.2, .1, S]] },
  { nome: 'Leonessa d\'Italia', d: 'Criniera d\'oro. Si vede da Bergamo', u: T('v_leo', 1, 'Vinci uno scenario a Leonessa d\'Italia'), testa: 1, v: { giacca: '#c9922a', maglia: '#f0d27a', gambe: '#8a5a20' }, p: L => [[0, '#9a5a1a', .62, .62, .4, 0, 1.74, -.12, S], [0, '#c9822a', .5, .5, .4, 0, 1.78, -.06, S], [0, '#e0a040', .12, .14, .08, -.17, 2.02, 0, S], [0, '#e0a040', .12, .14, .08, .17, 2.02, 0, S], [0, '#2467b0', .5 * L, 1.0, .06, 0, 1.0, -.24], [0, '#f0d27a', .2, .2, .05, 0, 1.2, .2 * L, S], fibbia('#ffd85a', L)] },
];
// Un oggetto alla volta, solo negli scenari storici giocati da soli. f = cosa cambia nelle doti
export const OGGETTI = [
  { nome: 'Nessuno', d: 'A mani vuote, come nel \'49' },
  { nome: 'Fiaschetta di grappa', d: '+2 secondi di fiato', u: T('partite', 3, 'Gioca 3 partite'), f: p => { p.fiato += 2; } },
  { nome: 'Grembiule della nonna', d: 'I piatti curano il 25% in più', u: T('piatti', 15, 'Mangia 15 piatti'), f: p => { p.cibo *= 1.25; } },
  { nome: 'Cassetta del magüt', d: 'Barricate e difese costano il 10% in meno', u: T('opere', 60, 'Costruisci 60 tra barricate e difese'), f: p => { p.costi *= .9; } },
  { nome: 'Scarpe da Mille Miglia', d: 'Corri il 5% più veloce', u: T('salvi', 250, 'Metti in salvo 250 bresciani'), f: p => { p.v *= 1.05; } },
  { nome: 'Gilet di Gardone', d: '+15 di vita', u: T('uccisi', 800, 'Rimanda sotto 800 zombie'), f: p => { p.hp += 15; } },
  { nome: 'Mirino della Valtrompia', d: '+6% di danno', u: T('serie', 60, 'Fai una serie da 60 di fila'), f: p => { p.danno *= 1.06; } },
  { nome: 'Lettera di Tito Speri', d: '+15% di memoria', u: T('v_giornate', 1, 'Vinci le 10 Giornate'), f: p => { p.memoria = (p.memoria || 1) * 1.15; } },
  { nome: 'Batacchio del Pégol', d: 'I power-up durano il 30% in più', u: T('poteri', 20, 'Raccogli 20 power-up'), f: p => { p.poteri = 1.3; } },
  { nome: 'Bastoncino di stelline', d: 'Al posto della sciabola: chi colpisci prende fuoco e perde vita ogni mezzo secondo, per tre secondi', u: T('capodanno', 1, 'Resta collegato a mezzanotte di Capodanno e firma un risultato in classifica tra le 22 e le 3'), f: p => { p.stelline = 1; } },
];

// L'aspetto viaggia come dieci numeri: chi lo riceve accetta solo indici che esistono
export const CAMPI = ['pelle', 'chioma', 'taglio', 'corpo', 'viso', 'giacca', 'maglia', 'gambe', 'testa', 'abito'], LISTE = [PELLI, CHIOME, TAGLI, CORPI, VISI, STOFFE, STOFFE, STOFFE, TESTE, ABITI];
export const BASE = [1, 2, 0, 1, 0, 10, 1, 15, 0, 0];
export const buono = a => Array.isArray(a) && a.length === CAMPI.length && a.every((n, i) => Number.isInteger(n) && n >= 0 && n < LISTE[i].length) ? a.slice() : null;
export function vesti(a) {
  const [pe, ch, ta, co, vi, gi, ma, ga, te, ab] = a, A = ABITI[ab], L = [.9, 1, 1.28][co], c = CHIOME[ch], v = { giacca: STOFFE[gi], maglia: STOFFE[ma], gambe: STOFFE[ga], pelle: PELLI[pe], capelli: c, ...A.v, largo: L, grosso: co === 2 ? 1 : 0, rasato: ta === 5 || !!A.elmo, pezzi: [...(A.p ? A.p(L) : []), ...(A.testa ? [] : TESTE[te].p || [])] };
  if (A.elmo) return v; // il volto è tutto coperto
  if (ta === 1) v.lunghi = 1; if (ta === 2) v.ricci = 1; if (ta === 3) v.pezzi.push([0, c, .14, .16, .14, 0, 1.78, -.24, S], [0, c, .1, .4, .1, 0, 1.56, -.27]); if (ta === 4 && !A.testa && (te === 0 || te === 3 || te === 8)) for (let i = 0; i < 5; i++) v.pezzi.push([0, c, .06, .2 - Math.abs(i - 1.5) * .025, .1, 0, 1.95 - i * i * .012, .1 - i * .075]);
  if (vi === 1) v.pezzi.push([0, c, .19, .05, .05, 0, 1.612, .17]); if (vi === 2) v.pezzi.push([0, c, .27, .17, .16, 0, 1.55, .09, S], [0, c, .19, .045, .05, 0, 1.612, .17]); if (vi === 3) v.pezzi.push(...[-.075, .075].flatMap(x => [[0, '#1a1a1a', .12, .1, .03, x, 1.695, .175], [0, '#cfe6ee', .085, .065, .035, x, 1.695, .178]]), [0, '#1a1a1a', .06, .02, .03, 0, 1.7, .18]);
  return v;
}
export const doti = (p, o) => { const f = OGGETTI[o]?.f; if (!f) return p; const q = { ...p }; f(q); return q; };

// ---------- progressi ----------
export const aperto = (x, pr) => !x.u || (pr[x.u.k] || 0) >= x.u.n;
export const quanti = (x, pr) => Math.min(x.u.n, Math.floor(pr[x.u.k] || 0));
const TUTTO = () => [['Copricapo', TESTE], ['Abito', ABITI], ['Oggetto', OGGETTI]].flatMap(([g, l]) => l.filter(x => x.u).map(x => ({ g, x })));
export const sbloccati = pr => TUTTO().filter(q => aperto(q.x, pr)).length, sbloccabili = () => TUTTO().length;
// Somma una partita ai progressi e dice cosa si è appena sbloccato
export function somma(pr, { scenario, livello, vinta, stat = {}, uccisi = 0, reliquie = 0 }) {
  const n = { ...pr }, piu = (k, q) => { if (q > 0) n[k] = (n[k] || 0) + Math.round(q); }; if (scenario === 'scuola') { if (vinta) n.scuola = 1; }
  else {
    piu('partite', 1); piu('uccisi', uccisi); if (scenario !== 'duello') { for (const k of ['salvi', 'piatti', 'boss', 'poteri', 'doni', 'macchine']) piu(k, stat[k]); piu('opere', (stat.difese || 0) + (stat.barricate || 0)); piu('reliquie', reliquie); n.serie = Math.max(n.serie || 0, stat.serie || 0); }
    if (vinta) { piu('v_' + scenario, 1); if (scenario !== 'duello') piu('vinte', 1); if (livello === 'leonessa' && ['giornate', 'lucia', 'sacco', 'federico'].includes(scenario)) piu('v_leo', 1); }
  }
  return { pr: n, nuovi: TUTTO().filter(q => !aperto(q.x, pr) && aperto(q.x, n)) };
}
