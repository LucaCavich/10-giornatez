// Tutti i numeri e i testi del gioco in un posto solo: per bilanciarlo si cambia qui, poi "npm run prova".
export const DURATA = 105;          // secondi per giornata: 10 giornate = 17'30" + scelte all'alba = meno di 19'
export const ALBA_PRIMA = 35;       // se l'orda è finita, dopo questi secondi l'alba arriva subito (con un premio)
export const TEMPO_SCELTA = 8;     // secondi per scegliere il potenziamento, poi sceglie il gioco
export const MAX_NEMICI = 420;

export const CIVILI = {
  inPiazza: 96, perRione: 6, colonna: 12,   // quanti partono in Loggia, quanti ne escono da ogni rione liberato, quanti per colonna
  hp: 60, v: 6.3, vScorta: 8.4,             // con te vicino corrono di più
  premio: { materiali: 1.2, munizioni: 1.4, memoria: .5 }, punti: 40, // per ogni civile in salvo
};
export const PRESIDIO = [0, 5, 9, 13, 15]; // austriaci di guardia nei rioni occupati, per distanza dalla Loggia
export const SOS = { primo: 9, ogni: 27, durata: 32 }; // richieste d'aiuto: secondi alla prima, tra una e l'altra, per rispondere
export const REGISTA = { calma: 2, pattuglia: 4 }; // dopo quanti secondi senza nemici vicini arriva una pattuglia, e di quanti (cresce coi giorni)
export const FURIA = { serie: 18, finestra: 2.8, durata: 7 }; // uccisioni di fila, secondi tra una e l'altra, durata

// persi = quanti civili puoi perdere prima che la città si arrenda
export const DIFFICOLTA = {
  recluta: { nome: 'Recluta', orda: .45, danno: .6, vite: 5, rendita: 1.4, persi: 60 },
  insorto: { nome: 'Insorto', orda: .6, danno: .75, vite: 4, rendita: 1.1, persi: 55 },
  leonessa: { nome: "Leonessa d'Italia", orda: .85, danno: .95, vite: 3, rendita: 1, persi: 40 },
};

