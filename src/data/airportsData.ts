import { Airport } from '../types';

export const EUROPEAN_AIRPORTS: Airport[] = [
  // ITALIA
  { icao: 'LIRF', iata: 'FCO', name: 'Leonardo da Vinci - Fiumicino', city: 'Roma', country: 'Italia', lat: 41.8003, lon: 12.2389, elevationFt: 14 },
  { icao: 'LIRA', iata: 'CIA', name: 'Giovan Battista Pastine - Ciampino', city: 'Roma', country: 'Italia', lat: 41.7994, lon: 12.5949, elevationFt: 427 },
  { icao: 'LIMC', iata: 'MXP', name: 'Milano Malpensa (T1 / T2)', city: 'Milano', country: 'Italia', lat: 45.6301, lon: 8.7255, elevationFt: 768 },
  { icao: 'LIMC-T2', iata: 'MXP-T2', name: 'Milano Malpensa Terminal 2', city: 'Milano Malpensa', country: 'Italia', lat: 45.6420, lon: 8.7230, elevationFt: 768 },
  { icao: 'LIML', iata: 'LIN', name: 'Enrico Forlanini - Linate', city: 'Milano', country: 'Italia', lat: 45.4451, lon: 9.2767, elevationFt: 353 },
  { icao: 'LIME', iata: 'BGY', name: 'Il Caravaggio - Orio al Serio', city: 'Bergamo / Milano', country: 'Italia', lat: 45.6739, lon: 9.7042, elevationFt: 778 },
  { icao: 'LIPZ', iata: 'VCE', name: 'Marco Polo', city: 'Venezia', country: 'Italia', lat: 45.5053, lon: 12.3519, elevationFt: 7 },
  { icao: 'LIPE', iata: 'BLQ', name: 'Guglielmo Marconi', city: 'Bologna', country: 'Italia', lat: 44.5354, lon: 11.2887, elevationFt: 123 },
  { icao: 'LIRN', iata: 'NAP', name: 'Capodichino', city: 'Napoli', country: 'Italia', lat: 40.8860, lon: 14.2908, elevationFt: 294 },
  { icao: 'LICC', iata: 'CTA', name: 'Vincenzo Bellini - Fontanarossa', city: 'Catania', country: 'Italia', lat: 37.4668, lon: 15.0664, elevationFt: 39 },
  { icao: 'LICJ', iata: 'PMO', name: 'Falcone e Borsellino', city: 'Palermo', country: 'Italia', lat: 38.1760, lon: 13.0910, elevationFt: 65 },
  { icao: 'LIMF', iata: 'TRN', name: 'Sandro Pertini - Caselle', city: 'Torino', country: 'Italia', lat: 45.2008, lon: 7.6496, elevationFt: 989 },
  { icao: 'LIBD', iata: 'BRI', name: 'Karol Wojtyla', city: 'Bari', country: 'Italia', lat: 41.1389, lon: 16.7606, elevationFt: 177 },
  { icao: 'LIEE', iata: 'CAG', name: 'Mario Mameli - Elmas', city: 'Cagliari', country: 'Italia', lat: 39.2515, lon: 9.0543, elevationFt: 12 },
  { icao: 'LIRP', iata: 'PSA', name: 'Galileo Galilei', city: 'Pisa / Firenze', country: 'Italia', lat: 43.6839, lon: 10.3927, elevationFt: 6 },
  { icao: 'LIRQ', iata: 'FLR', name: 'Amerigo Vespucci', city: 'Firenze', country: 'Italia', lat: 43.8100, lon: 11.2051, elevationFt: 144 },
  { icao: 'LIPX', iata: 'VRN', name: 'Valerio Catullo', city: 'Verona', country: 'Italia', lat: 45.3957, lon: 10.8885, elevationFt: 240 },
  { icao: 'LIEA', iata: 'AHO', name: 'Fertilia', city: 'Alghero', country: 'Italia', lat: 40.6321, lon: 8.2908, elevationFt: 87 },
  { icao: 'LIEO', iata: 'OLB', name: 'Costa Smeralda', city: 'Olbia', country: 'Italia', lat: 40.8987, lon: 9.5176, elevationFt: 37 },
  { icao: 'LICA', iata: 'SUF', name: 'Sant\'Eufemia', city: 'Lamezia Terme', country: 'Italia', lat: 38.9054, lon: 16.2423, elevationFt: 39 },

  // FRANCIA
  { icao: 'LFPG', iata: 'CDG', name: 'Charles de Gaulle', city: 'Parigi', country: 'Francia', lat: 49.0097, lon: 2.5479, elevationFt: 392 },
  { icao: 'LFPO', iata: 'ORY', name: 'Orly', city: 'Parigi', country: 'Francia', lat: 48.7262, lon: 2.3652, elevationFt: 291 },
  { icao: 'LFMN', iata: 'NCE', name: 'Côte d\'Azur', city: 'Nizza', country: 'Francia', lat: 43.6584, lon: 7.2159, elevationFt: 12 },
  { icao: 'LFLL', iata: 'LYS', name: 'Saint-Exupéry', city: 'Lione', country: 'Francia', lat: 45.7256, lon: 5.0811, elevationFt: 821 },
  { icao: 'LFML', iata: 'MRS', name: 'Provence', city: 'Marsiglia', country: 'Francia', lat: 43.4367, lon: 5.2150, elevationFt: 74 },
  { icao: 'LFBO', iata: 'TLS', name: 'Blagnac', city: 'Tolosa', country: 'Francia', lat: 43.6350, lon: 1.3678, elevationFt: 499 },
  { icao: 'LFBD', iata: 'BOD', name: 'Mérignac', city: 'Bordeaux', country: 'Francia', lat: 44.8283, lon: -0.7156, elevationFt: 162 },
  { icao: 'LFST', iata: 'SXB', name: 'Entzheim', city: 'Strasburgo', country: 'Francia', lat: 48.5444, lon: 7.6283, elevationFt: 505 },

  // REGNO UNITO & IRLANDA
  { icao: 'EGLL', iata: 'LHR', name: 'Heathrow', city: 'Londra', country: 'Regno Unito', lat: 51.4700, lon: -0.4543, elevationFt: 83 },
  { icao: 'EGKK', iata: 'LGW', name: 'Gatwick', city: 'Londra', country: 'Regno Unito', lat: 51.1537, lon: -0.1821, elevationFt: 202 },
  { icao: 'EGSS', iata: 'STN', name: 'Stansted', city: 'Londra', country: 'Regno Unito', lat: 51.8860, lon: 0.2389, elevationFt: 348 },
  { icao: 'EGGW', iata: 'LTN', name: 'Luton', city: 'Londra', country: 'Regno Unito', lat: 51.8747, lon: -0.3683, elevationFt: 526 },
  { icao: 'EGCC', iata: 'MAN', name: 'Manchester', city: 'Manchester', country: 'Regno Unito', lat: 53.3537, lon: -2.2750, elevationFt: 257 },
  { icao: 'EGPH', iata: 'EDI', name: 'Edinburgh', city: 'Edimburgo', country: 'Regno Unito', lat: 55.9500, lon: -3.3725, elevationFt: 135 },
  { icao: 'EIDW', iata: 'DUB', name: 'Dublin', city: 'Dublino', country: 'Irlanda', lat: 53.4264, lon: -6.2499, elevationFt: 242 },

  // GERMANIA
  { icao: 'EDDF', iata: 'FRA', name: 'Frankfurt am Main', city: 'Francoforte', country: 'Germania', lat: 50.0379, lon: 8.5622, elevationFt: 364 },
  { icao: 'EDDM', iata: 'MUC', name: 'Franz Josef Strauss', city: 'Monaco di Baviera', country: 'Germania', lat: 48.3537, lon: 11.7861, elevationFt: 1487 },
  { icao: 'EDDB', iata: 'BER', name: 'Brandenburg', city: 'Berlino', country: 'Germania', lat: 52.3667, lon: 13.5033, elevationFt: 147 },
  { icao: 'EDDL', iata: 'DUS', name: 'Düsseldorf', city: 'Düsseldorf', country: 'Germania', lat: 51.2895, lon: 6.7668, elevationFt: 147 },
  { icao: 'EDDH', iata: 'HAM', name: 'Hamburg', city: 'Amburgo', country: 'Germania', lat: 53.6304, lon: 9.9882, elevationFt: 53 },
  { icao: 'EDDS', iata: 'STR', name: 'Stuttgart', city: 'Stoccarda', country: 'Germania', lat: 48.6899, lon: 9.2220, elevationFt: 1276 },
  { icao: 'EDDK', iata: 'CGN', name: 'Köln Bonn', city: 'Colonia', country: 'Germania', lat: 50.8659, lon: 7.1427, elevationFt: 302 },

  // SPAGNA & PORTOGALLO
  { icao: 'LEMD', iata: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', city: 'Madrid', country: 'Spagna', lat: 40.4839, lon: -3.5680, elevationFt: 2000 },
  { icao: 'LEBL', iata: 'BCN', name: 'Josep Tarradellas Barcelona-El Prat', city: 'Barcellona', country: 'Spagna', lat: 41.2974, lon: 2.0833, elevationFt: 14 },
  { icao: 'LEPA', iata: 'PMI', name: 'Son Sant Joan', city: 'Palma di Maiorca', country: 'Spagna', lat: 39.5517, lon: 2.7388, elevationFt: 27 },
  { icao: 'LEMG', iata: 'AGP', name: 'Costa del Sol', city: 'Malaga', country: 'Spagna', lat: 36.6749, lon: -4.4991, elevationFt: 53 },
  { icao: 'LEVC', iata: 'VLC', name: 'Manises', city: 'Valencia', country: 'Spagna', lat: 39.4893, lon: -0.4816, elevationFt: 240 },
  { icao: 'LESE', iata: 'SVQ', name: 'San Pablo', city: 'Siviglia', country: 'Spagna', lat: 37.4180, lon: -5.8931, elevationFt: 112 },
  { icao: 'LEIB', iata: 'IBZ', name: 'Ibiza', city: 'Ibiza', country: 'Spagna', lat: 38.8729, lon: 1.3731, elevationFt: 24 },
  { icao: 'LPPT', iata: 'LIS', name: 'Humberto Delgado', city: 'Lisbona', country: 'Portogallo', lat: 38.7756, lon: -9.1354, elevationFt: 374 },
  { icao: 'LPPR', iata: 'OPO', name: 'Francisco Sá Carneiro', city: 'Porto', country: 'Portogallo', lat: 41.2421, lon: -8.6814, elevationFt: 228 },
  { icao: 'LPFR', iata: 'FAO', name: 'Faro', city: 'Faro / Algarve', country: 'Portogallo', lat: 37.0144, lon: -7.9659, elevationFt: 24 },

  // OLANDA & BELGIO
  { icao: 'EHAM', iata: 'AMS', name: 'Schiphol', city: 'Amsterdam', country: 'Paesi Bassi', lat: 52.3105, lon: 4.7683, elevationFt: -11 },
  { icao: 'EBBR', iata: 'BRU', name: 'Brussels Airport', city: 'Bruxelles', country: 'Belgio', lat: 50.9014, lon: 4.4844, elevationFt: 184 },
  { icao: 'EBCI', iata: 'CRL', name: 'Brussels South Charleroi', city: 'Charleroi / Bruxelles', country: 'Belgio', lat: 50.4592, lon: 4.4538, elevationFt: 614 },

  // SVIZZERA & AUSTRIA
  { icao: 'LSZH', iata: 'ZRH', name: 'Kloten', city: 'Zurigo', country: 'Svizzera', lat: 47.4582, lon: 8.5555, elevationFt: 1416 },
  { icao: 'LSGG', iata: 'GVA', name: 'Cointrin', city: 'Ginevra', country: 'Svizzera', lat: 46.2370, lon: 6.1092, elevationFt: 1411 },
  { icao: 'LFSB', iata: 'BSL', name: 'EuroAirport Basel Mulhouse Freiburg', city: 'Basilea', country: 'Svizzera / Francia', lat: 47.5900, lon: 7.5292, elevationFt: 885 },
  { icao: 'LOWW', iata: 'VIE', name: 'Schwechat', city: 'Vienna', country: 'Austria', lat: 48.1103, lon: 16.5697, elevationFt: 600 },
  { icao: 'LOWS', iata: 'SZG', name: 'W. A. Mozart', city: 'Salisburgo', country: 'Austria', lat: 47.7944, lon: 13.0044, elevationFt: 1411 },

  // GRECIA & CIPRO & MALTA
  { icao: 'LGAV', iata: 'ATH', name: 'Eleftherios Venizelos', city: 'Atene', country: 'Grecia', lat: 37.9364, lon: 23.9445, elevationFt: 308 },
  { icao: 'LGIR', iata: 'HER', name: 'Nikos Kazantzakis', city: 'Heraklion (Creta)', country: 'Grecia', lat: 35.3397, lon: 25.1803, elevationFt: 115 },
  { icao: 'LGTS', iata: 'SKG', name: 'Makedonia', city: 'Salonicco', country: 'Grecia', lat: 40.5197, lon: 22.9709, elevationFt: 23 },
  { icao: 'LGSR', iata: 'JTR', name: 'Santorini National', city: 'Santorini', country: 'Grecia', lat: 36.3992, lon: 25.4793, elevationFt: 127 },
  { icao: 'LGRP', iata: 'RHO', name: 'Diagoras', city: 'Rodi', country: 'Grecia', lat: 36.4054, lon: 28.0862, elevationFt: 18 },
  { icao: 'LMML', iata: 'MLA', name: 'Luqa Malta International', city: 'La Valletta', country: 'Malta', lat: 35.8575, lon: 14.4775, elevationFt: 300 },
  { icao: 'LCLK', iata: 'LCA', name: 'Larnaca International', city: 'Larnaca', country: 'Cipro', lat: 34.8751, lon: 33.6249, elevationFt: 8 },

  // NORD EUROPA
  { icao: 'ENGM', iata: 'OSL', name: 'Gardermoen', city: 'Oslo', country: 'Norvegia', lat: 60.1975, lon: 11.1004, elevationFt: 681 },
  { icao: 'ESSA', iata: 'ARN', name: 'Arlanda', city: 'Stoccolma', country: 'Svezia', lat: 59.6498, lon: 17.9238, elevationFt: 137 },
  { icao: 'EKCH', iata: 'CPH', name: 'Kastrup', city: 'Copenaghen', country: 'Danimarca', lat: 55.6180, lon: 12.6508, elevationFt: 17 },
  { icao: 'EFHK', iata: 'HEL', name: 'Vantaa', city: 'Helsinki', country: 'Finlandia', lat: 60.3172, lon: 24.9633, elevationFt: 179 },
  { icao: 'BIRK', iata: 'KEF', name: 'Keflavik International', city: 'Reykjavik', country: 'Islanda', lat: 63.9850, lon: -22.6056, elevationFt: 171 },

  // EST & CENTRO EUROPA
  { icao: 'EPWA', iata: 'WAW', name: 'Chopin', city: 'Varsavia', country: 'Polonia', lat: 52.1657, lon: 20.9671, elevationFt: 362 },
  { icao: 'EPKK', iata: 'KRK', name: 'John Paul II', city: 'Cracovia', country: 'Polonia', lat: 50.0777, lon: 19.7848, elevationFt: 791 },
  { icao: 'LKPR', iata: 'PRG', name: 'Václav Havel', city: 'Praga', country: 'Repubblica Ceca', lat: 50.1008, lon: 14.2600, elevationFt: 1247 },
  { icao: 'LHBP', iata: 'BUD', name: 'Ferenc Liszt', city: 'Budapest', country: 'Ungheria', lat: 47.4369, lon: 19.2556, elevationFt: 495 },
  { icao: 'LROP', iata: 'OTP', name: 'Henri Coandă', city: 'Bucarest', country: 'Romania', lat: 44.5711, lon: 26.0850, elevationFt: 314 },
  { icao: 'LBSF', iata: 'SOF', name: 'Sofia Airport', city: 'Sofia', country: 'Bulgaria', lat: 42.6951, lon: 23.4061, elevationFt: 1742 },
  { icao: 'LDZA', iata: 'ZAG', name: 'Franjo Tuđman', city: 'Zagabria', country: 'Croazia', lat: 45.7429, lon: 16.0688, elevationFt: 354 },
  { icao: 'LDDU', iata: 'DBV', name: 'Dubrovnik Airport', city: 'Dubrovnik', country: 'Croazia', lat: 42.5614, lon: 18.2682, elevationFt: 528 },
  { icao: 'LTFM', iata: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turchia', lat: 41.2753, lon: 28.7519, elevationFt: 325 },
];

export function findAirportByCode(code: string): Airport | undefined {
  const upper = code.trim().toUpperCase();
  return EUROPEAN_AIRPORTS.find(a => a.iata === upper || a.icao === upper);
}
