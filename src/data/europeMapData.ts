export interface GeoPolygon {
  id: string;
  name: string;
  type: 'country' | 'island' | 'mountain' | 'lake' | 'river' | 'fir';
  coordinates: [number, number][]; // [lon, lat]
}

export interface CityLabel {
  name: string;
  lat: number;
  lon: number;
  importance: 1 | 2 | 3;
  country?: string;
}

export interface NavWaypoint {
  id: string;
  name: string;
  type: 'VOR' | 'NDB' | 'FIX';
  lat: number;
  lon: number;
  frequency?: string;
}

// Complete 100% self-contained Offline European Coastlines, Countries, Islands, Lakes, and Mountain Relieves
export const EUROPE_LANDMASSES: GeoPolygon[] = [
  // 1. ITALIA PENISOLA & DETTAGLI REGIONALI
  {
    id: 'it_main',
    name: 'Italia Peninsulare',
    type: 'country',
    coordinates: [
      // Liguria & Alto Tirreno
      [7.5, 43.8], [7.9, 43.9], [8.5, 44.3], [8.9, 44.4], [9.3, 44.3], [9.9, 44.1], [10.2, 43.8],
      // Toscana e Lazio
      [10.4, 43.4], [10.5, 42.9], [11.1, 42.4], [11.8, 42.2], [12.2, 41.8], [12.6, 41.5], [13.1, 41.2],
      // Campania e Golfo di Napoli
      [13.8, 41.0], [14.1, 40.8], [14.4, 40.6], [14.9, 40.0],
      // Calabria Tirrenica
      [15.4, 39.7], [15.8, 39.0], [15.8, 38.2], [15.6, 37.9],
      // Calabria Jonica e Salento
      [16.1, 38.0], [16.6, 38.9], [17.1, 39.6], [16.8, 40.2], [17.3, 40.4], [17.9, 40.4],
      [18.5, 39.8], [18.4, 40.2], [18.0, 40.6], [17.4, 41.0], [16.8, 41.3],
      // Adriatico: Puglia, Gargano, Marche, Romagna, Veneto, Friuli
      [16.1, 41.8], [15.8, 41.9], [15.2, 42.0], [14.3, 42.4], [13.9, 42.9], [13.0, 43.6],
      [12.6, 44.1], [12.3, 44.7], [12.3, 45.3], [12.6, 45.6], [13.5, 45.7], [13.8, 45.7],
      // Arco Alpino Italiano (Confine Nord)
      [13.6, 46.5], [12.4, 46.7], [11.5, 47.0], [10.5, 46.9], [9.5, 46.5], [8.5, 46.2],
      [7.9, 45.9], [6.8, 45.8], [6.9, 45.1], [7.0, 44.2], [7.5, 43.8]
    ]
  },

  // 2. SICILIA
  {
    id: 'it_sicily',
    name: 'Sicilia',
    type: 'island',
    coordinates: [
      [12.5, 37.8], [13.3, 38.2], [14.2, 38.1], [15.1, 38.3], [15.6, 38.3], [15.3, 37.5],
      [15.2, 36.7], [14.3, 36.9], [13.4, 37.2], [12.4, 37.6], [12.5, 37.8]
    ]
  },

  // 3. SARDEGNA
  {
    id: 'it_sardinia',
    name: 'Sardegna',
    type: 'island',
    coordinates: [
      [8.2, 40.9], [9.3, 41.2], [9.6, 40.9], [9.7, 39.8], [9.5, 39.1], [9.0, 38.9],
      [8.4, 39.1], [8.3, 40.0], [8.2, 40.9]
    ]
  },

  // 4. CORSICA
  {
    id: 'fr_corsica',
    name: 'Corsica',
    type: 'island',
    coordinates: [
      [9.4, 43.0], [9.5, 42.0], [9.3, 41.4], [8.8, 41.6], [8.6, 42.4], [9.4, 43.0]
    ]
  },

  // 5. GRECIA CONTINENTALE & PELOPONNESO (Cruciale per rotta MXP-ATH)
  {
    id: 'gr_main',
    name: 'Grecia Continentale e Peloponneso',
    type: 'country',
    coordinates: [
      // Costa Ionica greca
      [19.9, 39.7], [20.2, 39.4], [20.8, 39.0], [21.0, 38.8], [21.4, 38.3],
      // Golfo di Patrasso & Peloponneso Ovest
      [21.3, 38.0], [21.6, 37.4], [21.7, 36.8], [22.0, 36.5], [22.5, 36.4],
      // Peloponneso Est & Golfo Saronico (Atene)
      [23.0, 36.5], [23.1, 37.0], [23.3, 37.4], [23.6, 37.8], [23.9, 37.9], [24.0, 38.2],
      // Eubea e Grecia Centrale
      [24.0, 38.5], [23.5, 39.3], [22.9, 39.8], [22.6, 40.5],
      // Macedonia & Tracia
      [23.0, 40.6], [23.8, 40.6], [24.5, 40.8], [25.5, 40.8], [26.0, 40.8],
      // Confine Nord Grecia (Bulgaria/Macedonia del Nord/Albania)
      [26.3, 41.7], [24.5, 41.5], [23.0, 41.3], [21.5, 41.0], [20.8, 40.5], [20.0, 40.0], [19.9, 39.7]
    ]
  },

  // 6. ISOLE IONIE (Sotto la rotta Malpensa-Atene)
  {
    id: 'gr_corfu',
    name: 'Corfù (Kerkyra)',
    type: 'island',
    coordinates: [
      [19.7, 39.8], [19.9, 39.8], [20.0, 39.5], [19.8, 39.4], [19.7, 39.8]
    ]
  },
  {
    id: 'gr_lefkada_kefalonia',
    name: 'Cefalonia e Zante (Zacinto)',
    type: 'island',
    coordinates: [
      [20.4, 38.4], [20.7, 38.3], [20.8, 37.9], [20.6, 37.7], [20.4, 38.0], [20.4, 38.4]
    ]
  },

  // 7. ISOLE CICLADI & EGEO (Atene, Mykonos, Santorini)
  {
    id: 'gr_cyclades',
    name: 'Isole Cicladi (Mykonos, Naxos, Paros, Santorini)',
    type: 'island',
    coordinates: [
      [24.9, 37.5], [25.5, 37.5], [25.6, 37.1], [25.4, 36.4], [24.8, 36.7], [24.4, 37.1], [24.9, 37.5]
    ]
  },

  // 8. CRETA
  {
    id: 'gr_crete',
    name: 'Creta',
    type: 'island',
    coordinates: [
      [23.5, 35.5], [24.2, 35.4], [25.0, 35.4], [26.3, 35.2], [25.8, 35.0], [24.8, 35.0], [23.7, 35.2], [23.5, 35.5]
    ]
  },

  // 9. RODI & DODECANESO
  {
    id: 'gr_rhodes',
    name: 'Rodi',
    type: 'island',
    coordinates: [
      [27.7, 36.2], [28.2, 36.5], [28.1, 35.9], [27.7, 36.0], [27.7, 36.2]
    ]
  },

  // 10. ALBANIA & COSTA ADRIATICA DEI BALCANI (Sorvolata nella rotta MXP-ATH)
  {
    id: 'balkans_adriatic',
    name: 'Costa Adriatica Balcanica (Croazia, Montenegro, Albania)',
    type: 'country',
    coordinates: [
      [13.8, 45.7], [14.5, 45.3], [15.2, 44.5], [16.0, 43.5], [17.5, 43.0], [18.2, 42.6],
      [19.0, 42.0], [19.5, 41.5], [19.4, 40.5], [19.9, 39.7],
      // Entroterra Balcanico
      [20.5, 40.2], [21.0, 41.0], [21.5, 42.5], [20.5, 43.8], [18.5, 44.5], [16.5, 45.8], [14.5, 46.0], [13.8, 45.7]
    ]
  },

  // 11. FRANCIA
  {
    id: 'fr_main',
    name: 'Francia Continentale',
    type: 'country',
    coordinates: [
      [2.5, 51.1], [3.2, 50.4], [4.3, 49.9], [5.9, 49.5], [7.6, 49.0], [7.5, 48.0], [7.5, 47.6], [6.0, 46.2],
      [6.8, 45.8], [7.0, 44.2], [7.5, 43.8], [6.5, 43.1], [5.3, 43.2], [4.3, 43.5], [3.1, 42.4], [2.0, 42.4],
      [0.0, 42.7], [-1.8, 43.4], [-1.2, 44.6], [-1.2, 46.1], [-2.5, 47.2], [-4.5, 48.3], [-3.0, 48.8], [-1.6, 49.6],
      [-0.1, 49.3], [1.3, 50.1], [1.6, 50.9], [2.5, 51.1]
    ]
  },

  // 12. SPAGNA E PORTOGALLO (PENISOLA IBERICA)
  {
    id: 'es_pt_main',
    name: 'Spagna e Portogallo',
    type: 'country',
    coordinates: [
      [3.1, 42.4], [0.5, 40.8], [-0.3, 39.5], [0.2, 38.6], [-0.7, 37.6], [-2.0, 36.7], [-5.4, 36.0], [-6.2, 36.5],
      [-7.4, 37.2], [-8.9, 37.0], [-9.5, 38.8], [-9.0, 39.4], [-8.9, 41.8], [-9.0, 43.0], [-8.0, 43.7], [-5.7, 43.6],
      [-2.0, 43.4], [-1.8, 43.4], [0.0, 42.7], [2.0, 42.4], [3.1, 42.4]
    ]
  },

  // 13. ISOLE BALEARI
  {
    id: 'es_balearics',
    name: 'Baleari (Maiorca/Ibiza/Minorca)',
    type: 'island',
    coordinates: [
      [1.4, 39.0], [2.4, 39.5], [3.4, 39.8], [4.2, 40.0], [4.3, 39.8], [3.1, 39.2], [1.4, 38.8], [1.4, 39.0]
    ]
  },

  // 14. SVIZZERA & AUSTRIA (ALPINE CENTRAL CORRIDOR)
  {
    id: 'ch_at_main',
    name: 'Svizzera e Austria',
    type: 'country',
    coordinates: [
      [6.0, 46.2], [7.5, 47.6], [8.6, 47.6], [10.5, 47.5], [13.0, 47.6], [15.0, 48.7], [17.0, 48.0], [16.5, 46.5],
      [13.6, 46.5], [12.4, 46.7], [11.5, 47.0], [10.5, 46.9], [9.5, 46.5], [8.5, 46.2], [6.8, 45.8], [6.0, 46.2]
    ]
  },

  // 15. GERMANIA
  {
    id: 'de_main',
    name: 'Germania',
    type: 'country',
    coordinates: [
      [8.6, 54.9], [9.9, 54.8], [11.0, 54.0], [13.7, 54.2], [14.2, 53.6], [14.7, 52.0], [15.0, 51.0], [12.1, 50.3],
      [13.0, 48.8], [13.0, 47.6], [10.5, 47.5], [8.6, 47.6], [7.5, 47.6], [7.6, 49.0], [6.0, 50.3], [6.0, 51.8],
      [7.1, 53.3], [8.6, 53.9], [8.6, 54.9]
    ]
  },

  // 16. REGNO UNITO (GRAN BRETAGNA)
  {
    id: 'uk_main',
    name: 'Gran Bretagna',
    type: 'island',
    coordinates: [
      [1.7, 52.5], [0.2, 51.5], [1.4, 51.2], [0.6, 50.8], [-1.9, 50.6], [-5.2, 50.0], [-4.6, 51.2], [-3.1, 51.5],
      [-5.3, 51.7], [-4.1, 52.8], [-3.0, 53.4], [-3.2, 54.8], [-4.9, 55.4], [-5.8, 56.4], [-5.0, 58.6], [-3.1, 58.6],
      [-1.8, 57.6], [-2.1, 56.5], [-3.0, 55.9], [-1.2, 54.5], [0.3, 53.5], [1.7, 52.5]
    ]
  },

  // 17. IRLANDA
  {
    id: 'ie_main',
    name: 'Irlanda',
    type: 'island',
    coordinates: [
      [-6.0, 53.4], [-6.0, 52.2], [-7.5, 51.4], [-9.9, 51.5], [-10.4, 52.0], [-9.5, 53.0], [-10.0, 54.3],
      [-7.5, 55.3], [-5.6, 54.6], [-6.0, 53.4]
    ]
  },

  // 18. BENELUX (OLANDA E BELGIO)
  {
    id: 'benelux',
    name: 'Olanda e Belgio',
    type: 'country',
    coordinates: [
      [2.5, 51.1], [3.4, 51.4], [4.1, 51.7], [4.6, 52.5], [5.0, 53.0], [7.1, 53.3], [6.0, 51.8], [6.0, 50.3],
      [5.9, 49.5], [4.3, 49.9], [3.2, 50.4], [2.5, 51.1]
    ]
  },

  // 19. SCANDINAVIA & BALTICO
  {
    id: 'scandinavia',
    name: 'Scandinavia e Danimarca',
    type: 'country',
    coordinates: [
      [8.0, 58.0], [5.0, 60.0], [5.0, 62.0], [10.0, 65.0], [15.0, 68.0], [24.0, 70.0], [30.0, 69.5],
      [28.0, 65.0], [23.0, 65.0], [19.0, 63.5], [18.0, 59.5], [16.0, 56.0], [13.0, 55.4], [11.0, 58.0],
      [10.5, 59.5], [8.0, 58.0]
    ]
  },

  // 20. EUROPA CENTRO-ORIENTALE & BALCANI
  {
    id: 'ee_main',
    name: 'Europa Centro-Orientale',
    type: 'country',
    coordinates: [
      [14.2, 53.6], [17.5, 54.8], [19.5, 54.4], [23.0, 54.0], [24.0, 52.0], [24.0, 48.0], [28.0, 48.0],
      [29.5, 45.5], [28.6, 44.0], [27.9, 43.0], [26.0, 40.8], [23.8, 40.6], [21.0, 41.0], [19.5, 42.0],
      [18.0, 43.0], [16.0, 45.0], [13.8, 45.8], [15.0, 48.7], [15.0, 51.0], [14.2, 53.6]
    ]
  },

  // 21. TURCHIA EUROPEA & MAR DI MARMARA
  {
    id: 'tr_europe',
    name: 'Tracia / Istanbul',
    type: 'country',
    coordinates: [
      [26.0, 40.8], [27.0, 41.9], [28.0, 41.5], [29.1, 41.2], [28.9, 41.0], [27.5, 40.9], [26.5, 40.5], [26.0, 40.8]
    ]
  },

  // 22. CIPRO & MALTA
  {
    id: 'cy_main',
    name: 'Cipro',
    type: 'island',
    coordinates: [
      [32.3, 34.8], [33.8, 35.1], [34.5, 35.6], [33.9, 34.9], [33.0, 34.6], [32.3, 34.8]
    ]
  },
  {
    id: 'mlt_main',
    name: 'Malta',
    type: 'island',
    coordinates: [
      [14.3, 35.9], [14.5, 35.9], [14.5, 35.8], [14.3, 35.8], [14.3, 35.9]
    ]
  },

  // --- RILIEVI TOPOGRAFICI 3D OFFLINE (CATENE MONTUOSE) ---
  {
    id: 'alps_chain',
    name: 'Catena Alpina (Alpi)',
    type: 'mountain',
    coordinates: [
      [6.5, 45.0], [6.8, 45.8], [7.5, 46.0], [8.5, 46.5], [10.5, 47.1], [12.5, 47.3], [14.0, 46.8], [14.5, 46.2],
      [13.2, 46.2], [11.0, 46.0], [9.8, 45.8], [8.0, 45.3], [7.0, 44.5], [6.5, 45.0]
    ]
  },
  {
    id: 'apennines_chain',
    name: 'Dorsale Appenninica',
    type: 'mountain',
    coordinates: [
      [9.5, 44.5], [10.8, 44.2], [11.8, 43.8], [12.8, 43.2], [13.5, 42.6], [14.2, 41.8], [15.2, 41.0], [15.8, 39.5],
      [16.2, 38.5], [15.8, 38.3], [15.2, 39.4], [14.5, 40.8], [13.2, 42.0], [12.2, 43.0], [11.0, 43.7], [9.5, 44.5]
    ]
  },
  {
    id: 'pindus_chain',
    name: 'Monti del Pindo (Grecia)',
    type: 'mountain',
    coordinates: [
      [20.6, 40.4], [21.3, 40.0], [21.8, 39.2], [22.2, 38.6], [21.8, 38.3], [21.2, 39.0], [20.7, 39.8], [20.6, 40.4]
    ]
  },
  {
    id: 'pyrenees_chain',
    name: 'Pirenei',
    type: 'mountain',
    coordinates: [
      [-1.5, 43.2], [0.0, 42.8], [1.5, 42.6], [2.8, 42.4], [2.6, 42.2], [1.2, 42.4], [-0.2, 42.6], [-1.5, 43.2]
    ]
  },

  // --- GRANDI LAGHI EUROPEI OFFLINE ---
  {
    id: 'lake_maggiore_como_garda',
    name: 'Laghi Prealpini (Maggiore, Como, Garda)',
    type: 'lake',
    coordinates: [
      [8.55, 45.9], [8.65, 46.0], [8.60, 45.8], [9.25, 45.95], [9.30, 46.1], [10.6, 45.6], [10.75, 45.8], [10.6, 45.4], [8.55, 45.9]
    ]
  },
  {
    id: 'lake_geneva',
    name: 'Lago di Ginevra (Léman)',
    type: 'lake',
    coordinates: [
      [6.15, 46.20], [6.50, 46.50], [6.85, 46.40], [6.60, 46.35], [6.15, 46.20]
    ]
  }
];

