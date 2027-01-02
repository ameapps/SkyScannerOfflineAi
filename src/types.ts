export interface Airport {
  icao: string;
  iata: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  elevationFt?: number;
}

export interface FlightRoute {
  id: string;
  name: string;
  flightNumber?: string;
  airline?: string;
  departure: Airport;
  destination: Airport;
  scheduledDurationMinutes: number; // Stima iniziale per completamento volo
  cruisingAltitudeFt?: number;
  notes?: string;
  createdAt: number;
  isCustom?: boolean;
}

export interface GPSLocation {
  lat: number;
  lon: number;
  altitudeMeters: number | null; // from GPS
  speedKmh: number | null; // from GPS or delta
  heading: number | null; // 0-360 degrees
  accuracy: number | null; // meters
  timestamp: number;
}

export interface FlightTelemetry {
  distanceCoveredKm: number;
  distanceRemainingKm: number;
  totalRouteDistanceKm: number;
  progressPercent: number; // 0 - 100
  averageSpeedKmh: number; // computed from departure to current point / elapsed time
  instantSpeedKmh: number; // current GPS ground speed
  remainingTimeMinutes: number; // ETE (tempo stimato rimanente)
  remainingTimeFormatted: string; // e.g. "1h 24m"
  elapsedMinutes: number;
  elapsedTimeFormatted: string;
  estimatedArrivalTime: Date | null; // ETA
  etaFormatted: string; // e.g. "15:42"
  crossTrackErrorKm: number; // km off the Great Circle corridor
  altitudeFt: number;
  altitudeMeters: number;
  verticalSpeedFpm: number; // feet per minute climb/descent
  headingDeg: number;
  flightPhase: 'gate' | 'takeoff' | 'climb' | 'cruise' | 'descent' | 'approach' | 'landed';
  currentTerritory?: string;
  isGpsActive: boolean;
}

export type UnitSystem = 'aviation' | 'metric' | 'imperial';

export type TileStyleId = 'carto-dark' | 'osm-standard' | 'carto-voyager' | 'vector-only';

export interface FlightSession {
  routeId: string;
  mode: 'real-gps' | 'simulation';
  flightStartTime: number;
  lastSavedAt: number;
  simProgress: number; // Currently displayed progress (0.0 to 1.0)
  realAnchorProgress?: number; // True anchored flight progress (0.0 to 1.0)
  realAnchorTimestamp?: number; // Wall-clock ms when realAnchorProgress was anchored
  isPreviewing?: boolean; // True when user moved slider away from real progress
  sliderHistory?: number[]; // Full Undo/Redo history list of slider positions
  sliderHistoryIndex?: number; // Current cursor index in sliderHistory
  isSimPaused: boolean;
  simSpeedMultiplier: number;
  autoGpsInSim?: boolean;
  lastLocation: GPSLocation | null;
  flightTrail: { lat: number; lon: number }[];
}

export interface AppSettings {
  unitSystem: UnitSystem;
  mapTheme: 'aero-dark' | 'aero-light' | 'radar' | 'topographic';
  mapTileStyle: TileStyleId;
  showAirports: boolean;
  showCities: boolean;
  showWaypoints: boolean;
  showRangeRings: boolean;
  showRealGpsModeButton: boolean;
  autoCenterOnAircraft: boolean;
  soundAlerts: boolean;
  simulationSpeed: number; // 1, 5, 10, 20, 50
}
