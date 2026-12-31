import { FlightRoute, GPSLocation, FlightTelemetry, UnitSystem } from '../types';

const EARTH_RADIUS_KM = 6371;

/**
 * Degrees to Radians
 */
export function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Radians to Degrees
 */
export function toDeg(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Great-circle distance between two coordinate pairs using Haversine formula (km)
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Initial bearing from point 1 to point 2 (0-360 degrees)
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const deltaLambda = toRad(lon2 - lon1);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const theta = Math.atan2(y, x);
  return (toDeg(theta) + 360) % 360;
}

/**
 * Calculate intermediate point along great-circle path for fraction f (0.0 to 1.0)
 */
export function interpolateGreatCirclePoint(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  fraction: number
): { lat: number; lon: number } {
  if (fraction <= 0) return { lat: lat1, lon: lon1 };
  if (fraction >= 1) return { lat: lat2, lon: lon2 };

  const phi1 = toRad(lat1);
  const lambda1 = toRad(lon1);
  const phi2 = toRad(lat2);
  const lambda2 = toRad(lon2);

  // Angular distance in radians
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.pow(Math.sin((phi1 - phi2) / 2), 2) +
          Math.cos(phi1) *
            Math.cos(phi2) *
            Math.pow(Math.sin((lambda1 - lambda2) / 2), 2)
      )
    );

  if (d === 0) return { lat: lat1, lon: lon1 };

  const a = Math.sin((1 - fraction) * d) / Math.sin(d);
  const b = Math.sin(fraction * d) / Math.sin(d);

  const x = a * Math.cos(phi1) * Math.cos(lambda1) + b * Math.cos(phi2) * Math.cos(lambda2);
  const y = a * Math.cos(phi1) * Math.sin(lambda1) + b * Math.cos(phi2) * Math.sin(lambda2);
  const z = a * Math.sin(phi1) + b * Math.sin(phi2);

  const phi = Math.atan2(z, Math.sqrt(x * x + y * y));
  const lambda = Math.atan2(y, x);

  return {
    lat: toDeg(phi),
    lon: toDeg(lambda)
  };
}

/**
 * Generate an array of points along the Great Circle route for rendering curved paths
 */
export function generateGreatCircleRoutePoints(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  numPoints: number = 50
): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= numPoints; i++) {
    const f = i / numPoints;
    const pt = interpolateGreatCirclePoint(lat1, lon1, lat2, lon2, f);
    points.push([pt.lon, pt.lat]);
  }
  return points;
}

/**
 * Project a current GPS position onto the route line to find the closest point and progress fraction
 */
export function projectPositionOnRoute(
  currentLat: number,
  currentLon: number,
  depLat: number,
  depLon: number,
  destLat: number,
  destLon: number
): {
  projectedFraction: number;
  projectedLat: number;
  projectedLon: number;
  crossTrackDistanceKm: number;
  distanceCoveredKm: number;
  distanceRemainingKm: number;
  totalDistanceKm: number;
} {
  const totalDistanceKm = calculateHaversineDistanceKm(depLat, depLon, destLat, destLon);
  if (totalDistanceKm === 0) {
    return {
      projectedFraction: 0,
      projectedLat: depLat,
      projectedLon: depLon,
      crossTrackDistanceKm: 0,
      distanceCoveredKm: 0,
      distanceRemainingKm: 0,
      totalDistanceKm: 0
    };
  }

  // Sample along path to find closest projection point (golden search / binary search refinement)
  let bestFraction = 0;
  let minDistance = Infinity;

  const samples = 100;
  for (let i = 0; i <= samples; i++) {
    const f = i / samples;
    const pt = interpolateGreatCirclePoint(depLat, depLon, destLat, destLon, f);
    const d = calculateHaversineDistanceKm(currentLat, currentLon, pt.lat, pt.lon);
    if (d < minDistance) {
      minDistance = d;
      bestFraction = f;
    }
  }

  // Refine around bestFraction with smaller steps
  const step = 1 / samples;
  const startF = Math.max(0, bestFraction - step);
  const endF = Math.min(1, bestFraction + step);
  for (let i = 0; i <= 20; i++) {
    const f = startF + ((endF - startF) * i) / 20;
    const pt = interpolateGreatCirclePoint(depLat, depLon, destLat, destLon, f);
    const d = calculateHaversineDistanceKm(currentLat, currentLon, pt.lat, pt.lon);
    if (d < minDistance) {
      minDistance = d;
      bestFraction = f;
    }
  }

  const projPt = interpolateGreatCirclePoint(depLat, depLon, destLat, destLon, bestFraction);
  const distanceCoveredKm = totalDistanceKm * bestFraction;
  const distanceRemainingKm = totalDistanceKm * (1 - bestFraction);

  return {
    projectedFraction: bestFraction,
    projectedLat: projPt.lat,
    projectedLon: projPt.lon,
    crossTrackDistanceKm: minDistance,
    distanceCoveredKm,
    distanceRemainingKm,
    totalDistanceKm
  };
}