// Major European cities for in-flight contextual awareness
export const EUROPE_CITIES: CityLabel[] = [
  { name: 'Roma', lat: 41.9028, lon: 12.4964, importance: 1, country: 'Italia' },
  { name: 'Milano', lat: 45.4642, lon: 9.1900, importance: 1, country: 'Italia' },
  { name: 'Atene', lat: 37.9838, lon: 23.7275, importance: 1, country: 'Grecia' },
  { name: 'Parigi', lat: 48.8566, lon: 2.3522, importance: 1, country: 'Francia' },
  { name: 'Londra', lat: 51.5074, lon: -0.1278, importance: 1, country: 'Regno Unito' },
  { name: 'Berlino', lat: 52.5200, lon: 13.4050, importance: 1, country: 'Germania' },
  { name: 'Madrid', lat: 40.4168, lon: -3.7038, importance: 1, country: 'Spagna' },
  { name: 'Barcellona', lat: 41.3879, lon: 2.1699, importance: 1, country: 'Spagna' },
  { name: 'Francoforte', lat: 50.1109, lon: 8.6821, importance: 1, country: 'Germania' },
  { name: 'Monaco', lat: 48.1351, lon: 11.5820, importance: 1, country: 'Germania' },
  { name: 'Amsterdam', lat: 52.3676, lon: 4.9041, importance: 1, country: 'Paesi Bassi' },
  { name: 'Bruxelles', lat: 50.8503, lon: 4.3517, importance: 1, country: 'Belgio' },
  { name: 'Zurigo', lat: 47.3769, lon: 8.5417, importance: 1, country: 'Svizzera' },
  { name: 'Ginevra', lat: 46.2044, lon: 6.1432, importance: 2, country: 'Svizzera' },
  { name: 'Vienna', lat: 48.2082, lon: 16.3738, importance: 1, country: 'Austria' },
  { name: 'Salonicco', lat: 40.6401, lon: 22.9444, importance: 2, country: 'Grecia' },
  { name: 'Patrasso', lat: 38.2466, lon: 21.7346, importance: 2, country: 'Grecia' },
  { name: 'Corfù', lat: 39.6243, lon: 19.9217, importance: 2, country: 'Grecia' },
  { name: 'Heraklion', lat: 35.3387, lon: 25.1442, importance: 2, country: 'Grecia' },
  { name: 'Lisbona', lat: 38.7223, lon: -9.1393, importance: 1, country: 'Portogallo' },
  { name: 'Dublino', lat: 53.3498, lon: -6.2603, importance: 1, country: 'Irlanda' },
  { name: 'Bari', lat: 41.1171, lon: 16.8719, importance: 2, country: 'Italia' },
  { name: 'Brindisi', lat: 40.6327, lon: 17.9418, importance: 2, country: 'Italia' },
  { name: 'Ancona', lat: 43.6158, lon: 13.5189, importance: 2, country: 'Italia' },
  { name: 'Pescara', lat: 42.4618, lon: 14.2144, importance: 2, country: 'Italia' },
  { name: 'Napoli', lat: 40.8518, lon: 14.2681, importance: 2, country: 'Italia' },
  { name: 'Torino', lat: 45.0703, lon: 7.6869, importance: 2, country: 'Italia' },
  { name: 'Venezia', lat: 45.4408, lon: 12.3155, importance: 2, country: 'Italia' },
  { name: 'Firenze', lat: 43.7696, lon: 11.2558, importance: 2, country: 'Italia' },
  { name: 'Bologna', lat: 44.4949, lon: 11.3426, importance: 2, country: 'Italia' },
  { name: 'Catania', lat: 37.5079, lon: 15.0830, importance: 2, country: 'Italia' },
  { name: 'Palermo', lat: 38.1157, lon: 13.3615, importance: 2, country: 'Italia' },
  { name: 'Cagliari', lat: 39.2238, lon: 9.1217, importance: 2, country: 'Italia' },
  { name: 'Nizza', lat: 43.7102, lon: 7.2620, importance: 2, country: 'Francia' },
  { name: 'Lione', lat: 45.7640, lon: 4.8357, importance: 2, country: 'Francia' },
  { name: 'Marsiglia', lat: 43.2965, lon: 5.3698, importance: 2, country: 'Francia' },
  { name: 'Tirana', lat: 41.3275, lon: 19.8187, importance: 2, country: 'Albania' },
  { name: 'Dubrovnik', lat: 42.6507, lon: 18.0944, importance: 2, country: 'Croazia' },
  { name: 'Spalato (Split)', lat: 43.5081, lon: 16.4402, importance: 2, country: 'Croazia' },
  { name: 'Zagabria', lat: 45.8150, lon: 15.9819, importance: 2, country: 'Croazia' },
  { name: 'Praga', lat: 50.0755, lon: 14.4378, importance: 2, country: 'Repubblica Ceca' },
  { name: 'Varsavia', lat: 52.2297, lon: 21.0122, importance: 2, country: 'Polonia' },
  { name: 'Budapest', lat: 47.4979, lon: 19.0402, importance: 2, country: 'Ungheria' },
  { name: 'Bucarest', lat: 44.4268, lon: 26.1025, importance: 2, country: 'Romania' },
  { name: 'Sofia', lat: 42.6977, lon: 23.3219, importance: 2, country: 'Bulgaria' },
  { name: 'Istanbul', lat: 41.0082, lon: 28.9784, importance: 1, country: 'Turchia' },
  { name: 'Copenaghen', lat: 55.6761, lon: 12.5683, importance: 2, country: 'Danimarca' },
  { name: 'Stoccolma', lat: 59.3293, lon: 18.0686, importance: 2, country: 'Svezia' },
  { name: 'Oslo', lat: 59.9139, lon: 10.7522, importance: 2, country: 'Norvegia' },
  { name: 'Helsinki', lat: 60.1699, lon: 24.9384, importance: 2, country: 'Finlandia' },
  { name: 'La Valletta', lat: 35.8989, lon: 14.5146, importance: 2, country: 'Malta' }
];

