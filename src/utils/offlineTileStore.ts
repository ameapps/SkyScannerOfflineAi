import { FlightRoute, TileStyleId } from '../types';
import { generateGreatCircleRoutePoints } from './aviationMath';

export const TILE_CACHE_NAME = 'skytracker-map-tiles-v1';

export interface TileStyleConfig {
  id: TileStyleId;
  label: string;
  shortLabel: string;
  description: string;
  urlTemplate: string | null;
  attribution: string;
  isDark: boolean;
}

export const TILE_STYLES: Record<TileStyleId, TileStyleConfig> = {
  'carto-dark': {
    id: 'carto-dark',
    label: 'Aeronautica Scura (Carto Dark)',
    shortLabel: 'Dark',
    description: 'Mappa raster scura ad alto contrasto ideale in cabina',
    urlTemplate: 'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors © CARTO',
    isDark: true,
  },
  'osm-standard': {
    id: 'osm-standard',
    label: 'OpenStreetMap Classica',
    shortLabel: 'OSM',
    description: 'Mappa stradale e geografica standard OpenStreetMap',
    urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    isDark: false,
  },
  'carto-voyager': {
    id: 'carto-voyager',
    label: 'Carto Voyager (Chiara)',
    shortLabel: 'Chiara',
    description: 'Mappa chiara ad alta leggibilità con mari e rilievi',
    urlTemplate: 'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors © CARTO',
    isDark: false,
  },
  'vector-only': {
    id: 'vector-only',
    label: 'Solo Vettoriale Integrata (0 KB)',
    shortLabel: 'Vettoriale',
    description: 'Usa solo i contorni europei integrati nel bundle',
    urlTemplate: null,
    attribution: 'SkyTracker Offline Vector Map',
    isDark: true,
  },
};

export interface TileCoord {
  z: number;
  x: number;
  y: number;
}

export interface TileDownloadProgress {
  total: number;
  completed: number;
  cachedAlready: number;
  downloaded: number;
  failed: number;
  isRunning: boolean;
  label: string;
}

export interface TileCacheStats {
  totalTiles: number;
  byStyle: Record<string, number>;
  estimatedMb: number;
  isPersisted: boolean;
}

/**
 * Convert geographic (lat, lon) to Slippy Map XYZ tile indices
 */
export function lonLatToTile(lon: number, lat: number, z: number): TileCoord {
  const n = Math.pow(2, z);
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return {
    z,
    x: Math.max(0, Math.min(n - 1, x)),
    y: Math.max(0, Math.min(n - 1, y)),
  };
}

/**
 * Build canonical tile URL for a given style and z/x/y
 */
export function getTileUrl(styleId: TileStyleId, z: number, x: number, y: number): string | null {
  const cfg = TILE_STYLES[styleId];
  if (!cfg || !cfg.urlTemplate) return null;
  return cfg.urlTemplate
    .replace('{z}', String(z))
    .replace('{x}', String(x))
    .replace('{y}', String(y));
}

/**
 * Generate deduplicated tile list for a bounding box across zoom levels
 */
export function getTilesForBBox(
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number,
  zooms: number[]
): TileCoord[] {
  const tiles: TileCoord[] = [];
  for (const z of zooms) {
    const nw = lonLatToTile(minLon, maxLat, z);
    const se = lonLatToTile(maxLon, minLat, z);
    const minX = Math.min(nw.x, se.x);
    const maxX = Math.max(nw.x, se.x);
    const minY = Math.min(nw.y, se.y);
    const maxY = Math.max(nw.y, se.y);
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        tiles.push({ z, x, y });
      }
    }
  }
  return tiles;
}

/**
 * Generate deduplicated tile list for the Italy <-> Greece flight corridor
 * Covers Northern Italy (Malpensa), Adriatic, Southern Italy, Ionian Sea, Greece & Athens
 */
export function getItalyGreeceCorridorTiles(): TileCoord[] {
  const map = new Map<string, TileCoord>();
  const add = (list: TileCoord[]) => {
    for (const t of list) {
      map.set(`${t.z}/${t.x}/${t.y}`, t);
    }
  };

  // 1. Europe overview (zoom 4..5) for broad context
  add(getTilesForBBox(34.5, 52.0, 2.0, 29.0, [4, 5]));

  // 2. Full Italy <-> Greece corridor (zoom 6, 7, 8)
  add(getTilesForBBox(36.2, 46.8, 7.2, 25.5, [6, 7, 8]));

  // 3. Detailed arrival/departure hubs: Milano Malpensa (MXP) & Atene (ATH) at zoom 9 & 10
  add(getTilesForBBox(45.1, 46.1, 8.1, 9.4, [9, 10]));
  add(getTilesForBBox(37.4, 38.4, 23.3, 24.5, [9, 10]));

  return Array.from(map.values());
}

/**
 * Generate deduplicated tile list along any active Great Circle route
 */