/**
 * Calculate comprehensive flight telemetry based on:
 * - Route specification (Departure, Destination, Scheduled duration)
 * - Real-time GPS location (current lat, lon, altitude, speed)
 * - Flight start / elapsed time
 */
export function calculateFlightTelemetry(
  route: FlightRoute,
  location: GPSLocation,
  flightStartTime: number,
  previousTelemetry?: FlightTelemetry | null
): FlightTelemetry {
  const { departure, destination, scheduledDurationMinutes } = route;

  const projection = projectPositionOnRoute(
    location.lat,
    location.lon,
    departure.lat,
    departure.lon,
    destination.lat,
    destination.lon
  );

  const now = location.timestamp || Date.now();
  const elapsedMs = Math.max(1000, now - flightStartTime);
  const elapsedMinutes = elapsedMs / (1000 * 60);
  const elapsedHours = elapsedMinutes / 60;

  // Space traveled from departure point
  const distanceCoveredKm = projection.distanceCoveredKm;
  const distanceRemainingKm = projection.distanceRemainingKm;
  const totalRouteDistanceKm = projection.totalDistanceKm;
  const progressPercent = Math.min(100, Math.max(0, projection.projectedFraction * 100));

  // Average speed calculation (as explicitly requested by user):
  // "la velocità media fino a quel momento (calcolata per semplicità ottenendo lo spazio percorso dalla partenza al punto di posizione attualmente rilevato e conoscendo il tempo percorso fino a quel momento)"
  let averageSpeedKmh = 0;
  if (elapsedHours > 0.01 && distanceCoveredKm > 0.5) {
    averageSpeedKmh = distanceCoveredKm / elapsedHours;
  } else {
    // Default / planned speed fallback (e.g. ~780-850 km/h for standard cruising jet)
    averageSpeedKmh = totalRouteDistanceKm / (scheduledDurationMinutes / 60);
  }

  // Instant ground speed from GPS if available
  const instantSpeedKmh = location.speedKmh ?? averageSpeedKmh;

  // Real-time Estimated Time Enroute (ETE) / Remaining Flight Time:
  // "l'app stima in tempo reale il tempo di volo rimanente in base a dove si trova, la velocità media fino a quel momento"
  let remainingTimeMinutes = 0;
  
  if (progressPercent >= 99.8 || distanceRemainingKm < 5) {
    remainingTimeMinutes = 0;
  } else if (averageSpeedKmh > 50) {
    // Standard estimation based on average speed achieved so far
    remainingTimeMinutes = (distanceRemainingKm / averageSpeedKmh) * 60;
  } else {
    // Initial fallback if stationary or just starting
    remainingTimeMinutes = Math.max(0, scheduledDurationMinutes - elapsedMinutes);
  }

  // Estimated Arrival Time (ETA)
  const etaTimestamp = now + remainingTimeMinutes * 60 * 1000;
  const estimatedArrivalTime = new Date(etaTimestamp);

  // Formatted remaining time string (e.g. "1h 24m" or "18 min")
  const remH = Math.floor(remainingTimeMinutes / 60);
  const remM = Math.round(remainingTimeMinutes % 60);
  const remainingTimeFormatted =
    remainingTimeMinutes <= 0
      ? '0m (Arrivato)'
      : remH > 0
      ? `${remH}h ${remM.toString().padStart(2, '0')}m`
      : `${remM}m`;

  // Formatted elapsed time
  const elpH = Math.floor(elapsedMinutes / 60);
  const elpM = Math.floor(elapsedMinutes % 60);
  const elapsedTimeFormatted =
    elpH > 0 ? `${elpH}h ${elpM.toString().padStart(2, '0')}m` : `${elpM}m`;

  // Formatted ETA clock
  const etaFormatted =
    remainingTimeMinutes <= 0
      ? 'ARRIVATO'
      : `${estimatedArrivalTime.getHours().toString().padStart(2, '0')}:${estimatedArrivalTime
          .getMinutes()
          .toString()
          .padStart(2, '0')}`;

  // Heading calculation
  let headingDeg = location.heading ?? 0;
  if (headingDeg === 0) {
    headingDeg = calculateBearing(
      location.lat,
      location.lon,
      destination.lat,
      destination.lon
    );
  }

  // Altitude
  const altitudeMeters = location.altitudeMeters ?? 10500 * (progressPercent < 15 ? progressPercent / 15 : progressPercent > 85 ? (100 - progressPercent) / 15 : 1);
  const altitudeFt = Math.round(altitudeMeters * 3.28084);

  // Vertical speed
  let verticalSpeedFpm = 0;
  if (previousTelemetry && previousTelemetry.altitudeFt) {
    const deltaAlt = altitudeFt - previousTelemetry.altitudeFt;
    verticalSpeedFpm = Math.round(deltaAlt * 4); // rate approximation
  }

  // Flight phase
  let flightPhase: FlightTelemetry['flightPhase'] = 'cruise';
  if (progressPercent < 2) flightPhase = 'gate';
  else if (progressPercent < 8) flightPhase = 'takeoff';
  else if (progressPercent < 20) flightPhase = 'climb';
  else if (progressPercent < 80) flightPhase = 'cruise';
  else if (progressPercent < 95) flightPhase = 'descent';
  else if (progressPercent < 99.5) flightPhase = 'approach';
  else flightPhase = 'landed';

  // Identify current geographic context
  const currentTerritory = identifyTerritory(location.lat, location.lon);

  return {
    distanceCoveredKm,
    distanceRemainingKm,
    totalRouteDistanceKm,
    progressPercent,
    averageSpeedKmh: Math.round(averageSpeedKmh),
    instantSpeedKmh: Math.round(instantSpeedKmh),
    remainingTimeMinutes: Math.round(remainingTimeMinutes),
    remainingTimeFormatted,
    elapsedMinutes: Math.round(elapsedMinutes),
    elapsedTimeFormatted,
    estimatedArrivalTime,
    etaFormatted,
    crossTrackErrorKm: Math.round(projection.crossTrackDistanceKm * 10) / 10,
    altitudeFt,
    altitudeMeters: Math.round(altitudeMeters),
    verticalSpeedFpm,
    headingDeg: Math.round(headingDeg),
    flightPhase,
    currentTerritory,
    isGpsActive: true
  };
}

