// TELE RUTTO: il telegiornale tra una giornata e l'altra. Parodia, con testi, persone e marchio inventati.
// Qui ci sono solo testi e scelte, niente grafica: gira uguale nel gioco e nelle prove (strumenti e _tmp).
import { ABITI } from './guardaroba.js?my26onfh';
import { eNatale } from './natale.js?my26onfh';

export const TEMPI = [1.1, 3.1, 3.3]; // secondi di sigla, studio e intervista; poi arriva la scelta con l'annuncio di domani
export const TEMPO_TG = TEMPI.reduce((a, b) => a + b, 0);
export const pezzo = passati => { let i = 0; for (const t of TEMPI) { if (passati < t) return i; passati -= t; i++; } return i; };
export const inizio = i => TEMPI.slice(0, i).reduce((a, b) => a + b, 0);

const abito = n => { const A = ABITI.find(a => a.nome === n); return { ...A.v, largo: 1, pezzi: A.p(1) }; };
const cravatta = c => [[0, '#f4f4f0', .2, .34, .03, 0, 1.28, .185], [0, c, .07, .36, .035, 0, 1.24, .2]], lenti = [-.075, .075].flatMap(x => [[0, '#1a1a1a', .12, .1, .03, x, 1.695, .175], [0, '#cfe6ee', .085, .065, .035, x, 1.695, .178]]);
export const FACCE = {
  tg: { nome: 'Ruggero Ruttini', chi: 'in studio, purtroppo', veste: { giacca: '#0b4f96', maglia: '#f4f4f0', gambe: '#1c2a44', pelle: '#dba884', capelli: '#3a2a1c', pezzi: cravatta('#c8202a') } },
  ines: { nome: 'Ines, 81 anni', chi: 'affacciata dal 1962', veste: { giacca: '#6a3fa0', maglia: '#f2f2ee', gambe: '#3b3c42', pelle: '#e8bd9c', capelli: '#d9d6cc', ricci: 1, pezzi: lenti } },
  gino: { nome: 'Gino, pensionato', chi: 'esperto di cantieri', veste: { giacca: '#75603f', maglia: '#ece4d0', gambe: '#3b3c42', pelle: '#dcab8a', capelli: '#efece4', coppola: '#5a5348' } },
  oste: { nome: 'Beppe, oste', chi: 'aperto anche oggi', veste: abito('Oste') },
  studente: { nome: 'Kevin, fuoricorso', chi: 'studia in piazza', veste: { giacca: '#1f7a45', maglia: '#f4c430', gambe: '#24406b', pelle: '#c98f64', capelli: '#17120e', ricci: 1 } },
  berghem: { nome: 'Un bergamasco', chi: 'di passaggio, dice', veste: { giacca: '#15161a', maglia: '#2467b0', gambe: '#22262e', pelle: '#e0b08e', capelli: '#5a3418' } },
  capo: { nome: 'Il titolare', chi: 'non ha mai chiuso', veste: { giacca: '#8f8a80', maglia: '#f2f2ee', gambe: '#22262e', pelle: '#d9a67e', capelli: '#8f8b84', pezzi: cravatta('#1f7a45') } },
  alpino: { nome: 'Un alpino', chi: 'era qui per l\'adunata', veste: abito('Alpino') },
  marisa: { nome: 'Marisa, sciura', chi: 'era uscita per il pane', veste: { giacca: '#a5281f', maglia: '#f4c430', gambe: '#2b3040', pelle: '#e8bd9c', capelli: '#b5651d', lunghi: 1 } },
  zombie: { nome: 'Uno zombie', chi: 'in pausa sindacale', veste: abito('Zombie pentito') },
};