// Offline Radio-Navigation Aids & Aviation Waypoints (VORs along European trunk routes)
export const EUROPE_NAVAIDS: NavWaypoint[] = [
  { id: 'SRN', name: 'SARONNO VOR', type: 'VOR', lat: 45.6172, lon: 8.9958, frequency: '113.70' },
  { id: 'TZO', name: 'TREZZO VOR', type: 'VOR', lat: 45.6133, lon: 9.5333, frequency: '110.80' },
  { id: 'CHI', name: 'CHIOGGIA VOR', type: 'VOR', lat: 45.0717, lon: 12.2783, frequency: '114.10' },
  { id: 'ANC', name: 'ANCONA VOR', type: 'VOR', lat: 43.6167, lon: 13.3600, frequency: '111.40' },
  { id: 'VIE', name: 'VIESTE VOR', type: 'VOR', lat: 41.8833, lon: 16.1833, frequency: '112.50' },
  { id: 'BRD', name: 'BRINDISI VOR', type: 'VOR', lat: 40.6583, lon: 17.9500, frequency: '114.80' },
  { id: 'KRK', name: 'KERKYRA VOR', type: 'VOR', lat: 39.6017, lon: 19.9117, frequency: '117.70' },
  { id: 'ARA', name: 'ARAXOS VOR', type: 'VOR', lat: 38.1633, lon: 21.4250, frequency: '112.10' },
  { id: 'ATN', name: 'ATHENS VOR', type: 'VOR', lat: 37.9317, lon: 23.9450, frequency: '114.40' },
  { id: 'OST', name: 'OSTIA VOR', type: 'VOR', lat: 41.7450, lon: 12.3083, frequency: '114.90' },
  { id: 'BLQ', name: 'BOLOGNA VOR', type: 'VOR', lat: 44.5317, lon: 11.2933, frequency: '115.20' },
  { id: 'RLP', name: 'ROLLAMPONT VOR', type: 'VOR', lat: 47.9867, lon: 5.3400, frequency: '115.40' },
  { id: 'DET', name: 'DETLING VOR', type: 'VOR', lat: 51.3033, lon: 0.6033, frequency: '117.30' },
  { id: 'DUE', name: 'DUESSELDORF VOR', type: 'VOR', lat: 51.3283, lon: 6.8617, frequency: '115.15' },
  { id: 'BCN', name: 'BARCELONA VOR', type: 'VOR', lat: 41.3067, lon: 2.1067, frequency: '116.70' },
  { id: 'CRA', name: 'CRETA VOR', type: 'VOR', lat: 35.3417, lon: 25.1767, frequency: '114.70' }
];