/**
 * Contextual identification of geographic landmark/territory overflown
 */
export function identifyTerritory(lat: number, lon: number): string {
  if (lat >= 45.0 && lat <= 47.5 && lon >= 6.5 && lon <= 14.0) {
    return 'Catena delle Alpi (Svizzera / Italia / Austria)';
  }
  if (lat >= 41.0 && lat <= 44.0 && lon >= 8.5 && lon <= 12.0) {
    return 'Mar Tirreno / Mar Ligure';
  }
  if (lat >= 41.5 && lat <= 45.5 && lon >= 12.5 && lon <= 18.5) {
    return 'Mare Adriatico / Costa Italiana';
  }
  if (lat >= 49.5 && lat <= 51.5 && lon >= -2.0 && lon <= 2.5) {
    return 'Canale della Manica';
  }
  if (lat >= 42.0 && lat <= 43.5 && lon >= -2.0 && lon <= 3.0) {
    return 'Catena dei Pirenei (Francia / Spagna)';
  }
  if (lat >= 46.0 && lat <= 50.0 && lon >= 1.0 && lon <= 7.0) {
    return 'Spazio Aereo Francese (Borgogna / Parigi)';
  }
  if (lat >= 47.5 && lat <= 53.5 && lon >= 6.0 && lon <= 14.0) {
    return 'Spazio Aereo Tedesco';
  }
  if (lat >= 36.0 && lat <= 43.0 && lon >= -8.0 && lon <= 2.0) {
    return 'Penisola Iberica (Spagna / Portogallo)';
  }
  if (lat >= 36.0 && lat <= 41.0 && lon >= 20.0 && lon <= 27.0) {
    return 'Mar Egeo / Grecia e Isole';
  }
  if (lat >= 50.0 && lat <= 58.0 && lon >= -6.0 && lon <= 2.0) {
    return 'Regno Unito / Inghilterra';
  }
  if (lat >= 37.0 && lat <= 46.0 && lon >= 7.0 && lon <= 18.0) {
    return 'Spazio Aereo Italiano';
  }
  return 'Spazio Aereo Europeo Internazionale';
}

/**
 * Format speed in selected unit system
 */
export function formatSpeed(speedKmh: number, unit: UnitSystem): { value: number; unitLabel: string } {
  if (unit === 'aviation') {
    // Knots (1 knot = 1.852 km/h)
    return { value: Math.round(speedKmh / 1.852), unitLabel: 'kts' };
  }
  if (unit === 'imperial') {
    // Mph (1 mph = 1.60934 km/h)
    return { value: Math.round(speedKmh / 1.60934), unitLabel: 'mph' };
  }
  return { value: Math.round(speedKmh), unitLabel: 'km/h' };
}

/**
 * Format distance in selected unit system
 */
export function formatDistance(distanceKm: number, unit: UnitSystem): { value: number; unitLabel: string } {
  if (unit === 'aviation') {
    // Nautical Miles (1 NM = 1.852 km)
    return { value: Math.round(distanceKm / 1.852), unitLabel: 'NM' };
  }
  if (unit === 'imperial') {
    // Statute miles
    return { value: Math.round(distanceKm / 1.60934), unitLabel: 'mi' };
  }
  return { value: Math.round(distanceKm), unitLabel: 'km' };
}

/**
 * Format altitude in selected unit system
 */
export function formatAltitude(altitudeFt: number, unit: UnitSystem): { value: number; unitLabel: string } {
  if (unit === 'metric') {
    return { value: Math.round(altitudeFt / 3.28084), unitLabel: 'm' };
  }
  return { value: Math.round(altitudeFt), unitLabel: 'ft' };
}
