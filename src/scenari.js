// Gli scenari: stesso motore, stessa città, secoli diversi. Ognuno è un blocco di dati con al massimo un "modo" speciale:
//   asino     scorta l'asinello di Santa Lucia di casa in casa
//   ritirata  parti con la città in mano e la perdi un pezzo alla volta: conta quanti ne porti fuori
//   assedio   le macchine d'assedio tirano finché non le smonti
// Fonti storiche e idee per i prossimi: documenti/scenari-e-sequel.md
import { ALBA_PRIMA, DURATA, FLASH, GIORNATE, NEMICI } from './regole.js?my26onfh';

// Cambia nome (e se serve i numeri) ai nemici di base, lasciando intatti i loro ruoli
const schiera = o => Object.fromEntries(Object.entries(NEMICI).map(([k, v]) => [k, { ...v, ...(typeof o[k] === 'string' ? { nome: o[k] } : o[k]) }]));
const MANGANO = { nome: 'Mangano', hp: 520, v: 0, danno: 0, barr: 0, r: 1.5, punti: 150, budget: 0 };
const base = { durata: DURATA, alba: ALBA_PRIMA, unita: 'Giornata', modo: null, civili: 96, persi: 1, clima: null, cielo: 'giorno' };

export const SCENARI = {
  giornate: { ...base, nome: '10 GiornateZ', anno: '1849', veste: 'austriaci', nemico: 'austriaci', durataTxt: '10 giornate, 19 minuti',
    breve: 'La storia originale: tieni la Loggia e svuota la piazza.',
    intro: 'Brescia, oggi. I soldati austriaci del 1849 sono usciti dalle fosse e rivogliono la città. In piazza della Loggia si sono rifugiati in tanti: libera i rioni, apri le vie di fuga e portali in salvo.',
    nemici: schiera({}), giornate: GIORNATE, flash: FLASH, eroe: { id: 'speri', nome: 'Tito Speri' }, bandiera: ['#151515', '#e8b923'],
    vinta: 'Nel 1849 la città si arrese il 1° aprile. Stavolta la Loggia è rimasta in piedi per tutte le dieci giornate.' },

  lucia: { ...base, nome: 'La notte di Santa Lucia', anno: '1438', veste: 'viscontei', nemico: 'viscontei', durataTxt: '5 ore di notte, 7 minuti', festa: 1,
    breve: 'Nevica. Scorta l\'asinello: 13 case, 13 doni, prima dell\'alba.',
    intro: 'Notte tra il 12 e il 13 dicembre. Santa Lucia è in giro con l\'asinello e i doni, ma dalla neve escono i soldati milanesi di Niccolò Piccinino, che assediarono Brescia nel 1438. Lei non si può guardare. L\'asinello sì, e va difeso.',
    modo: 'asino', durata: 80, alba: 999, unita: 'Ora', civili: 30, persi: .5, clima: 'neve', cielo: 'notte', obiettivo: { recluta: 6, insorto: 8, leonessa: 10 },
    nemici: schiera({ fante: 'Fante visconteo', grenzer: 'Saccomanno', cacciatore: 'Balestriere', guastatore: 'Bombardiere', granatiere: 'Uomo d\'arme', ufficiale: 'Capitano di ventura', nugent: { nome: 'Il Biscione', hp: 2300, v: 3.4 }, haynau: { nome: 'Niccolò Piccinino', hp: 3400, v: 5, r: .7 } }),
    eroe: { id: 'brigida', nome: 'Brigida Avogadro' }, bandiera: ['#f4f4ef', '#2a7fb8'],
    giornate: [
      { data: 'Ore 20', titolo: 'Il fieno sul davanzale', testo: 'Stai vicino all\'asinello: con te cammina più svelto.', tg: 'Nevica su tutta la provincia. Bambini a letto presto, e chi sbircia si becca la cenere negli occhi.', orda: 102, porte: ['pile', 'sangiovanni'], mix: { fante: 5, grenzer: 1 }, bombe: 0 },
      { data: 'Ore 22', titolo: 'Il campanellino', testo: 'Il fieno rimette in forze l\'asinello.', tg: 'Avvistati milanesi in centro. Non sono turisti: hanno la balestra.', orda: 138, porte: ['sangiovanni', 'pusterla', 'soccorso'], mix: { fante: 5, grenzer: 3, cacciatore: 1 }, bombe: 0, speri: 1 },
      { data: 'Mezzanotte', titolo: 'La breccia', testo: 'Le bombarde tirano dal colle.', tg: 'Bombarde in azione. Si consiglia di dormire dall\'altra parte del cuscino.', orda: 181, porte: ['soccorso', 'pusterla', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1 }, bombe: 9 },
      { data: 'Ore 3', titolo: 'Il Biscione', testo: 'È uscito dallo stemma. Tienilo lontano dall\'asinello.', tg: 'Il Biscione è sceso dallo stemma di Milano e gira per il Carmine. Vivo, purtroppo. Cioè, no.', orda: 218, porte: ['sannazaro', 'pile', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1, granatiere: 1 }, bombe: 9, boss: ['nugent', 'pile'] },
      { data: 'Ore 5', titolo: 'Sul Roverotto', testo: 'Ultimi doni prima dell\'alba. Arriva Piccinino.', tg: 'Piccinino di nome e di fatto, ma morde. Dicono che al Roverotto combattano anche i patroni. Mòla mia, che è quasi mattina.', orda: 261, porte: ['soccorso', 'pusterla', 'torrelunga', 'sangiovanni'], mix: { fante: 5, grenzer: 4, cacciatore: 2, guastatore: 1.5, granatiere: 1, ufficiale: .6 }, bombe: 8, boss: ['haynau', 'soccorso'] },
    ],
    flash: { ...FLASH, sos: () => 'Famiglia bloccata in casa. I bambini fanno finta di dormire.', nugent: () => 'Il Biscione è tornato nello stemma. Ci resti.', haynau: () => 'Piccinino si ritira. Come nel 1438, e con meno eleganza.',
      dono: n => n === 13 ? 'Tredici su tredici. L\'asinello chiede una settimana di ferie.' : `Dono consegnato, siamo a ${n}. In quella casa domattina si urla.`, asinoKo: () => 'L\'asinello si è spaventato ed è scappato in Loggia. Dategli un minuto.' },
    vinta: 'È mattina. Sui davanzali non c\'è più fieno e in casa si sentono le urla giuste. Nel 1438 la città resistette a Piccinino, e la leggenda dice che i patroni diedero una mano.',
    fallita: n => `È l'alba e i doni consegnati sono solo ${n}. Troppi bambini hanno trovato il fieno ancora lì.` },

  sacco: { ...base, nome: 'Il Sacco', anno: '1512', veste: 'francesi', nemico: 'francesi', durataTxt: '6 giornate, 10 minuti',
    breve: 'La città è tua, e la stai perdendo. Porta fuori più gente che puoi.',
    intro: 'Febbraio, fango e nebbia. I francesi di Gaston de Foix scendono dal Castello come nel 1512. Stavolta la città parte tutta tua, ma non puoi tenerla. Ogni giornata si apre una sola via di fuga: decidi cosa difendere e cosa lasciare.',
    modo: 'ritirata', durata: 95, alba: 60, civili: 30, persi: 1, clima: 'cenere', cielo: 'fuoco', obiettivo: { recluta: 55, insorto: 80, leonessa: 90 },
    nemici: schiera({ fante: 'Lanzichenecco', grenzer: 'Guascone', cacciatore: 'Archibugiere', guastatore: 'Zappatore con la polvere', granatiere: 'Uomo d\'arme appiedato', ufficiale: 'Capitano francese', nugent: { nome: 'Il Cavaliere senza macchia', hp: 2400, v: 3.5 }, haynau: { nome: 'Gaston de Foix, la Folgore', hp: 4200, v: 5.2 } }),
    eroe: { id: 'avogadro', nome: 'Luigi Avogadro' }, bandiera: ['#1f3f9a', '#e8c14a'],
    giornate: [
      { data: '17 febbraio', titolo: 'Le prime colonne', testo: 'Oggi parte solo la metro Vittoria. Raduna i civili dai rioni.', tg: 'I francesi sono in Castello. Dicono di avere prenotato. Nel 1512, precisano.', orda: 95, porte: ['soccorso'], mix: { fante: 5, grenzer: 1 }, bombe: 13, uscita: 'vittoria' },
      { data: '18 febbraio', titolo: 'L\'offerta di resa', testo: 'Oggi la via di fuga è a San Faustino.', tg: 'Gaston de Foix offre la resa. La redazione ha risposto in dialetto, non è traducibile.', orda: 155, porte: ['soccorso', 'pusterla'], mix: { fante: 5, grenzer: 3, cacciatore: 1 }, bombe: 11, uscita: 'sanfaustino' },
      { data: '19 febbraio', titolo: 'Giovedì grasso', testo: 'Il giorno del Sacco. Si parte dalla Pallata.', tg: 'Sfilata non autorizzata in centro. I costumi sono molto curati, gli archibugi pure.', orda: 215, porte: ['soccorso', 'soccorso', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1 }, bombe: 8, uscita: 'pallata', speri: 1 },
      { data: '20 febbraio', titolo: 'Il cavaliere', testo: 'Navetta per Iseo in corso Martiri. Un cavaliere in armatura cerca te.', tg: 'Il Cavaliere senza macchia è in città. Di macchie ne ha parecchie, ma non glielo diciamo.', orda: 250, porte: ['soccorso', 'sannazaro', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1, granatiere: 1 }, bombe: 8, uscita: 'martiri', boss: ['nugent', 'torrelunga'] },
      { data: '21 febbraio', titolo: 'Chi resta', testo: 'Pullman in piazza Brusato, dall\'altra parte della città.', tg: 'Ultimi pullman da piazza Brusato. Portare con sé: documenti, nonna, casoncelli.', orda: 290, porte: ['soccorso', 'pile', 'sangiovanni'], mix: { fante: 5, grenzer: 4, cacciatore: 2, guastatore: 2, granatiere: 1, ufficiale: .6 }, bombe: 7, uscita: 'brusato' },
      { data: '22 febbraio', titolo: 'La Folgore', testo: 'Ultima corsa dalla metro Vittoria. Gaston de Foix scende di persona.', tg: 'Gaston de Foix ha 22 anni e non ne compirà altri. Ultima metro in partenza, reggersi forte.', orda: 300, porte: ['soccorso', 'pusterla', 'torrelunga', 'sannazaro'], mix: { fante: 5, grenzer: 4, cacciatore: 2, guastatore: 2, granatiere: 2, ufficiale: 1 }, bombe: 6, nebbia: 1, uscita: 'vittoria', boss: ['haynau', 'soccorso'] },
    ],
    flash: { ...FLASH, nugent: () => 'Il Cavaliere è a terra. Adesso sì che ha una macchia.', haynau: () => 'La Folgore si è spenta. Prima di Ravenna, stavolta.', castello: () => 'Ripreso il Castello! Questo nel 1512 non era successo.', obiettivo: n => `${n} in salvo: abbastanza per rifare la città. Ogni altro bresciano è un regalo.` },
    vinta: 'Nel 1512 il Sacco fece migliaia di morti, e le fonti non concordano su quanti. Stavolta la gente è uscita in tempo. Le case si rifanno.',
    fallita: n => `I civili in salvo sono solo ${n}. Non bastano per ricominciare.` },

  federico: { ...base, nome: 'L\'elefante dell\'Imperatore', anno: '1238', veste: 'imperiali', nemico: 'imperiali', durataTxt: '7 giornate, 10 minuti',
    breve: 'Federico II assedia Brescia con i mangani. E con un elefante.',
    intro: 'Estate rovente. L\'imperatore Federico II assediò Brescia dal luglio all\'ottobre 1238 e se ne andò a mani vuote. Torna con le macchine d\'assedio, che tirano sulla città finché non le smonti. E con l\'elefante che teneva a Cremona.',
    modo: 'assedio', durata: 85, alba: 30, civili: 72, persi: 1, cielo: 'estate',
    nemici: { mangano: MANGANO, ...schiera({ fante: 'Fante ghibellino', grenzer: 'Saraceno di Lucera', cacciatore: 'Arciere', guastatore: 'Portatore di pece', granatiere: 'Cavaliere tedesco', ufficiale: 'Podestà di Cremona', nugent: { nome: 'L\'Elefante di Cremona', hp: 3600, v: 3.1, r: 1.5, danno: 38, barr: 260 }, haynau: { nome: 'Federico II, Stupor Mundi', hp: 4600, v: 3.7 } }) },
    eroe: { id: 'gambara', nome: 'Alberico da Gambara' }, bandiera: ['#e8c14a', '#151515'],
    giornate: [
      { data: 'Luglio', titolo: 'L\'accampamento', testo: 'Un mangano tira sulla città. Trovalo e smontalo.', tg: 'L\'imperatore ha montato le tende. Il Comune chiede se ha pagato l\'occupazione di suolo pubblico.', orda: 100, porte: ['torrelunga', 'sangiovanni'], mix: { fante: 1 }, bombe: 0, macchine: 1 },
      { data: 'Inizio agosto', titolo: 'I saraceni', testo: 'Due mangani. I saraceni corrono: non farti circondare.', tg: 'Trentotto gradi e zero ombra. Gli assedianti hanno l\'armatura, noi il pirlo.', orda: 140, porte: ['sannazaro', 'torrelunga'], mix: { fante: 4, grenzer: 3 }, bombe: 0, macchine: 2 },
      { data: 'Ferragosto', titolo: 'L\'ingegnere', testo: 'Alberico da Gambara ti dà una mano.', tg: 'Un ingegnere bresciano sul campo. Ha già criticato i mangani degli altri.', orda: 175, porte: ['pile', 'sangiovanni', 'alessandro'], mix: { fante: 5, grenzer: 3, cacciatore: 1.5, guastatore: .6 }, bombe: 0, macchine: 2, speri: 1 },
      { data: 'Settembre', titolo: 'L\'elefante', testo: 'Sfonda le barricate come fossero grissini. Attiralo altrove.', tg: 'Elefante in corso Zanardelli. Ripetiamo: elefante. Non dategli da mangiare, soprattutto non i casoncelli.', orda: 170, porte: ['alessandro', 'torrelunga', 'sannazaro'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1 }, bombe: 0, macchine: 2, boss: ['nugent', 'alessandro'] },
      { data: 'Fine settembre', titolo: 'Il fossato', testo: 'Cavalieri tedeschi in arrivo, e tre mangani.', tg: 'Cavalieri tedeschi in città. Cercano il lago, hanno sbagliato uscita.', orda: 205, porte: ['pusterla', 'pile', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1, granatiere: 1.2 }, bombe: 0, macchine: 3 },
      { data: 'Inizio ottobre', titolo: 'La sortita', testo: 'Rifornimenti fuori porta: i rioni rendono il doppio.', tg: 'L\'imperatore è nervoso. Gli hanno spiegato il significato di «mòla mia».', orda: 215, porte: ['torrelunga', 'sangiovanni', 'alessandro'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 2, granatiere: 1.2, ufficiale: .5 }, bombe: 0, macchine: 2, rendita: 2 },
      { data: '9 ottobre', titolo: 'Stupor Mundi', testo: 'Nel 1238 se ne andò. Fagli cambiare idea anche oggi.', tg: 'Federico II in persona, col falco. Lo chiamano meraviglia del mondo. Qui ha trovato Brescia.', orda: 275, porte: ['torrelunga', 'sannazaro', 'alessandro', 'pile', 'pusterla'], mix: { fante: 5, grenzer: 4, cacciatore: 2, guastatore: 2, granatiere: 2, ufficiale: 1 }, bombe: 0, macchine: 3, boss: ['haynau', 'torrelunga'] },
    ],
    flash: { ...FLASH, nugent: () => 'L\'elefante si è seduto. In doppia fila, ma si è seduto.', haynau: () => 'Lo Stupor Mundi è rimasto stupito.', mangano: n => n ? `Mangano smontato. Ne restano ${n}.` : 'Smontati tutti i mangani. Legna per l\'inverno.', castello: () => 'Il Castello è nostro. Il panorama è gratis, i mangani si vedono meglio.' },
    vinta: 'Come nel 1238: l\'imperatore più potente d\'Europa smonta le tende e se ne va. L\'elefante ha lasciato una recensione negativa.' },
};
// L'addestramento (src/scuola.js): fuori dalla classifica e dai quattro secoli
SCENARI.scuola = { ...base, nome: 'Addestramento', anno: '1849', veste: 'austriaci', nemico: 'austriaci', durataTxt: '12 lezioni, 5 minuti', breve: 'Impara tutto con calma, una cosa alla volta.', intro: 'Una lezione alla volta, senza orde e senza fretta.',
  modo: 'scuola', durata: 1e9, alba: 1e9, unita: 'Lezione', civili: 24, nemici: schiera({}), eroe: { id: 'speri', nome: 'Tito Speri' }, bandiera: ['#151515', '#e8b923'], flash: FLASH,
  giornate: [{ data: 'Addestramento', titolo: 'Con calma', testo: 'Segui le istruzioni in alto.', tg: 'Corso accelerato per insorti. Attestato di partecipazione non previsto.', orda: 0, porte: ['soccorso'], mix: { fante: 1 }, bombe: 0 }],
  vinta: 'Adesso sai tutto quello che serve. La città vera però non aspetta: scegli un secolo e difendila.' };
