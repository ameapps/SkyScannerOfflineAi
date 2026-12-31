import { FlightRoute } from '../types';
import { findAirportByCode } from './airportsData';

export const INITIAL_PRESET_ROUTES: FlightRoute[] = [
  {
    id: 'route_mxp2_ath',
    name: 'Milano Malpensa T2 (MXP) ➔ Atene Venizelos (ATH)',
    flightNumber: 'U2 2631',
    airline: 'easyJet',
    departure: {
      icao: 'LIMC',
      iata: 'MXP',
      name: 'Malpensa Terminal 2',
      city: 'Milano',
      country: 'Italia',
      lat: 45.6420,
      lon: 8.7230,
      elevationFt: 768
    },
    destination: findAirportByCode('ATH')!,
    scheduledDurationMinutes: 150, // 2h 30m
    cruisingAltitudeFt: 37000,
    notes: 'Rotta diretta da Malpensa T2 ad Atene Venizelos: sorvolo Pianura Padana, costa Adriatica, Mar Ionio, Golfo di Patrasso e penisola dell\'Attica.',
    createdAt: Date.now(),
    isCustom: false
  },
  {
    id: 'route_ath_mxp2',
    name: 'Atene Venizelos (ATH) ➔ Milano Malpensa T2 (MXP)',
    flightNumber: 'U2 2632',
    airline: 'easyJet',
    departure: findAirportByCode('ATH')!,
    destination: {
      icao: 'LIMC',
      iata: 'MXP',
      name: 'Malpensa Terminal 2',
      city: 'Milano',
      country: 'Italia',
      lat: 45.6420,
      lon: 8.7230,
      elevationFt: 768
    },
    scheduledDurationMinutes: 155, // 2h 35m
    cruisingAltitudeFt: 38000,
    notes: 'Rotta di rientro da Atene Venizelos a Malpensa T2: decollo dall\'Attica, sorvolo Golfo di Corinto, Mar Ionio, costa Adriatica, Pianura Padana e avvicinamento a Malpensa.',
    createdAt: Date.now() - 500000,
    isCustom: false
  },
  {
    id: 'route_fco_lhr',
    name: 'Roma (FCO) ➔ Londra Heathrow (LHR)',
    flightNumber: 'AZ 204',
    airline: 'ITA Airways',
    departure: findAirportByCode('FCO')!,
    destination: findAirportByCode('LHR')!,
    scheduledDurationMinutes: 155, // 2h 35m
    cruisingAltitudeFt: 36000,
    notes: 'Rotta classica transalpina attraverso Svizzera, Francia settentrionale e Canale della Manica.',
    createdAt: Date.now() - 10000000,
    isCustom: false
  },
  {
    id: 'route_mxp_cdg',
    name: 'Milano Malpensa (MXP) ➔ Parigi CDG (LFPG)',
    flightNumber: 'AF 1731',
    airline: 'Air France',
    departure: findAirportByCode('MXP')!,
    destination: findAirportByCode('CDG')!,
    scheduledDurationMinutes: 90, // 1h 30m
    cruisingAltitudeFt: 32000,
    notes: 'Sorvolo scenografico delle Alpi Occidentali (Monte Bianco/Svizzera) e Borgogna.',
    createdAt: Date.now() - 9000000,
    isCustom: false
  },
  {
    id: 'route_fco_bcn',
    name: 'Roma Fiumicino (FCO) ➔ Barcellona El Prat (BCN)',
    flightNumber: 'VY 6101',
    airline: 'Vueling',
    departure: findAirportByCode('FCO')!,
    destination: findAirportByCode('BCN')!,
    scheduledDurationMinutes: 110, // 1h 50m
    cruisingAltitudeFt: 34000,
    notes: 'Traversata marittima sopra il Mar Tirreno, coste della Corsica settentrionale e Mar Balearico.',
    createdAt: Date.now() - 8000000,
    isCustom: false
  },
  {
    id: 'route_fra_mad',
    name: 'Francoforte (FRA) ➔ Madrid Barajas (MAD)',
    flightNumber: 'LH 1114',
    airline: 'Lufthansa',
    departure: findAirportByCode('FRA')!,
    destination: findAirportByCode('MAD')!,
    scheduledDurationMinutes: 160, // 2h 40m
    cruisingAltitudeFt: 37000,
    notes: 'Traversata continentale attraverso la Francia centro-meridionale e la catena dei Pirenei.',
    createdAt: Date.now() - 7000000,
    isCustom: false
  },
  {
    id: 'route_ams_fco',
    name: 'Amsterdam Schiphol (AMS) ➔ Roma FCO',
    flightNumber: 'KL 1603',
    airline: 'KLM',
    departure: findAirportByCode('AMS')!,
    destination: findAirportByCode('FCO')!,
    scheduledDurationMinutes: 135, // 2h 15m
    cruisingAltitudeFt: 35000,
    notes: 'Discesa lungo Reno, Germania meridionale, Alpi austriache/italiane e Appennino.',
    createdAt: Date.now() - 6000000,
    isCustom: false
  },
  {
    id: 'route_lhr_ath',
    name: 'Londra Heathrow (LHR) ➔ Atene Venizelos (ATH)',
    flightNumber: 'BA 632',
    airline: 'British Airways',
    departure: findAirportByCode('LHR')!,
    destination: findAirportByCode('ATH')!,
    scheduledDurationMinutes: 225, // 3h 45m
    cruisingAltitudeFt: 39000,
    notes: 'Lungo raggio europeo attraverso Alpi, Mare Adriatico e Mar Ionio verso la Grecia.',
    createdAt: Date.now() - 5000000,
    isCustom: false
  },
  {
    id: 'route_fco_cta',
    name: 'Roma Fiumicino (FCO) ➔ Catania Fontanarossa (CTA)',
    flightNumber: 'AZ 1723',
    airline: 'ITA Airways',
    departure: findAirportByCode('FCO')!,
    destination: findAirportByCode('CTA')!,
    scheduledDurationMinutes: 80, // 1h 20m
    cruisingAltitudeFt: 28000,
    notes: 'Volo nazionale costiero lungo il Mar Tirreno con vista su Golfo di Napoli, Stromboli ed Etna.',
    createdAt: Date.now() - 4000000,
    isCustom: false
  },
  {
    id: 'route_bgy_stn',
    name: 'Milano Bergamo (BGY) ➔ Londra Stansted (STN)',
    flightNumber: 'FR 4192',
    airline: 'Ryanair',
    departure: findAirportByCode('BGY')!,
    destination: findAirportByCode('STN')!,
    scheduledDurationMinutes: 120, // 2h 00m
    cruisingAltitudeFt: 36000,
    notes: 'Valico delle Alpi svizzere, sorvolo Francia orientale, Reims e Canale della Manica.',
    createdAt: Date.now() - 3000000,
    isCustom: false
  },
  {
    id: 'route_zrh_arn',
    name: 'Zurigo (ZRH) ➔ Stoccolma Arlanda (ARN)',
    flightNumber: 'LX 1250',
    airline: 'Swiss',
    departure: findAirportByCode('ZRH')!,
    destination: findAirportByCode('ARN')!,
    scheduledDurationMinutes: 145, // 2h 25m
    cruisingAltitudeFt: 38000,
    notes: 'Rotta verso il Nord attraverso Germania, Mar Baltico e coste svedesi.',
    createdAt: Date.now() - 2000000,
    isCustom: false
  },
  {
    id: 'route_muc_pmi',
    name: 'Monaco (MUC) ➔ Palma di Maiorca (PMI)',
    flightNumber: 'LH 1820',
    airline: 'Lufthansa',
    departure: findAirportByCode('MUC')!,
    destination: findAirportByCode('PMI')!,
    scheduledDurationMinutes: 130, // 2h 10m
    cruisingAltitudeFt: 34000,
    notes: 'Sorvolo Alpi svizzere, Costa Azzurra e Mediterraneo verso le Isole Baleari.',
    createdAt: Date.now() - 1000000,
    isCustom: false
  }
];