// hp vita, v corsa, danno armi, costi (moltiplica i prezzi), rendita, cibo (quanto curano i piatti)
export const PERSONAGGI = {
  juan: { nome: 'Juan Pueblos', chi: 'Spagnolo innamorato di Brescia. Corre come un matto, ma le armi non fanno per lui.', hp: 95, v: 1.27, fiato: 4, danno: .68, costi: 1, rendita: 1, cibo: 1,
    dote: { nome: 'Olé!', desc: '4 secondi a velocità folle: travolge chi incontra', attesa: 24 }, veste: { giacca: '#d8322a', maglia: '#f4c430', gambe: '#22262e', pelle: '#c98f64', capelli: '#2a1a12' } },
  cidneo: { nome: 'Mayor Cidneo', chi: 'La sindaca. Non è una lottatrice, ma in città ogni cantiere le costa meno.', hp: 78, v: .96, fiato: 0, danno: .9, costi: .7, rendita: 1.2, cibo: 1,
    dote: { nome: 'Ordinanza urgente', desc: 'Ripara subito a metà tutte le barricate e le bandiere', attesa: 50 }, veste: { giacca: '#2f5fa8', maglia: '#f5f5f0', gambe: '#2b3040', pelle: '#e8bd9c', capelli: '#ecc965', fascia: 1, lunghi: 1 } },
  faustino: { nome: 'Faustino', chi: 'Discendente dei patroni Faustino e Giovita, che nel 1438 fermarono le cannonate a mani nude.', hp: 100, v: 1.04, fiato: 0, danno: .92, costi: 1, rendita: 1, memoria: 1.25, cibo: 1,
    dote: { nome: 'Miracolo dei patroni', desc: '5 secondi invulnerabile: luce che brucia gli zombie e respinge le bombe', attesa: 42 }, veste: { giacca: '#f1ead6', maglia: '#b3262a', gambe: '#8a6a3a', pelle: '#d9a67e', capelli: '#7a4a22', aureola: 1 } },
  golosone: { nome: 'Golosone', chi: 'Oste, sessantina, ricci neri tirati indietro. Con lo spiedo e col fucile non sbaglia.', hp: 125, v: .89, fiato: -1.5, danno: 1.32, costi: 1, rendita: 1, cibo: 1.7,
    dote: { nome: 'Giro di pirli', desc: 'Offre lui: cura te e la banda, e per 7 secondi spari a raffica', attesa: 36 }, veste: { giacca: '#f2f2ee', maglia: '#7a1f2b', gambe: '#2a2a2e', pelle: '#dba884', capelli: '#17140f', ricci: 1, grosso: 1 } },
  // Segreto: si sblocca andando a controllare se una volta era davvero tutta campagna (viaggio nel tempo, fuori dal centro, 1954)
  nonno: { nome: 'Il Nonno', chi: 'Ha sempre ragione. Va piano, ma si ricorda tutto e coi piatti giusti torna un ragazzino.', hp: 92, v: .85, fiato: -1, danno: 1.12, costi: .9, rendita: 1, memoria: 1.4, cibo: 1.5,
    u: { k: 'nonno', n: 1, t: '«Qui una volta era tutta campagna!» Sarà vero?', t2: 'Vai a controllare: viaggio nel tempo, fuori dal centro, anno 1954.' },
    dote: { nome: 'Ai miei tempi', desc: 'Attacca a raccontare: gli zombie vicini si addormentano per 5 secondi', attesa: 36 }, veste: { giacca: '#75603f', maglia: '#ece4d0', gambe: '#3b3c42', pelle: '#dcab8a', capelli: '#efece4', coppola: '#5a5348', pezzi: [[3, '#6b4526', .055, .95, .055, -.42, .45, .16], [3, '#6b4526', .055, .055, .2, -.42, .92, .1]] } },
};
export const RACCONTI = ['«Ai miei tempi qui era tutta campagna…»', '«E il parcheggio si trovava sempre…»', '«Davanti alla Loggia c\'era il tram…»', '«La Mille Miglia? Passava sotto casa mia…»', '«Te la faccio breve…»'];

export const PIATTI = [
  { id: 'casoncelli', nome: 'Casoncelli burro e salvia', desc: '+45 vita', f: (s, k) => s.cura(45 * k) },
  { id: 'spiedo', nome: 'Spiedo bresciano', desc: 'vita piena', f: (s, k) => s.cura(200 * k) },
  { id: 'pirlo', nome: 'Pirlo', desc: 'fiato infinito per 12 s', f: (s, k) => { s.g.brio = 12 * k; s.cura(10); } },
  { id: 'manzo', nome: "Manzo all'olio di Rovato", desc: '+10 vita massima', f: (s, k) => { s.g.max += 10; s.cura(25 * k); } },
  { id: 'bagoss', nome: 'Bagòss alla brace', desc: '+35% danno per 20 s', f: (s, k) => { s.g.forza = 20 * k; s.cura(15 * k); } },
  { id: 'bossola', nome: 'Bossolà', desc: '+14 memoria', f: (s, k) => { s.ris.memoria += 14; s.cura(15 * k); } },
];