// Le gare in piazza della Vittoria (src/arena.js)
const COLORI_ = ['Rosso', 'Blu', 'Verde', 'Giallo', 'Viola', 'Arancio'], gara = { ...base, civili: 0, anno: 'Arena', giornate: null, flash: { ...FLASH }, bandiera: ['#151515', '#e8b923'], eroe: { id: 'speri', nome: 'Tito Speri' } };
SCENARI.fame = { ...gara, nome: 'Ultimo in piedi', veste: 'arena', nemico: 'concorrenti', modo: 'fame', durataTxt: 'circa un minuto e mezzo', breve: 'Dodici concorrenti, ripari da paintball, una nebbia che stringe.',
  intro: 'Piazza della Vittoria chiusa con le reti e piena di ripari gonfiabili. Dodici bresciani armati di vernice, uno solo resta in piedi. Le armi buone stanno al centro, attorno al pirlo gigante. La nebbia padana fa il resto.',
  nemici: Object.fromEntries(COLORI_.map((n, i) => ['c' + i, { nome: n, hp: 100, v: 7, danno: 10, barr: 0, r: .45, punti: 150, budget: 0 }])), giornate: [{ data: 'Piazza della Vittoria', titolo: 'Ultimo in piedi', testo: 'Le armi buone sono al centro', tg: 'Diretta dalla Vittoria: dodici concorrenti, un solo pirlo. Il Comune ricorda che la vernice viene via con acqua tiepida.', orda: 0, porte: ['pile'], mix: { c0: 1 }, bombe: 0 }],
  vinta: 'Ultimo in piedi su dodici. Il pirlo gigante è tuo, ma va sgonfiato entro mezzanotte.', titoli: ['Hai vinto', 'Eliminato'] };
