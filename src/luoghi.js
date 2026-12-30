// I posti della passeggiata nel tempo. Quelli "fuori" si caricano dai riquadri di tutta la città (src/zone.js); le coordinate vengono da OpenStreetMap.
// x = metri a est, z = metri a sud del centro mappa; a = direzione dello sguardo
import { CENTO } from './cento.js?my9yvn57';
const c = (nome, x, z, a = 0) => ({ nome, x, z, sx: x, sz: z, a });
export const CENTRO = {
  loggia: { nome: 'Piazza della Loggia', x: -112, z: -68, sx: -98, sz: -64, a: -Math.PI / 2 - .15 },
  vittoria: { nome: 'Piazza della Vittoria', x: -168, z: 108, sx: -165, sz: 128, a: Math.PI },
  duomo: { nome: 'Piazza del Duomo', x: -16, z: 48, sx: -29, sz: 72, a: 2.1 },
  foro: c('Piazza del Foro', 320, 0, Math.PI), capitolium: c('Capitolium', 330, -45, Math.PI), castello: c('Castello', 260, -422, 0), speri: c('Piazzetta Tito Speri', 16, -100, .8), pallata: c('Torre della Pallata', -450, -151, 1.95), sanfaustino: c('San Faustino', -141, -482, 2.55), carmine: c('Carmine', -335, -422, Math.PI), zanardelli: c('Corso Zanardelli', -31, 278, 1.6), miracoli: c('Santa Maria dei Miracoli', -490, 233, -2.16), brusato: c('Piazza Tebaldo Brusato', 616, 167, Math.PI), torrelunga: c('Porta Torrelunga', 720, 325, 1.6),
};
export const FUORI = {
  stazione: { ...c('Stazione', -647, 695, -.333), qui: true }, brescia2: c('Brescia Due e Crystal Palace', -430, 1590, -1.2), sanpolo: { ...c('San Polo, le torri', 2920, 2567, 3.12), qui: true }, sanpolovecchio: c('San Polo Vecchio', 3147, 2822, 0), cimabue: c('San Polo Cimabue', 2587, 2296, 0), sanpolino: c('Sanpolino', 3458, 2419, 0), mompiano: { ...c('Mompiano, lo stadio', 1196, -3436, 3.0), qui: true }, prealpino: c('Villaggio Prealpino', 957, -4927, 0), casazza: c('Casazza', 425, -3841, 0), sanbartolomeo: c('San Bartolomeo', -131, -3373, 0),
  ospedale: c('Spedali Civili', 800, -1760, Math.PI), borgotrento: c('Borgo Trento', 92, -1664, 0), costalunga: c('Costalunga', 1415, -1758, 0), santeustacchio: c('Sant\'Eustacchio', -818, -1575, 0), urago: c('Urago Mella', -1586, -2975, 0), badia: c('Villaggio Badia', -4633, -1215, 0), violino: c('Villaggio Violino', -4160, -324, 0), chiusure: c('Chiusure', -2818, -1636, 0), fiumicello: c('Fiumicello', -2075, -876, 0), vantiniano: c('Cimitero Vantiniano', -1400, -380, Math.PI), portamilano: c('Porta Milano', -1215, -353, 0),
  venezia: c('Viale Venezia', 1628, 713, 1.4), santeufemia: c('Sant\'Eufemia della Fonte', 3935, 1893, 0), caionvico: c('Caionvico', 5228, 1544, 0), buffalora: c('Buffalora', 4353, 4703, 0), volta: c('Porta Cremona e Volta', 335, 2071, 0), lamarmora: c('Lamarmora', -916, 1981, 0), donbosco: c('Don Bosco', -1246, 1232, 0), primomaggio: c('Primo Maggio', -2010, 328, 0), chiesanuova: c('Chiesanuova', -2721, 1437, 0), sereno: c('Villaggio Sereno', -2462, 3172, 0), fornaci: c('Fornaci', -4109, 4314, 0), folzano: c('Folzano', -1251, 4702, 0),
};
export const TUTTI = { ...CENTRO, ...FUORI, ...CENTO };
// Tutte le foto e le stampe. p = dove si mise più o meno chi la fece e dove guardava (stima nostra); d = quando fu fatta, se non coincide con l'anno in cui la mostriamo
export const FOTO = [
  { f: 'loggia-1849', posto: 'loggia', anno: 1849, t: 'La folla in piazza Vecchia nel 1849', c: 'Dipinto attribuito a Faustino Joli, pubblico dominio', p: [-72, -56, -1.72] },
  { f: 'giornate-joli', posto: 'loggia', anno: 1849, t: 'Una scena delle Dieci Giornate', c: 'Dipinto di Faustino Joli, pubblico dominio' },
  { f: 'loggia-1870', posto: 'loggia', anno: 1910, t: 'La facciata della Loggia, intorno al 1870', c: 'Giacomo Rossetti, Rijksmuseum, CC0', p: [-112, -67, -1.72] },
  { f: 'loggia-poppi', posto: 'loggia', anno: 1910, t: 'La Loggia con l\'attico, prima del 1914', c: 'Pietro Poppi, Fotografia dell\'Emilia, pubblico dominio', p: [-104, -65, -1.72] },
  { f: 'loggia-1902b', posto: 'loggia', anno: 1910, t: 'La Loggia con l\'attico, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT', p: [-104, -64, -1.72] },
  { f: 'loggia-1902', posto: 'loggia', anno: 1910, t: 'Dalla Loggia verso l\'Orologio, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT', p: [-146, -71, 1.45] },
  { f: 'loggia-1902c', posto: 'loggia', anno: 1910, t: 'Folla in piazza Vecchia, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT', p: [-146, -76, 1.35] },
  { f: 'loggia-tram', posto: 'loggia', anno: 1910, t: 'Il tram in piazza, tra il 1908 e il 1914', c: 'Cartolina, pubblico dominio', p: [-101, -63, -1.72] },
  { f: 'loggia-1910', posto: 'loggia', anno: 1910, t: 'Piazza Vecchia, guida del 1910 circa', c: 'Guide Lampugnani, pubblico dominio', p: [-108, -66, -1.72] },
  { f: 'monte-brogi', posto: 'loggia', anno: 1910, t: 'La loggetta del Monte di Pietà, prima del 1881', c: 'Giacomo Brogi, pubblico dominio' },
  { f: 'monte-barberis', posto: 'loggia', anno: 1910, t: 'La loggetta del Monte di Pietà, xilografia del 1897 circa', c: 'Giuseppe Barberis, pubblico dominio' },
  { f: 'monte-porta', posto: 'loggia', anno: 1910, t: 'L\'arco del Monte di Pietà, xilografia del 1897 circa', c: 'Giuseppe Barberis, pubblico dominio' },
  { f: 'duomo-1910', posto: 'duomo', anno: 1910, t: 'Il Duomo nuovo e la torre del Pégol, guida del 1910 circa', c: 'Guide Lampugnani, pubblico dominio', p: [-27, 80, 2.35] },
  { f: 'vittoria-1935', posto: 'vittoria', anno: 1932, t: 'Gente della Mille Miglia sotto il Torrione, aprile 1935', c: 'Autore ignoto, pubblico dominio', p: [-178, 92, -2.4] },
  { f: 'vittoria-1941', posto: 'vittoria', anno: 1932, t: 'Il palazzo delle Poste, cartolina del 1941', c: 'Autore ignoto, pubblico dominio', p: [-148, 78, -2.72] },
  { f: 'vittoria-1955', posto: 'vittoria', anno: 1955, t: 'Le auto in piazza, 30 aprile 1955', c: 'Yves Debraine, pubblico dominio', p: [-160, 96, -2.9] },
  { f: 'orologio-1902', posto: 'loggia', anno: 1910, t: 'I portici e l\'orologio di piazza Vecchia, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT' },
  { f: 'duomo-1902', posto: 'duomo', anno: 1910, t: 'Il Duomo nuovo e la torre del Pégol, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT' },
  { f: 'miracoli-1902', posto: 'miracoli', anno: 1910, t: 'Il portale dei Miracoli, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT' },
  { f: 'stazione-1902', posto: 'stazione', anno: 1954, t: 'La città vista dal piazzale della stazione, 22 giugno 1902', c: 'Mario Gabinio, CC BY 3.0 IT' },
  { f: 'venezia-1932', posto: 'venezia', anno: 1954, t: 'La partenza della Mille Miglia, 9 aprile 1932', c: 'Autore ignoto, pubblico dominio' },
  { f: 'castello-1897', posto: 'castello', anno: 1910, t: 'Il Castello, xilografia del 1897 circa', c: 'Giuseppe Barberis, pubblico dominio' },
  { f: 'castello-1700', posto: 'castello', anno: 1849, t: 'Il Castello nella pianta di Mortier, intorno al 1700', c: 'Foto di Giovanni Dall\'Orto, CC BY-SA 2.5' },
  { f: 'torrelunga-1849', posto: 'torrelunga', anno: 1849, t: 'La difesa di porta Torrelunga, 27 marzo 1849', c: 'Stampa, pubblico dominio' },
  { f: 'miracoli-poppi', posto: 'miracoli', anno: 1910, t: 'Il protiro dei Miracoli, prima del 1914', c: 'Pietro Poppi, Fotografia dell\'Emilia, pubblico dominio' },
  { f: 'miracoli-acquaforte', posto: 'miracoli', anno: 1910, t: 'Santa Maria dei Miracoli in un\'acquaforte', c: 'C. Cattaneo e Aubert, CC0' }, { f: 'miracoli-xilografia', posto: 'miracoli', anno: 1910, t: 'La stessa facciata in una xilografia', c: 'Autore ignoto, pubblico dominio' },
  { f: 'zanardelli-1949', posto: 'zanardelli', anno: 1955, t: 'Corso Zanardelli nel 1949, con i filobus', c: 'Collezione Federico Ferraboschi, pubblico dominio' },
  { f: 'stazione-1854a', posto: 'stazione', anno: 1954, t: 'La stazione appena nata, lato Milano, tra il 1854 e il 1859', c: 'Litografia, pubblico dominio' }, { f: 'stazione-1854b', posto: 'stazione', anno: 1954, t: 'La stazione, lato Verona, tra il 1854 e il 1859', c: 'Litografia, pubblico dominio' }, { f: 'stazione-1880', posto: 'stazione', anno: 1954, t: 'La seconda tettoia in metallo, tra il 1878 e il 1894', c: 'Autore ignoto, pubblico dominio' },
  { f: 'loggia-rossetti-1870', posto: 'loggia', anno: 1910, t: 'La Loggia e il lato nord della piazza, intorno al 1870', c: 'Giacomo Rossetti, collezione Rijksmuseum, CC0' },
  { f: 'monte-rossetti-1870', posto: 'loggia', anno: 1910, t: 'La loggetta del Monte di Pietà, intorno al 1870', c: 'Giacomo Rossetti, collezione Rijksmuseum, CC0' },
  { f: 'pallata-1910', posto: 'pallata', anno: 1910, t: 'La torre della Pallata, intorno al 1910', c: 'Autore ignoto, pubblico dominio' },
  { f: 'arnaldo-1910', posto: 'torrelunga', anno: 1910, t: 'Il monumento ad Arnaldo da Brescia, intorno al 1910', c: 'Autore ignoto, pubblico dominio' },
  { f: 'sanfaustino-700', posto: 'sanfaustino', anno: 1849, t: 'San Faustino in un\'incisione, Settecento', c: 'Autore non indicato, pubblico dominio' },
  { f: 'sanfaustino-anni20', posto: 'sanfaustino', anno: 1932, t: 'La fontana di San Faustino, anni Venti', c: 'Autore non indicato, pubblico dominio' },
  { f: 'sanfaustino-mobili', posto: 'sanfaustino', anno: 1932, t: 'Il negozio di mobili e il tram, anni Venti', c: 'Autore ignoto, pubblico dominio' },
  { f: 'sanfaustino-piazza', posto: 'sanfaustino', anno: 1932, t: 'Via San Faustino con il tram, anni Venti', c: 'Autore ignoto, pubblico dominio' },
  { f: 'miracoli-rossetti-1', posto: 'miracoli', anno: 1910, t: 'Santa Maria dei Miracoli, il protiro di scorcio, tra il 1870 e il 1885', c: 'Giacomo Rossetti, collezione Rijksmuseum, CC0' },
  { f: 'miracoli-rossetti-2', posto: 'miracoli', anno: 1910, t: 'Santa Maria dei Miracoli, il protiro di fronte, tra il 1870 e il 1885', c: 'Giacomo Rossetti, collezione Rijksmuseum, CC0' },
  { f: 'miracoli-rossetti-3', posto: 'miracoli', anno: 1910, t: 'Santa Maria dei Miracoli, la parte alta del portale, intorno al 1873', c: 'Giacomo Rossetti, collezione Rijksmuseum, CC0' },
  { f: 'vittoria-fortepan-1935', posto: 'vittoria', anno: 1932, t: 'Piazza della Vittoria con il palazzo delle Poste e la torre, 1935', c: 'Fortepan, dono di Gyula Simon, CC BY-SA 3.0' },
  { f: 'vittoria-portici-1936', posto: 'vittoria', anno: 1932, t: 'Piazza della Vittoria dai portici di via Dieci Giornate, intorno al 1936', c: 'Autore non indicato, pubblico dominio' },
  { f: 'zanardelli-tram', posto: 'zanardelli', anno: 1932, t: 'Due tram in corso Zanardelli, anni Trenta', c: 'Autore ignoto, pubblico dominio' },
  { f: 'duomi-1961', posto: 'duomo', anno: 1955, t: 'I due Duomi, 1961', c: 'Autore non indicato, pubblico dominio' },
];
export const MAPPE = [
  { f: 'pianta-1599', anno: '1599', t: 'La magnifica città di Brescia', c: 'Biblioteca nazionale di Francia, pubblico dominio' }, { f: 'pianta-1640', anno: '1600 circa', t: 'Brescia, incisione di Francesco Valesio', c: 'Biblioteca nazionale di Francia, pubblico dominio' }, { f: 'pianta-1700', anno: '1700 circa', t: 'Brescia, incisione di Pierre Mortier', c: 'Foto di Giovanni Dall\'Orto, CC BY-SA 2.5' },
  { f: 'pianta-1771', anno: '1771', t: 'La parrocchia di San Nazaro', c: 'Pubblico dominio' }, { f: 'pianta-1867', anno: '1867', t: 'Brescia nella guida Baedeker', c: 'Internet Archive, senza restrizioni note' }, { f: 'quartieri-1972', anno: '1972', t: 'I quartieri di Brescia nel 1972', c: 'LanzaCricchio, CC BY-SA 4.0' }, { f: 'sanpolo-1972', anno: '1972', t: 'San Polo nel 1972', c: 'LanzaCricchio, CC BY-SA 4.0' },
];
// Come si dice in parole semplici l'uso del suolo del 1954
export const SUOLO = d => !d ? 'terreno senza dati' : /Seminativi semplici/i.test(d) ? 'campi coltivati' : /arborat/i.test(d) ? 'campi con filari di alberi' : /Vignet/i.test(d) ? 'vigne' : /Frutt/i.test(d) ? 'frutteti' : /Orti|orto/i.test(d) ? 'orti' : /Prat/i.test(d) ? 'prati' : /Bosc|latifogl/i.test(d) ? 'boschi' : /Oliv/i.test(d) ? 'ulivi' : /ferroviari/i.test(d) ? 'binari e scali della ferrovia' : /industrial|artigianal|produttiv/i.test(d) ? 'fabbriche e officine' : /Tessuto|residenz/i.test(d) ? 'case' : /Cascin/i.test(d) ? 'cascine' : /Cimiter/i.test(d) ? 'il cimitero' : /Cave/i.test(d) ? 'cave' : /ospedal/i.test(d) ? 'l\'ospedale' : /parchi|verde/i.test(d) ? 'giardini' : /fium|alve|idric/i.test(d) ? 'il fiume e le sue rive' : /cespugl|arbust/i.test(d) ? 'cespugli e incolti' : d.toLowerCase();