// Interviste: [chi, come va (b = bene, c = così così, m = male, * = sempre), testo, scenario se vale solo lì]
export const VOCI = [
  ['ines', 'b', 'Dalla finestra si vede tutto. Oggi, devo dire, uno spettacolo. Ho fatto anche il caffè.'],
  ['ines', 'b', 'Bravo quel ragazzo. Mangia poco, però. Si vede.'],
  ['ines', 'c', 'Né bene né male. Come la minestra di mia nuora.'],
  ['ines', 'c', 'Ho visto di meglio e ho visto di peggio. Il peggio era il mio Mario.'],
  ['ines', 'm', 'Gli ho urlato dalla finestra dove andare. Non mi ascolta. Come mio figlio.'],
  ['ines', 'm', 'Ho tirato un vaso di gerani. Ho fatto più io che lui.'],
  ['gino', 'b', 'Barricate fatte bene. Non lo dico mai. Infatti non l\'ho detto.'],
  ['gino', 'b', 'Lavoro pulito. Un po\' storto a sinistra, ma pulito.'],
  ['gino', 'c', 'Io quella barricata la facevo due metri più in là.'],
  ['gino', 'c', 'Si può fare. Ma ai miei tempi si finiva prima di pranzo.'],
  ['gino', 'm', 'Le barricate? Ho visto tende da campeggio più serie.'],
  ['gino', 'm', 'L\'ho guardato tutto il giorno con le mani dietro la schiena. Un disastro.'],
  ['oste', 'b', 'Giornata ottima! Il pirlo lo offro io. Il secondo, no.'],
  ['oste', 'b', 'Se va avanti così rimetto fuori i tavolini. Quelli che mi hanno lasciato.'],
  ['oste', 'c', 'Coperti pochi, zombie tanti. Nessuno lascia la mancia.'],
  ['oste', 'c', 'Lui passa, mangia lo spiedo e riparte. Il conto quando?'],
  ['oste', 'm', 'Uno zombie mi ha chiesto lo spritz. Sono stati i momenti più brutti della mia vita.'],
  ['oste', 'm', 'Ho dato una stella alla difesa. Solo perché zero non si può.'],
  ['studente', 'b', 'Raga, fortissimo. Ho rimandato un esame per guardarlo. Vabbè, lo rimandavo lo stesso.'],
  ['studente', 'c', 'Diciotto. Lo accetto? Lo accetto.'],
  ['studente', 'c', 'Io una mano la davo, ma c\'era l\'aperitivo.'],
  ['studente', 'm', 'Bocciato. E ve lo dico da esperto.'],
  ['studente', 'm', 'Sto cercando casa a Verona. Per la tranquillità.'],
  ['berghem', 'b', 'Non male, per essere bresciani. Questa però tagliatela.'],
  ['berghem', 'c', 'Io non dico niente. Rido solo un pochino.'],
  ['berghem', 'm', 'Da noi sarebbero già sulle Mura a fare la polenta. Dico solo questo.'],
  ['berghem', 'm', 'Io tifo per voi. No, scusi, mi viene da ridere, rifacciamola.'],
  ['capo', 'b', 'Oggi si è lavorato bene. Domani di più. Dopodomani è domenica: mezza giornata.'],
  ['capo', 'c', 'Zombie o non zombie, la consegna è venerdì.'],
  ['capo', 'c', 'Gli zombie almeno arrivano in orario. Ne ho assunti due.'],
  ['capo', 'm', 'Ho perso tre operai e un muletto. Il muletto mi dispiace.'],
  ['capo', 'm', 'Così non si va avanti. Però il capannone resta aperto.'],
  ['alpino', 'b', 'Bravo bocia. Un bicchiere per lui e tre per noi.'],
  ['alpino', 'c', 'Si cammina in salita, ma si cammina. E si canta.'],
  ['alpino', 'm', 'È dura. Abbiamo finito la grappa: adesso sì che è un\'emergenza.'],
  ['marisa', 'b', 'Sono uscita per il pane e sono tornata. Di questi tempi è un successo.'],
  ['marisa', 'c', 'Due ore per fare corso Zanardelli. Come quando ci sono i saldi.'],
  ['marisa', 'c', 'Il parcheggio? Non c\'era prima e non c\'è adesso.'],
  ['marisa', 'm', 'Mi hanno inseguita fino al Carmine. Con le borse. Si vergognino.'],
  ['marisa', 'm', 'Scriverò al giornale. Se domani c\'è ancora il giornale.'],
  ['zombie', 'b', 'Qui trattano malissimo. Una stella. Non torno. Cioè, torno domani.'],
  ['zombie', 'b', 'Mi avevano detto: Brescia, due giorni e la chiudiamo. Sì, ciao.'],
  ['zombie', 'c', 'Uuuurgh. Scusi, era il casoncello.'],
  ['zombie', 'c', 'Il lavoro è pesante, ma si sta all\'aria aperta.'],
  ['zombie', 'm', 'Ci troviamo benissimo. Cerchiamo un bilocale in centro.'],
  ['zombie', 'm', 'Gente squisita, i bresciani. In particolare quello di ieri.'],
  ['ines', '*', 'L\'asinello mi ha mangiato il fieno, il basilico e la tovaglia. Bravo lo stesso.', 'lucia'],
  ['marisa', '*', 'I bambini dormono? Fanno finta. Anch\'io facevo finta, nel \'61.', 'lucia'],
  ['studente', '*', 'Io a Santa Lucia ho chiesto gli appunti di Analisi. Vediamo.', 'lucia'],
  ['gino', '*', 'L\'elefante? In doppia fila. E nessuno che gli faccia la multa.', 'federico', 3],
  ['oste', '*', 'Trentotto gradi. Il ghiaccio è finito. L\'imperatore è l\'ultimo dei problemi.', 'federico'],
  ['capo', '*', 'Quel mangano è fatto bene. Ho chiesto un preventivo.', 'federico'],
  ['marisa', '*', 'La metro era piena di gente che scappa. Almeno era in orario.', 'sacco'],
  ['ines', '*', 'Io non parto. Ho il ragù su.', 'sacco'],
];
export const STRISCIA = [
  'Meteo: nebbia, poi zombie', 'Viabilità: evitare il centro. Anche la periferia. Anche Bergamo', 'Borsa: spiedo in rialzo, spritz sospeso per eccesso di ribasso',
  'Sport: rinviata la partita, gli ospiti avevano fame', 'Trovato parcheggio in centro: è un falso allarme', 'Il Comune: «Gli zombie sono residenti, possono entrare in ZTL»',
  'Sciopero degli zombie: garantite le fasce protette', 'Oroscopo: Leone favorito, gli altri corrano', 'Cultura: il Bigio non rilascia dichiarazioni', 'Casoncelli: trovato l\'accordo sul burro',
  'Smarrito braccio in via Musei, il proprietario è pregato di non passare', 'Traffico: coda di quattro chilometri, camminano piano', 'Economia: i capannoni non chiudono, gli zombie timbrano',
  'Lutto nel mondo del pirlo: qualcuno ci ha messo la cannuccia', 'Cantieri: fine lavori prevista. Non si sa cosa', 'La redazione si scusa per il rumore iniziale. Erano i peperoni',
];
// Solo il giorno di Natale
const VOCI_NATALE = [
  ['ines', 'Ho cucinato per dodici. Siamo in tre e uno è uno zombie. Mangia, almeno.'], ['ines', 'Mi hanno regalato una mascherina per dormire. Con questo rumore. Grazie, eh.'],
  ['gino', 'Le luminarie sono storte. Lo dico tutti gli anni. Quest\'anno però le hanno messe.'], ['oste', 'A Natale siamo chiusi. Vallo a spiegare a quelli là fuori.'], ['studente', 'Sotto l\'albero ho trovato il libretto universitario. Vuoto. Bel gesto.'],
  ['berghem', 'Buon Natale a tutti. Anche ai bresciani, via. Fino a mezzanotte.'], ['capo', 'A Natale si sta in famiglia. Dalle tredici alle quattordici.'], ['alpino', 'Bianco Natale? Anche rosso va bene. Basta che ce ne sia.'],
  ['marisa', 'Ho riciclato il regalo di mia cognata. A uno zombie. Era una sciarpa sua.'], ['zombie', 'Il cappello ce l\'hanno dato in dotazione. Pizzica.'], ['zombie', 'Io volevo le ferie. Mi hanno detto: dopo l\'Epifania.'],
];
const STRISCIA_NATALE = ['Meteo: neve, poi zombie, poi zombie nella neve', 'Pandoro o panettone? Nuovi scontri in centro, gli zombie si dissociano', 'Avvistato uomo vestito di rosso sui tetti: ha la ZTL', 'Tombola sospesa: qualcuno ha urlato «Ambo» troppo presto', 'Avanzi del pranzo: scorte garantite fino a Pasqua', 'Regali: lo spiedo elettrico batte il profumo 3 a 0', 'Luminarie accese in tutto il centro: il contatore chiede tregua', 'Zia chiede «E la fidanzata?»: si cercano superstiti'];
const TITOLI = { b: ['Oggi si festeggia', 'Brescia tiene, eccome', 'Giornata da cornice'], c: ['Si tiene, più o meno', 'Poteva andare peggio', 'Pari e patta'], m: ['Che batosta', 'Giornata da dimenticare', 'Qui si mette male'] };
export const UMORE = { b: 'Va bene', c: 'Così così', m: 'Va male' };