export const NEMICI = {
  fante:      { nome: 'Fante', hp: 48, v: 3.3, danno: 9, barr: 9, r: .45, punti: 10, budget: 1 },
  grenzer:    { nome: 'Grenzer croato', hp: 34, v: 5.4, danno: 8, barr: 6, r: .42, punti: 14, budget: 1.3 },
  cacciatore: { nome: 'Cacciatore tirolese', hp: 42, v: 3.1, danno: 8, barr: 5, r: .45, punti: 20, tiro: 17, budget: 2 },
  guastatore: { nome: 'Guastatore', hp: 60, v: 4.1, danno: 40, barr: 190, r: .5, punti: 22, scoppia: 4.2, budget: 2.6 },
  granatiere: { nome: 'Granatiere', hp: 280, v: 2.6, danno: 20, barr: 42, r: .7, punti: 45, budget: 6 },
  ufficiale:  { nome: 'Ufficiale', hp: 130, v: 3.4, danno: 12, barr: 10, r: .5, punti: 60, budget: 5 },
  nugent:     { nome: 'Generale Nugent', hp: 2600, v: 2.9, danno: 30, barr: 90, r: 1.0, punti: 600, boss: 1, budget: 0 },
  haynau:     { nome: 'Haynau, la Iena di Brescia', hp: 5200, v: 3.9, danno: 34, barr: 120, r: 1.1, punti: 1500, boss: 1, budget: 0 },
};

export const BANDE = [
  { id: 'popolani', nome: 'Popolani', costo: 20, n: 4, hp: 95, v: 6, danno: 15, portata: 1.6, cad: .7, desc: 'mischia, reggono la barricata' },
  { id: 'tiragliatori', nome: 'Tiragliatori di Speri', costo: 32, n: 3, hp: 55, v: 6, danno: 24, portata: 20, cad: 1.15, desc: 'tirano da lontano' },
  { id: 'curati', nome: 'Curati di don Boifava', costo: 26, n: 2, hp: 70, v: 6.5, danno: 8, portata: 1.6, cad: 1, ripara: 14, cura: 7, desc: 'riparano barricate e curano' },
  { id: 'volontari', nome: 'Volontari', costo: 25, paga: 'munizioni', civili: 5, n: 5, hp: 80, v: 6.4, danno: 17, portata: 13, cad: .9, desc: 'arma 5 civili: combattono invece di scappare' },
];

export const ARMI = [
  { nome: 'Pistola', danno: 24, cad: .23, colpi: 1, disp: .02, portata: 32, costo: 0 },
  { nome: 'Doppietta', danno: 17, cad: .72, colpi: 9, disp: .15, portata: 17, costo: 2.2 },
  { nome: 'Mitraglietta', danno: 19, cad: .085, colpi: 1, disp: .05, portata: 34, costo: .7 },
];

export const BARRICATE = [null,
  { nome: 'Mobili e tavolini', hp: 260, costo: 1.4 },
  { nome: 'Auto e ringhiere', hp: 650, costo: 2.0 },
  { nome: 'Sacchi di sabbia e porfido', hp: 1350, costo: 2.8 },
];

// Difese fisse: si montano vicino a una tua bandiera e lavorano da sole mentre sei altrove
export const DIFESE = [
  { id: 'spingarda', nome: 'Spingarda', costo: { materiali: 45, munizioni: 30 }, hp: 420, portata: 23, danno: 26, cad: .6, desc: 'Spara da sola a chi si avvicina' },
  { id: 'polenta', nome: 'Pentolone di polenta', costo: { materiali: 40 }, hp: 560, r: 6.5, danno: 15, frena: .45, desc: 'Polenta bollente: rallenta e scotta chi ci passa' },
  { id: 'campana', nome: 'Campana a martello', costo: { materiali: 25, memoria: 16 }, hp: 600, r: 24, ripara: 9, desc: 'Ripara da sola bandiera, barricate e difese qui attorno' },
];