export function getRouteCorridorTiles(route: FlightRoute): TileCoord[] {
  const map = new Map<string, TileCoord>();
  const addCoord = (t: TileCoord) => {
    map.set(`${t.z}/${t.x}/${t.y}`, t);
  };

  const pts = generateGreatCircleRoutePoints(
    route.departure.lat,
    route.departure.lon,
    route.destination.lat,
    route.destination.lon,
    40
  );

  // Overview bbox around entire route
  let minLat = 90;
  let maxLat = -90;
  let minLon = 180;
  let maxLon = -180;
  for (const [lon, lat] of pts) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
  }

  // Broad context zoom 4..6
  for (const t of getTilesForBBox(minLat - 3, maxLat + 3, minLon - 4, maxLon + 4, [4, 5, 6])) {
    addCoord(t);
  }

  // Corridor buffer along Great Circle for zoom 7 & 8
  for (const z of [7, 8]) {
    const pad = z === 7 ? 1 : 1;
    for (const [lon, lat] of pts) {
      const center = lonLatToTile(lon, lat, z);
      const n = Math.pow(2, z);
      for (let dx = -pad; dx <= pad; dx++) {
        for (let dy = -pad; dy <= pad; dy++) {
          const x = Math.max(0, Math.min(n - 1, center.x + dx));
          const y = Math.max(0, Math.min(n - 1, center.y + dy));
          addCoord({ z, x, y });
        }
      }
    }
  }

  // High detail around departure & destination airports (zoom 9 & 10)
  for (const apt of [route.departure, route.destination]) {
    for (const t of getTilesForBBox(apt.lat - 0.45, apt.lat + 0.45, apt.lon - 0.55, apt.lon + 0.55, [9, 10])) {
      addCoord(t);
    }
  }

  return Array.from(map.values());
}

/**
 * Generate Europe-wide overview tiles (zoom 4..6)
 */
export function getEuropeOverviewTiles(): TileCoord[] {
  return getTilesForBBox(34.0, 61.5, -10.5, 31.0, [4, 5, 6]);
}

/**
 * Request persistent browser storage so OS/Chrome does not evict cached tiles
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) return true;
      return await navigator.storage.persist();
    }
  } catch (e) {
    console.warn('Persistent storage request unavailable', e);
  }
  return false;
}

/**
 * Inspect Cache API statistics for saved map tiles
 */
export async function getTileCacheStats(): Promise<TileCacheStats> {
  let isPersisted = false;
  try {
    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      isPersisted = await navigator.storage.persisted();
    }
  } catch {
    // ignore
  }

  if (typeof caches === 'undefined') {
    return { totalTiles: 0, byStyle: {}, estimatedMb: 0, isPersisted };
  }

  try {
    const cache = await caches.open(TILE_CACHE_NAME);
    const keys = await cache.keys();
    const byStyle: Record<string, number> = {
      'carto-dark': 0,
      'osm-standard': 0,
      'carto-voyager': 0,
    };

    for (const req of keys) {
      const url = req.url;
      if (url.includes('dark_all')) byStyle['carto-dark']++;
      else if (url.includes('openstreetmap.org')) byStyle['osm-standard']++;
      else if (url.includes('voyager')) byStyle['carto-voyager']++;
    }

    // Average raster map tile is ~18 KB
    const estimatedMb = Math.round(((keys.length * 18) / 1024) * 10) / 10;

    return {
      totalTiles: keys.length,
      byStyle,
      estimatedMb,
      isPersisted,
    };
  } catch {
    return { totalTiles: 0, byStyle: {}, estimatedMb: 0, isPersisted };
  }
}

/**
 * Clear all cached map tiles
 */
export async function clearTileCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  await caches.delete(TILE_CACHE_NAME);
}

/**
 * Fetch a single tile from Cache API first; if missing and online, download and persist it
 */
export async function loadTileBlob(url: string): Promise<Blob | null> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(TILE_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        return await cached.blob();
      }
    } catch {
      // fall through to network
    }
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  try {
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) return null;

    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(TILE_CACHE_NAME);
        await cache.put(url, response.clone());
      } catch {
        // ignore quota errors on passive browse caching
      }
    }
    return await response.blob();
  } catch {
    return null;
  }
}

/**
 * Batch download a list of tiles for a given style into Cache API with concurrency & abort support
 */
export async function downloadTilesBatch(
  tiles: TileCoord[],
  styleId: TileStyleId,
  label: string,
  onProgress: (p: TileDownloadProgress) => void,
  signal?: AbortSignal
): Promise<TileDownloadProgress> {
  const effectiveStyle: TileStyleId = styleId === 'vector-only' ? 'carto-dark' : styleId;
  await requestPersistentStorage();

  const progress: TileDownloadProgress = {
    total: tiles.length,
    completed: 0,
    cachedAlready: 0,
    downloaded: 0,
    failed: 0,
    isRunning: true,
    label,
  };

  onProgress({ ...progress });

  if (typeof caches === 'undefined') {
    progress.isRunning = false;
    progress.failed = tiles.length;
    onProgress({ ...progress });
    return progress;
  }

  const cache = await caches.open(TILE_CACHE_NAME);
  const concurrency = effectiveStyle === 'osm-standard' ? 3 : 6;
  let index = 0;

  const worker = async () => {
    while (index < tiles.length) {
      if (signal?.aborted) break;
      const currentIdx = index++;
      const t = tiles[currentIdx];
      const url = getTileUrl(effectiveStyle, t.z, t.x, t.y);
      if (!url) {
        progress.completed++;
        continue;
      }

      try {
        const existing = await cache.match(url);
        if (existing && existing.ok) {
          progress.cachedAlready++;
          progress.completed++;
          onProgress({ ...progress });
          continue;
        }

        const resp = await fetch(url, { mode: 'cors', signal });
        if (resp.ok) {
          await cache.put(url, resp);
          progress.downloaded++;
        } else {
          progress.failed++;
        }
      } catch {
        if (signal?.aborted) break;
        progress.failed++;
      }

      progress.completed++;
      onProgress({ ...progress });

      // Gentle throttle for OSM tile servers
      if (effectiveStyle === 'osm-standard') {
        await new Promise((r) => setTimeout(r, 80));
      }
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  progress.isRunning = false;
  onProgress({ ...progress });
  return progress;
}