const FATTI = ['uccisi', 'salvi', 'persi', 'morti', 'boss', 'barricate', 'difese', 'doni', 'macchine', 'piatti', 'bande'];
const loggia = s => { const L = s.rioni.find(r => r.id === 'loggia'); return L ? L.hp / L.max : 1; };

export class TeleRutto {
  constructor(caso = Math.random) { this.caso = caso; this.usate = new Set(); this.facce = []; this.apri(null); }
  // All'alba si segna da dove si parte: a sera conta solo la differenza
  apri(s) { this.da = {}; for (const k of FATTI) this.da[k] = s?.stat[k] || 0; this.presi = []; this.persi = []; this.capo = null; this.ed = null; }
  nota(e, s) { if (e.t === 'bandiera') this.presi.push(e.nome); else if (e.t === 'perso') this.persi.push(e.nome); else if (e.t === 'morte' && s.sc.nemici[e.tipo]?.boss) this.capo = s.sc.nemici[e.tipo].nome; }
  pesca(l, chiave = x => x) { let q = l.filter(x => !this.usate.has(chiave(x))); if (!q.length) q = l; const x = q[Math.floor(this.caso() * q.length)]; this.usate.add(chiave(x)); return x; }
  conti(s) { const o = { loggia: loggia(s), presi: this.presi, persi_: this.persi, capo: this.capo }; for (const k of FATTI) o[k] = Math.max(0, Math.round((s.stat[k] || 0) - this.da[k])); return o; }
  umore(o, s) {
    let v = o.loggia < .35 ? -2 : o.loggia < .65 ? -1 : o.loggia > .9 ? 1 : 0; v += o.persi >= 12 ? -2 : o.persi >= 5 ? -1 : o.persi === 0 ? 1 : 0; if (o.salvi >= 15) v++; if (o.morti) v -= o.morti > 1 ? 2 : 1; if (o.capo) v++;
    if (s.sc.modo !== 'ritirata') v += Math.sign(o.presi.length - o.persi_.length); if (s.sc.modo === 'asino') v += o.doni >= 2 ? 1 : o.doni ? 0 : -1; return v >= 2 ? 'b' : v <= -1 ? 'm' : 'c';
  }
  // Il fatto del giorno: il più grosso tra quelli successi davvero
  servizio(o, s, u) {
    const N = s.sc.nemico, l = [], f = (peso, ...t) => t.forEach(x => l.push([peso, x]));
    if (o.capo) f(9, `${o.capo} è stato battuto. Lo abbiamo chiamato per un commento: non risponde.`, `Battuto ${o.capo}. In città si stappa, con moderazione. Cioè no.`);
    if (o.loggia < .35) f(8, 'La Loggia sta in piedi per scommessa. Non appoggiatevi.', 'La Loggia è messa male. I tecnici dicono: «Pota».');
    if (o.morti > 1) f(7, `Il nostro eroe è finito a terra ${o.morti} volte. Lo stiamo lucidando.`, `A terra ${o.morti} volte in poche ore. Ormai il marciapiede lo saluta.`);
    if (s.sc.modo === 'asino') { if (o.doni) f(6, `${o.doni === 1 ? 'Consegnato un dono' : `Consegnati ${o.doni} doni`} in poche ore. I corrieri veri sono preoccupati.`); else f(6, 'Zero doni consegnati. L\'asinello dà la colpa al traffico.'); }
    if (o.macchine) f(6, `${o.macchine === 1 ? 'Smontato un mangano' : `Smontati ${o.macchine} mangani`}. Avanzano sempre due viti.`);
    if (o.persi_.length && s.sc.modo !== 'ritirata') f(6, `Perso il rione ${o.persi_.at(-1)}. Chi era di turno è pregato di fischiettare.`);
    if (o.persi >= 8) f(6, `${o.persi} bresciani non ce l'hanno fatta. Domani bisogna farli partire prima.`, `Persi ${o.persi} bresciani. Qui non abbiamo battute: accompagnateli fuori.`);
    if (o.presi.length > 1) f(5, `Liberati ${o.presi.length} rioni in poche ore. Per un marciapiede ci mettiamo tre anni.`);
    if (o.presi.length === 1) f(4, `Liberato il rione ${o.presi[0]}. Riaperto anche il bar, prima di tutto il resto.`);
    if (o.salvi >= 10) f(u === 'm' ? 2 : 5, `${o.salvi} bresciani in salvo. Tutti chiedono se si può tornare a chiudere il gas.`, `In salvo ${o.salvi} persone. Una è tornata indietro a prendere lo spiedo.`);
    if (o.uccisi >= 60) f(4, `${o.uccisi} ${N} rimandati sotto. Il cimitero chiede di prendere il numerino.`, `${o.uccisi} ${N} sistemati. Differenziata: umido.`, `${o.uccisi} ${N} fuori servizio. Nessuno ha compilato il modulo.`, `Contati ${o.uccisi} ${N} a terra. Poi ci siamo stufati di contare.`, `${o.uccisi} ${N} in meno. In centro si respira meglio, per modo di dire.`, `${o.uccisi} ${N} stesi in poche ore. Meglio della movida.`, `Respinti ${o.uccisi} ${N}. Uno aveva la prenotazione, ci scusiamo.`);
    if (o.barricate >= 6) f(3, `${o.barricate} barricate in poche ore. I tavolini dei bar sono ufficialmente estinti.`);
    if (o.piatti >= 4) f(3, `L'eroe si è fermato a mangiare ${o.piatti} volte. Noi lo capiamo.`);
    f(1, ...{ b: ['Oggi la difesa ha funzionato. In redazione siamo rimasti senza titolo.', 'Tutto sotto controllo. Non succedeva dai lavori della metro.', 'Così bene che il direttore ha sorriso. Poi è passato.', 'La città tiene. Il sindacato degli zombie protesta.'], c: [`${/^[aeiou]/.test(N) ? 'Gli' : 'I'} ${N} spingono, Brescia risponde. In dialetto.`, 'Non bene, non male. A Brescia si dice: «Pota, dai».', 'Si resiste. Con calma, ma si resiste.', 'Un po\' di qua, un po\' di là. Come in tangenziale.', 'Situazione stabile. Come il ponteggio del vicino.'], m: ['Giornata storta. Passiamo subito alla pubblicità. Non ne abbiamo.', 'Abbiamo visto di meglio. Anche ieri, per dire.', 'Il servizio era pronto, ma il direttore si è messo a piangere.', 'Consiglio della redazione: domani, magari, un po\' più svegli.'] }[u]);
    const top = Math.max(...l.map(x => x[0])), v = l.filter(x => x[0] >= top - 1 && !this.usate.has(x[1].replace(/\d+/g, '#'))); return this.pesca((v.length ? v : l).map(x => x[1]), x => x.replace(/\d+/g, '#'));
  }
  // l'edizione di Natale: due interviste su tre sono a tema, la striscia quasi tutta
  natale(s, u, o) { const fest = this.caso() < .67, v = this.pesca(VOCI_NATALE.filter(x => !this.facce.slice(-4, -1).includes(x[0])), x => x[1]), w = this.pesca(VOCI.filter(x => !x[3] && x[1] === u), x => x[2]), mescola = l => [...l].sort(() => this.caso() - .5); if (fest) this.facce[this.facce.length - 1] = v[0]; else this.facce[this.facce.length - 1] = w[0]; return { n: s.giorno, u, o, titolo: this.pesca(TITOLI[u]).replace('Giornata', s.sc.modo === 'asino' ? 'Nottata' : 'Giornata'), servizio: this.servizio(o, s, u), chi: fest ? v[0] : w[0], voce: fest ? v[1] : w[2], striscia: mescola([...mescola(STRISCIA_NATALE).slice(0, 4), this.pesca(STRISCIA)]) }; }
  edizione(s) {
    if (this.ed) return this.ed; const o = this.conti(s), u = this.umore(o, s), sc = s.idS, solo = VOCI.filter(v => v[3] && v[3] === sc && s.giorno >= (v[4] || 0) && !this.usate.has(v[2])), giuste = VOCI.filter(v => !v[3] && v[1] === u), freschi = giuste.filter(v => !this.facce.slice(-4).includes(v[0]));
    const v = solo.length && this.caso() < .4 ? this.pesca(solo, x => x[2]) : this.pesca(freschi.some(x => !this.usate.has(x[2])) ? freschi : giuste, x => x[2]); this.facce.push(v[0]); if (eNatale()) return this.ed = this.natale(s, u, o);
    const st = [...STRISCIA].sort(() => this.caso() - .5).slice(0, 5); return this.ed = { n: s.giorno, u, o, titolo: this.pesca(TITOLI[u]).replace('Giornata', s.sc.modo === 'asino' ? 'Nottata' : 'Giornata'), servizio: this.servizio(o, s, u), chi: v[0], voce: v[2], striscia: st };
  }
}