export const PREMI = [
  { id: 'polvere', nome: 'Polvere asciutta', desc: 'Tutte le armi: +20% danno', f: s => { s.mod.danno *= 1.2; } },
  { id: 'fiato', nome: 'Fiato da Mille Miglia', desc: 'Corsa +12%, scatto più lungo', f: s => { s.mod.v *= 1.12; s.mod.fiato += 2; } },
  { id: 'muratori', nome: 'Muratori della Valtrompia', desc: 'Barricate +35% resistenza', f: s => { s.mod.barr *= 1.35; for (const b of s.barricate) { b.max *= 1.35; b.hp *= 1.35; } } },
  { id: 'pelle', nome: 'Pellaccia', desc: '+30 vita massima, e ti cura', f: s => { for (const g of s.gio) { g.max += 30; g.hp = g.max; } } },
  { id: 'armeria', nome: 'Armeria di Gardone', desc: '+140 munizioni subito, +25% prodotte', f: s => { s.ris.munizioni += 140; s.mod.munizioni *= 1.25; } },
  { id: 'cantiere', nome: 'Lavori in corso', desc: '+140 materiali subito, +25% prodotti', f: s => { s.ris.materiali += 140; s.mod.materiali *= 1.25; } },
  { id: 'ossario', nome: 'Memoria viva', desc: '+45 memoria subito, +25% prodotta', f: s => { s.ris.memoria += 45; s.mod.memoria *= 1.25; } },
  { id: 'coraggio', nome: 'Mòla mia!', desc: 'Zombie bresciani: +30% vita e danno', f: s => { s.mod.alleati *= 1.3; for (const a of s.alleati) { a.max *= 1.3; a.hp = a.max; } } },
  { id: 'banda', nome: 'Una banda in più', desc: 'Puoi guidare 2 bande in più', f: s => { s.mod.bande += 2; } },
  { id: 'sciabola', nome: 'Coltello da spiedo', desc: 'Arma bianca: +60% danno e più ampia', f: s => { s.mod.sciabola *= 1.6; } },
  { id: 'dispensa', nome: 'Dispensa della nonna', desc: 'Un piatto pronto in più ogni giorno, curano di più', f: s => { s.mod.piatti += 1; s.mod.cibo *= 1.3; } },
];