SCENARI.ondate = { ...gara, nome: 'Ondate', veste: 'austriaci', nemico: 'austriaci', modo: 'ondate', durataTxt: '12 ondate, una vita sola', breve: 'Stesso campo, ma entrano gli zombie. Quante ondate reggi?',
  intro: 'Le reti sono chiuse, e dentro ci sei solo tu. Gli austriaci passano sotto a ondate, sempre di più. Una vita sola, dodici ondate, casse nuove a ogni pausa.', nemici: schiera({}), giornate: [{ data: 'Piazza della Vittoria', titolo: 'Ondate', testo: 'Prendi le armi al centro', tg: 'Austriaci sotto le reti della Vittoria. Non hanno pagato il biglietto.', orda: 0, porte: ['pile'], mix: { fante: 1 }, bombe: 0 }],
  vinta: 'Dodici ondate, e la piazza è ancora tua. Per il Guinness serve un notaio.', titoli: ['La piazza è tua', 'La piazza è loro'] };
SCENARI.passeggiata = { ...gara, nemici: schiera({}), giornate: [{ data: '', titolo: '', testo: '', tg: '', orda: 0, porte: ['pile'], mix: { fante: 1 }, bombe: 0 }], vinta: '', nome: 'A passeggio nel tempo', veste: 'austriaci', nemico: 'passanti', modo: 'passeggio', durataTxt: 'quanto vuoi, senza nemici', breve: 'Tutta Brescia, dal 1849 a oggi, nessuno zombie.', intro: 'Le stesse piazze nel 1849, nel 1910, nel 1932, nel 1955 e oggi. Cambi anno mentre cammini, ascolti la gente e ti metti dove stava chi scattò le foto d\'epoca.' };
SCENARI.duello = { ...SCENARI.fame, duello: true, nome: 'Duello', anno: 'Duello', durataTxt: 'vince chi arriva a tre round', breve: 'Contro il computer o contro un amico, con la vernice.', giornate: [{ ...SCENARI.fame.giornate[0], titolo: 'Duello', testo: 'Vince chi arriva a tre round', tg: 'Duello in piazza della Vittoria. I padrini hanno già ordinato il pirlo.' }], vinta: 'La piazza è tua, e la giacca dell\'altro va in lavanderia.', titoli: ['Duello vinto', 'Duello perso'] };
export const GARE = ['fame', 'ondate'];
export const ORDINE = Object.keys(SCENARI).filter(k => k !== 'scuola' && k !== 'passeggiata' && k !== 'duello' && !GARE.includes(k));