// Le dieci giornate. L'andamento segue la cronologia del 23 marzo - 1 aprile 1849.
// orda = punti da spendere in nemici; porte = da dove entrano; tg = notizia letta da Orgoglio Padano
export const GIORNATE = [
  { data: '23 marzo', titolo: 'La multa', testo: 'In Loggia si sono rifugiati in tanti. Libera piazza della Vittoria: da lì parte la metro.', tg: 'Dal Castello scendono soldati in divisa bianca, pallidi e scortesi. Chiedono una multa del 1849. Il pagamento non risulta. Pota.', orda: 90, porte: ['soccorso'], mix: { fante: 1 }, bombe: 13 },
  { data: '24 marzo', titolo: 'Il Comitato di difesa', testo: 'Le bombe cadono sulla folla. Apri altre vie di fuga e falli partire.', tg: 'Tavolini dei bar requisiti per le barricate. I baristi protestano, poi chiedono dove metterli.', orda: 115, porte: ['soccorso', 'pile'], mix: { fante: 5, grenzer: 1 }, bombe: 10 },
  { data: '25 marzo', titolo: 'Il cannone tace', testo: 'Tregua: i rioni producono il doppio. Usa bene questo giorno.', tg: 'Il cannone tace. I bresciani ne approfittano per lavorare il doppio, cioè come al solito.', orda: 115, porte: ['sangiovanni'], mix: { fante: 3, grenzer: 2 }, bombe: 0, rendita: 2 },
  { data: '26 marzo', titolo: "Nugent a Sant'Eufemia", testo: 'Mille uomini da Mantova, da Porta Torrelunga. Tito Speri si rialza.', tg: "Mille austriaci in coda a Sant'Eufemia. Nessun incidente: sono proprio così lenti. Tito Speri visto camminare in piazzetta.", orda: 150, porte: ['torrelunga', 'torrelunga', 'soccorso'], mix: { fante: 6, grenzer: 2, cacciatore: 1 }, bombe: 0, speri: 1 },
  { data: '27 marzo', titolo: 'I Ronchi e la Pusterla', testo: 'Riprende il bombardamento. Attaccano da nord-est.', tg: 'Zombie sui Ronchi. Hanno calpestato le vigne: adesso è una questione personale.', orda: 175, porte: ['pusterla', 'pusterla', 'soccorso', 'pile'], mix: { fante: 6, grenzer: 2, cacciatore: 1, guastatore: 1 }, bombe: 8 },
  { data: '28 marzo', titolo: 'La trappola', testo: 'Casse piene fuori da Torrelunga. Nel 1849 quella sortita costò un centinaio di vite.', tg: 'Casse gratis in piazzale Arnaldo. La redazione ricorda che a Brescia di gratis non c\'è mai stato niente.', orda: 205, porte: ['torrelunga', 'torrelunga', 'alessandro'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1, granatiere: .5 }, bombe: 0, esca: 1 },
  { data: '29 marzo', titolo: 'I rinforzi', testo: 'Granatieri in arrivo da sud e da ovest.', tg: 'Rinforzi austriaci alla stazione. Il treno era in ritardo di 177 anni.', orda: 240, porte: ['sannazaro', 'sangiovanni', 'alessandro', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1, granatiere: 1, ufficiale: .5 }, bombe: 9 },
  { data: '30 marzo', titolo: 'Tutte le porte', testo: 'Porta Pile, San Giovanni, la Pusterla, Torrelunga: attaccano ovunque.', tg: 'Attaccano da tutte le porte. Viabilità modificata: evitare il centro, o difenderlo.', orda: 280, porte: ['pile', 'sangiovanni', 'pusterla', 'torrelunga'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 1.5, granatiere: 1, ufficiale: .5 }, bombe: 7 },
  { data: '31 marzo', titolo: 'La nebbia', testo: 'Escono dal castello verso piazzetta Tito Speri. Nugent guida Torrelunga.', tg: 'Nebbia fitta in città. Per i bresciani, visibilità ottima. Il generale Nugent zoppica ma arriva.', orda: 320, porte: ['soccorso', 'soccorso', 'torrelunga', 'sannazaro'], mix: { fante: 5, grenzer: 3, cacciatore: 2, guastatore: 2, granatiere: 1.5, ufficiale: .7 }, bombe: 6, nebbia: 1, boss: ['nugent', 'torrelunga'] },
  { data: '1 aprile', titolo: 'La Iena', testo: 'Nel 1849 la città cadde oggi. Stavolta tieni la Loggia fino al tramonto.', tg: 'Haynau in persona. Non è un pesce d\'aprile. Orgoglio Padano resta in onda finché resta in piedi la Loggia. Mòla mia!', orda: 380, porte: ['soccorso', 'pile', 'sangiovanni', 'sannazaro', 'alessandro', 'torrelunga', 'pusterla'], mix: { fante: 5, grenzer: 4, cacciatore: 2, guastatore: 2, granatiere: 2, ufficiale: 1 }, bombe: 5, boss: ['haynau', 'soccorso'] },
];

// Notizie brevi in diretta
export const FLASH = {
  uscita: n => `Aperta la via di fuga: ${n}. Si prega di salire senza spingere. Dai, spingete pure.`,
  castello: () => 'Il Castello è nostro. Il cannone tace, il panorama è gratis.',
  sos: () => 'Bresciani barricati in casa. Dicono che stanno bene, ma fate presto.',
  salvati: n => `${n} bresciani in salvo. Alcuni chiedono se il pirlo è compreso.`,
  persi: n => `Abbiamo già perso ${n} persone. Portatele fuori dalla piazza.`,
  perso: n => `Perso il rione: ${n}. Chi ha lasciato aperto?`,
  bandiera: n => `${n} è libera. Si festeggia dopo.`,
  crollo: () => 'Barricata sfondata. Era buona, era.',
  caduto: () => 'Il nostro è a terra. Lo rimettono in piedi in Loggia.',
  nugent: () => 'Nugent è caduto in corso Magenta e dintorni. Un\'altra volta.',
  haynau: () => 'La Iena non ride più.',
};
