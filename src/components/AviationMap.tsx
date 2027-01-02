import React, { useRef, useEffect, useState, useCallback } from 'react';
import 'ol/ol.css';
import OlMap from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import XYZ from 'ol/source/XYZ';
import VectorSource from 'ol/source/Vector';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import Polygon from 'ol/geom/Polygon';
import CircleGeom from 'ol/geom/Circle';
import { fromLonLat, toLonLat } from 'ol/proj';
import { Style, Fill, Stroke, Circle as CircleStyle, Text, Icon } from 'ol/style';
import { defaults as defaultControls, ScaleLine } from 'ol/control';
import { boundingExtent } from 'ol/extent';
import ImageTile from 'ol/ImageTile';
import TileState from 'ol/TileState';

import { FlightRoute, GPSLocation, FlightTelemetry, AppSettings, TileStyleId } from '../types';
import { EUROPE_LANDMASSES, EUROPE_CITIES, EUROPE_NAVAIDS } from '../data/europeMapData';
import { EUROPEAN_AIRPORTS } from '../data/airportsData';
import { generateGreatCircleRoutePoints, calculateHaversineDistanceKm } from '../utils/aviationMath';
import { TILE_STYLES, loadTileBlob, getTileCacheStats } from '../utils/offlineTileStore';
import {
  Navigation,
  Plus,
  Minus,
  Crosshair,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Download,
  Map as MapIcon,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { OfflineMapInfoModal } from './OfflineMapInfoModal';

interface AviationMapProps {
  activeRoute: FlightRoute | null;
  allRoutes: FlightRoute[];
  currentLocation: GPSLocation;
  flightTrail: { lat: number; lon: number }[];
  telemetry: FlightTelemetry | null;
  settings: AppSettings;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onSelectRoute?: (route: FlightRoute) => void;
}

const AIRCRAFT_SVG_DATA_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="-22 -22 44 44">
      <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="1.8" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <path filter="url(#glow)" d="M 0 -17 L 3.5 -6 L 17 2 L 17 6 L 3.5 1.5 L 3.5 10.5 L 9.5 14.5 L 9.5 17 L 0 14.2 L -9.5 17 L -9.5 14.5 L -3.5 10.5 L -3.5 1.5 L -17 6 L -17 2 L -3.5 -6 Z" fill="#ffffff" stroke="#06b6d4" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`
  );

const TILE_STYLE_CYCLE: TileStyleId[] = ['carto-dark', 'osm-standard', 'carto-voyager', 'vector-only'];

export const AviationMap: React.FC<AviationMapProps> = ({
  activeRoute,
  allRoutes,
  currentLocation,
  flightTrail,
  telemetry,
  settings,
  isFullscreen,
  onToggleFullscreen,
  onUpdateSettings
}) => {
  const mapTargetRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<OlMap | null>(null);

  // Layer & Source Refs
  const tileLayerRef = useRef<TileLayer<XYZ> | null>(null);
  const vectorBaseLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const inactiveRoutesSourceRef = useRef<VectorSource>(new VectorSource());
  const activeRouteSourceRef = useRef<VectorSource>(new VectorSource());
  const airportsSourceRef = useRef<VectorSource>(new VectorSource());
  const airportsLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const citiesSourceRef = useRef<VectorSource>(new VectorSource());
  const citiesLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const navaidsSourceRef = useRef<VectorSource>(new VectorSource());
  const navaidsLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const trailSourceRef = useRef<VectorSource>(new VectorSource());
  const aircraftSourceRef = useRef<VectorSource>(new VectorSource());

  // UI State
  const [isFollowingAircraft, setIsFollowingAircraft] = useState<boolean>(settings.autoCenterOnAircraft);
  const [showAirportsOverlay, setShowAirportsOverlay] = useState<boolean>(settings.showAirports);
  const [showCitiesOverlay, setShowCitiesOverlay] = useState<boolean>(settings.showCities);
  const [showNavAidsOverlay, setShowNavAidsOverlay] = useState<boolean>(true);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState<boolean>(false);
  const [cachedTilesCount, setCachedTilesCount] = useState<number>(0);

  const activeTileStyle: TileStyleId = settings.mapTileStyle || 'carto-dark';
  const tileStyleConfig = TILE_STYLES[activeTileStyle] || TILE_STYLES['carto-dark'];

  const refreshCachedTileCount = useCallback(async () => {
    const stats = await getTileCacheStats();
    setCachedTilesCount(stats.totalTiles);
  }, []);

  useEffect(() => {
    refreshCachedTileCount();
  }, [refreshCachedTileCount]);

  // Build XYZ source backed by Cache API for 100% offline playback
  const createOfflineXYZSource = useCallback((styleId: TileStyleId): XYZ | null => {
    const cfg = TILE_STYLES[styleId];
    if (!cfg || !cfg.urlTemplate) return null;

    return new XYZ({
      url: cfg.urlTemplate,
      attributions: cfg.attribution,
      crossOrigin: 'anonymous',
      maxZoom: 14,
      tileLoadFunction: (tile, src) => {
        const imgTile = tile as ImageTile;
        const img = imgTile.getImage() as HTMLImageElement;

        loadTileBlob(src)
          .then((blob) => {
            if (blob) {
              const objUrl = URL.createObjectURL(blob);
              img.onload = () => {
                URL.revokeObjectURL(objUrl);
              };
              img.onerror = () => {
                URL.revokeObjectURL(objUrl);
                imgTile.setState(TileState.ERROR);
              };
              img.src = objUrl;
            } else {
              // Setting ERROR lets OpenLayers overzoom lower-zoom cached tiles or reveal vector base below
              imgTile.setState(TileState.ERROR);
            }
          })
          .catch(() => {
            imgTile.setState(TileState.ERROR);
          });
      }
    });
  }, []);

  // 1. Initialize OpenLayers Map once
  useEffect(() => {
    if (!mapTargetRef.current || mapInstanceRef.current) return;

    // Built-in Offline European Vector Base Layer (zero network dependency)
    const vectorBaseSource = new VectorSource();
    EUROPE_LANDMASSES.forEach((feature) => {
      if (feature.coordinates.length < 3) return;
      const ring = feature.coordinates.map(([lon, lat]) => fromLonLat([lon, lat]));
      const olFeature = new Feature({
        geometry: new Polygon([ring]),
        featureType: feature.type,
        name: feature.name
      });
      vectorBaseSource.addFeature(olFeature);
    });

    const vectorBaseLayer = new VectorLayer({
      source: vectorBaseSource,
      zIndex: 0,
      style: (feat) => {
        const type = feat.get('featureType');
        if (type === 'mountain') {
          return new Style({
            fill: new Fill({ color: 'rgba(38, 70, 105, 0.5)' }),
            stroke: new Stroke({ color: 'rgba(96, 165, 250, 0.35)', width: 1 })
          });
        }
        if (type === 'lake') {
          return new Style({
            fill: new Fill({ color: '#08172c' }),
            stroke: new Stroke({ color: '#1e3a5f', width: 1 })
          });
        }
        return new Style({
          fill: new Fill({ color: '#112238' }),
          stroke: new Stroke({ color: '#1e3a5f', width: 1.2 })
        });
      }
    });
    vectorBaseLayerRef.current = vectorBaseLayer;

    // OpenLayers Raster Tile Layer (Cache API backed)
    const initialSource = createOfflineXYZSource(activeTileStyle);
    const tileLayer = new TileLayer({
      source: initialSource ?? undefined,
      visible: initialSource !== null,
      preload: 4,
      useInterimTilesOnError: true,
      zIndex: 1
    });
    tileLayerRef.current = tileLayer;

    // Inactive Routes Layer
    const inactiveRoutesLayer = new VectorLayer({
      source: inactiveRoutesSourceRef.current,
      zIndex: 2,
      style: new Style({
        stroke: new Stroke({
          color: 'rgba(148, 163, 184, 0.28)',
          width: 1.4,
          lineDash: [5, 5]
        })
      })
    });

    // Active Route Layer (Glow + Main line + Waypoint markers + Dep/Dest Beacons)
    const activeRouteLayer = new VectorLayer({
      source: activeRouteSourceRef.current,
      zIndex: 5
    });

    // Static European Airports Layer
    EUROPEAN_AIRPORTS.forEach((apt) => {
      const f = new Feature({
        geometry: new Point(fromLonLat([apt.lon, apt.lat])),
        iata: apt.iata,
        city: apt.city,
        name: apt.name
      });
      airportsSourceRef.current.addFeature(f);
    });

    const airportsLayer = new VectorLayer({
      source: airportsSourceRef.current,
      visible: showAirportsOverlay,
      zIndex: 4,
      style: (feat, resolution) => {
        const iata = feat.get('iata') as string;
        const showLabel = resolution < 3500;
        return new Style({
          image: new CircleStyle({
            radius: 3.2,
            fill: new Fill({ color: 'rgba(56, 189, 248, 0.7)' }),
            stroke: new Stroke({ color: '#0f172a', width: 1 })
          }),
          text: showLabel
            ? new Text({
                text: iata,
                offsetX: 14,
                offsetY: 1,
                font: '600 10px monospace',
                fill: new Fill({ color: '#38bdf8' }),
                stroke: new Stroke({ color: '#020617', width: 3 })
              })
            : undefined
        });
      }
    });
    airportsLayerRef.current = airportsLayer;

    // Cities Layer
    EUROPE_CITIES.forEach((city) => {
      const f = new Feature({
        geometry: new Point(fromLonLat([city.lon, city.lat])),
        name: city.name,
        importance: city.importance
      });
      citiesSourceRef.current.addFeature(f);
    });

    const citiesLayer = new VectorLayer({
      source: citiesSourceRef.current,
      visible: showCitiesOverlay,
      zIndex: 3,
      style: (feat, resolution) => {
        const importance = feat.get('importance') as number;
        if (resolution > 5500 && importance > 1) return undefined;
        const showLabel = resolution < 4500 || importance === 1;
        return new Style({
          image: new CircleStyle({
            radius: importance === 1 ? 2.8 : 1.8,
            fill: new Fill({ color: 'rgba(226, 232, 240, 0.75)' })
          }),
          text: showLabel
            ? new Text({
                text: feat.get('name') as string,
                offsetY: -10,
                font: '500 10px sans-serif',
                fill: new Fill({ color: '#cbd5e1' }),
                stroke: new Stroke({ color: '#020617', width: 2.5 })
              })
            : undefined
        });
      }
    });
    citiesLayerRef.current = citiesLayer;

    // VOR NavAids Layer
    EUROPE_NAVAIDS.forEach((vor) => {
      const f = new Feature({
        geometry: new Point(fromLonLat([vor.lon, vor.lat])),
        id: vor.id,
        frequency: vor.frequency
      });
      navaidsSourceRef.current.addFeature(f);
    });

    const navaidsLayer = new VectorLayer({
      source: navaidsSourceRef.current,
      visible: showNavAidsOverlay,
      zIndex: 4,
      style: (feat, resolution) => {
        if (resolution > 4800) return undefined;
        const id = feat.get('id') as string;
        const freq = feat.get('frequency') as string | undefined;
        const label = resolution < 1600 && freq ? `${id} ${freq}` : id;
        return new Style({
          image: new CircleStyle({
            radius: 3.5,
            fill: new Fill({ color: 'rgba(168, 85, 247, 0.85)' }),
            stroke: new Stroke({ color: '#ffffff', width: 1 })
          }),
          text:
            resolution < 3000
              ? new Text({
                  text: label,
                  offsetX: 16,
                  offsetY: -4,
                  font: 'bold 9px monospace',
                  fill: new Fill({ color: '#d8b4fe' }),
                  stroke: new Stroke({ color: '#020617', width: 2.5 })
                })
              : undefined
        });
      }
    });
    navaidsLayerRef.current = navaidsLayer;

    // Flight Trail Breadcrumbs Layer
    const trailLayer = new VectorLayer({
      source: trailSourceRef.current,
      zIndex: 6,
      style: new Style({
        stroke: new Stroke({
          color: 'rgba(244, 63, 94, 0.85)',
          width: 2.5,
          lineDash: [4, 4]
        })
      })
    });

    // Real-time Aircraft & Range Rings Layer
    const aircraftLayer = new VectorLayer({
      source: aircraftSourceRef.current,
      zIndex: 10
    });

    const initialCenter = currentLocation
      ? fromLonLat([currentLocation.lon, currentLocation.lat])
      : fromLonLat([15.5, 42.0]);

    const map = new OlMap({
      target: mapTargetRef.current,
      layers: [
        vectorBaseLayer,
        tileLayer,
        inactiveRoutesLayer,
        citiesLayer,
        navaidsLayer,
        airportsLayer,
        activeRouteLayer,
        trailLayer,
        aircraftLayer
      ],
      view: new View({
        center: initialCenter,
        zoom: 6,
        minZoom: 3,
        maxZoom: 14,
        constrainResolution: false
      }),
      controls: defaultControls({ zoom: false, rotate: false, attribution: true }).extend([
        new ScaleLine({ units: 'metric' })
      ])
    });

    // Disable auto-follow when user manually pans the map
    map.on('pointerdrag', () => {
      setIsFollowingAircraft(false);
    });

    mapInstanceRef.current = map;

    // Automatically sync OpenLayers viewport size when HUD collapses/expands or fullscreen toggles
    const resizeObserver = new ResizeObserver(() => {
      map.updateSize();
    });
    resizeObserver.observe(mapTargetRef.current);

    return () => {
      resizeObserver.disconnect();
      map.setTarget(undefined);
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Switch OpenLayers Tile Style dynamically
  useEffect(() => {
    const layer = tileLayerRef.current;
    if (!layer) return;

    const nextSource = createOfflineXYZSource(activeTileStyle);
    if (nextSource) {
      layer.setSource(nextSource);
      layer.setVisible(true);
    } else {
      layer.setVisible(false);
    }
  }, [activeTileStyle, createOfflineXYZSource]);

  // 3. Toggle Overlay Layers Visibility
  useEffect(() => {
    airportsLayerRef.current?.setVisible(showAirportsOverlay);
  }, [showAirportsOverlay]);

  useEffect(() => {
    citiesLayerRef.current?.setVisible(showCitiesOverlay);
  }, [showCitiesOverlay]);

  useEffect(() => {
    navaidsLayerRef.current?.setVisible(showNavAidsOverlay);
  }, [showNavAidsOverlay]);

  // Sync Airports overlay toggle from global Settings
  useEffect(() => {
    setShowAirportsOverlay(settings.showAirports);
  }, [settings.showAirports]);

  // 4. Update Inactive Routes Vector Features
  useEffect(() => {
    const src = inactiveRoutesSourceRef.current;
    src.clear();

    allRoutes.forEach((route) => {
      if (activeRoute && route.id === activeRoute.id) return;
      const pts = generateGreatCircleRoutePoints(
        route.departure.lat,
        route.departure.lon,
        route.destination.lat,
        route.destination.lon,
        30
      ).map(([lon, lat]) => fromLonLat([lon, lat]));

      src.addFeature(new Feature({ geometry: new LineString(pts) }));
    });
  }, [allRoutes, activeRoute]);

  // 5. Update Active Route Corridor, Waypoint Markers & Departure/Arrival Beacons
  useEffect(() => {
    const src = activeRouteSourceRef.current;
    src.clear();
    if (!activeRoute) return;

    const routeLonLat = generateGreatCircleRoutePoints(
      activeRoute.departure.lat,
      activeRoute.departure.lon,
      activeRoute.destination.lat,
      activeRoute.destination.lon,
      64
    );
    const routeCoords = routeLonLat.map(([lon, lat]) => fromLonLat([lon, lat]));

    // Outer Glow Line
    const glowFeature = new Feature({ geometry: new LineString(routeCoords) });
    glowFeature.setStyle(
      new Style({
        stroke: new Stroke({
          color: 'rgba(6, 182, 212, 0.28)',
          width: 9
        })
      })
    );
    src.addFeature(glowFeature);

    // Main Aviation Cyan Line
    const mainLineFeature = new Feature({ geometry: new LineString(routeCoords) });
    mainLineFeature.setStyle(
      new Style({
        stroke: new Stroke({
          color: '#06b6d4',
          width: 2.8
        })
      })
    );
    src.addFeature(mainLineFeature);

    // 25%, 50%, 75% Waypoint Distance Markers
    [0.25, 0.5, 0.75].forEach((frac) => {
      const idx = Math.floor(routeCoords.length * frac);
      if (routeCoords[idx]) {
        const wpFeat = new Feature({ geometry: new Point(routeCoords[idx]) });
        wpFeat.setStyle(
          new Style({
            image: new CircleStyle({
              radius: 4,
              fill: new Fill({ color: '#38bdf8' }),
              stroke: new Stroke({ color: '#0f172a', width: 1.5 })
            }),
            text: new Text({
              text: `${Math.round(frac * 100)}%`,
              offsetX: 16,
              offsetY: -8,
              font: 'bold 10px monospace',
              fill: new Fill({ color: '#e2e8f0' }),
              stroke: new Stroke({ color: '#020617', width: 3 })
            })
          })
        );
        src.addFeature(wpFeat);
      }
    });

    // Departure Beacon
    const depFeat = new Feature({
      geometry: new Point(fromLonLat([activeRoute.departure.lon, activeRoute.departure.lat]))
    });
    depFeat.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 7,
          fill: new Fill({ color: '#10b981' }),
          stroke: new Stroke({ color: '#ffffff', width: 2 })
        }),
        text: new Text({
          text: `DEP ${activeRoute.departure.iata}`,
          offsetY: -16,
          font: 'bold 11px sans-serif',
          fill: new Fill({ color: '#34d399' }),
          stroke: new Stroke({ color: '#020617', width: 3.5 })
        })
      })
    );
    src.addFeature(depFeat);

    // Destination Beacon
    const destFeat = new Feature({
      geometry: new Point(fromLonLat([activeRoute.destination.lon, activeRoute.destination.lat]))
    });
    destFeat.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 7,
          fill: new Fill({ color: '#f59e0b' }),
          stroke: new Stroke({ color: '#ffffff', width: 2 })
        }),
        text: new Text({
          text: `ARR ${activeRoute.destination.iata}`,
          offsetY: -16,
          font: 'bold 11px sans-serif',
          fill: new Fill({ color: '#fbbf24' }),
          stroke: new Stroke({ color: '#020617', width: 3.5 })
        })
      })
    );
    src.addFeature(destFeat);
  }, [activeRoute]);

  // 6. Fit Active Route when Route ID changes (unless user already centered on restored session)
  const prevRouteIdRef = useRef<string | null>(activeRoute?.id ?? null);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeRoute) return;

    if (prevRouteIdRef.current !== activeRoute.id) {
      prevRouteIdRef.current = activeRoute.id;
      const depCoord = fromLonLat([activeRoute.departure.lon, activeRoute.departure.lat]);
      const destCoord = fromLonLat([activeRoute.destination.lon, activeRoute.destination.lat]);
      const extent = boundingExtent([depCoord, destCoord]);
      map.getView().fit(extent, {
        padding: [60, 60, 60, 60],
        duration: 500,
        maxZoom: 8
      });
    }
  }, [activeRoute]);

  // 7. Update Historical Flight Trail Breadcrumbs
  useEffect(() => {
    const src = trailSourceRef.current;
    src.clear();
    if (flightTrail.length > 1) {
      const coords = flightTrail.map((p) => fromLonLat([p.lon, p.lat]));
      src.addFeature(new Feature({ geometry: new LineString(coords) }));
    }
  }, [flightTrail]);

  // 8. Update Real-Time Aircraft Position, Rotation, Callout & Range Rings
  useEffect(() => {
    const src = aircraftSourceRef.current;
    src.clear();
    if (!currentLocation || !currentLocation.lat) return;

    const planeCoord = fromLonLat([currentLocation.lon, currentLocation.lat]);

    // Radar Range Rings (in Web Mercator meters adjusted by cos(lat))
    if (settings.showRangeRings) {
      const cosLat = Math.cos((currentLocation.lat * Math.PI) / 180);
      [80000, 160000].forEach((meters, idx) => {
        const ringFeature = new Feature({
          geometry: new CircleGeom(planeCoord, meters / Math.max(0.2, cosLat))
        });
        ringFeature.setStyle(
          new Style({
            stroke: new Stroke({
              color: idx === 0 ? 'rgba(6, 182, 212, 0.35)' : 'rgba(6, 182, 212, 0.18)',
              width: 1.2,
              lineDash: idx === 1 ? [6, 6] : undefined
            })
          })
        );
        src.addFeature(ringFeature);
      });
    }

    const headingRad = (((telemetry?.headingDeg ?? currentLocation.heading ?? 0) * Math.PI) / 180);
    const calloutText = telemetry
      ? `FL${Math.round(telemetry.altitudeFt / 100)} • ${telemetry.averageSpeedKmh} km/h`
      : '';

    const planeFeature = new Feature({
      geometry: new Point(planeCoord)
    });
    planeFeature.setStyle(
      new Style({
        image: new Icon({
          src: AIRCRAFT_SVG_DATA_URI,
          rotation: headingRad,
          rotateWithView: true,
          scale: 0.92,
          anchor: [0.5, 0.5]
        }),
        text: calloutText
          ? new Text({
              text: calloutText,
              offsetX: 0,
              offsetY: 28,
              font: 'bold 10px monospace',
              fill: new Fill({ color: '#e0f2fe' }),
              backgroundFill: new Fill({ color: 'rgba(15, 23, 42, 0.88)' }),
              backgroundStroke: new Stroke({ color: 'rgba(56, 189, 248, 0.5)', width: 1 }),
              padding: [3, 6, 3, 6]
            })
          : undefined
      })
    );
    src.addFeature(planeFeature);

    // Smoothly follow aircraft if enabled
    const map = mapInstanceRef.current;
    if (map && isFollowingAircraft) {
      const view = map.getView();
      const currentCenter = view.getCenter();
      if (currentCenter) {
        const [cLon, cLat] = toLonLat(currentCenter);
        const distMoved = calculateHaversineDistanceKm(cLat, cLon, currentLocation.lat, currentLocation.lon);
        if (distMoved > 2) {
          view.animate({ center: planeCoord, duration: 350 });
        }
      } else {
        view.setCenter(planeCoord);
      }
    }
  }, [currentLocation, telemetry, settings.showRangeRings, isFollowingAircraft]);

  // Toolbar actions
  const zoomIn = () => {
    const view = mapInstanceRef.current?.getView();
    if (!view) return;
    const z = view.getZoom() ?? 6;
    view.animate({ zoom: Math.min(14, z + 1), duration: 220 });
  };

  const zoomOut = () => {
    const view = mapInstanceRef.current?.getView();
    if (!view) return;
    const z = view.getZoom() ?? 6;
    view.animate({ zoom: Math.max(3, z - 1), duration: 220 });
  };

  const recenterOnAircraft = () => {
    const view = mapInstanceRef.current?.getView();
    if (!view || !currentLocation) return;
    setIsFollowingAircraft(true);
    view.animate({
      center: fromLonLat([currentLocation.lon, currentLocation.lat]),
      zoom: Math.max(view.getZoom() ?? 6, 7),
      duration: 400
    });
  };

  const fitActiveRoute = () => {
    const map = mapInstanceRef.current;
    if (!map || !activeRoute) return;
    setIsFollowingAircraft(false);
    const depCoord = fromLonLat([activeRoute.departure.lon, activeRoute.departure.lat]);
    const destCoord = fromLonLat([activeRoute.destination.lon, activeRoute.destination.lat]);
    map.getView().fit(boundingExtent([depCoord, destCoord]), {
      padding: [60, 60, 60, 60],
      duration: 450,
      maxZoom: 8
    });
  };

  const cycleTileStyle = () => {
    const idx = TILE_STYLE_CYCLE.indexOf(activeTileStyle);
    const next = TILE_STYLE_CYCLE[(idx + 1) % TILE_STYLE_CYCLE.length];
    onUpdateSettings({ mapTileStyle: next });
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden bg-slate-950">
      {/* Compact Horizontal Scrollable Map Controls Bar (hidden when in Full Screen mode) */}
      {!isFullscreen && (
        <div
          id="map-horizontal-toolbar"
          className="w-full bg-slate-950/95 border-b border-slate-800/90 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none shadow-md z-10 shrink-0"
        >
          {/* Full Screen Map Toggle */}
          <button
            id="btn-map-fullscreen"
            onClick={onToggleFullscreen}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 hover:border-cyan-400 text-xs font-semibold transition-all shrink-0 cursor-pointer"
            title="Visualizza la mappa a schermo intero"
          >
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Schermo Intero</span>
          </button>

          {/* Recenter on Aircraft Button */}
          <button
            id="btn-recenter-plane"
            onClick={recenterOnAircraft}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              isFollowingAircraft
                ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-bold'
                : 'bg-slate-900 text-cyan-400 border-slate-700 hover:bg-slate-800'
            }`}
            title="Centra la visuale sull'aereo in volo"
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span>Centra</span>
          </button>

          {/* Fit Active Route Button */}
          {activeRoute && (
            <button
              id="btn-fit-route"
              onClick={fitActiveRoute}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-700 text-xs font-semibold transition-all shrink-0 cursor-pointer"
              title="Inquadra l'intera rotta di volo"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>Rotta</span>
            </button>
          )}

          {/* Zoom +/- */}
          <div className="flex items-center rounded-lg overflow-hidden border border-slate-700 shrink-0">
            <button
              id="btn-zoom-in"
              onClick={zoomIn}
              className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border-r border-slate-700 cursor-pointer"
              title="Zoom +"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-zoom-out"
              onClick={zoomOut}
              className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
              title="Zoom -"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* OpenLayers Base Map Style Switcher */}
          <button
            id="btn-cycle-map-style"
            onClick={cycleTileStyle}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-300 border border-sky-500/40 text-xs font-semibold transition-all shrink-0 cursor-pointer"
            title="Cambia stile mappa OpenLayers"
          >
            <MapIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{tileStyleConfig.shortLabel}</span>
          </button>

          {/* Offline Tiles Download & Status Modal Trigger */}
          <button
            id="btn-offline-map-badge"
            onClick={() => setIsOfflineModalOpen(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all shrink-0 cursor-pointer ${
              cachedTilesCount > 0
                ? 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-emerald-500/40'
            }`}
            title="Scarica e gestisci i tile offline"
          >
            {cachedTilesCount > 0 ? (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}
            <span>{cachedTilesCount > 0 ? `Offline (${cachedTilesCount})` : 'Tile Offline'}</span>
          </button>

          {/* Layer Toggles */}
          <button
            id="btn-toggle-airports"
            onClick={() => setShowAirportsOverlay(!showAirportsOverlay)}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium shrink-0 cursor-pointer ${
              showAirportsOverlay
                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800'
            }`}
            title="Mostra / Nascondi aeroporti"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Aeroporti</span>
          </button>

          <button
            id="btn-toggle-navaids"
            onClick={() => setShowNavAidsOverlay(!showNavAidsOverlay)}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium shrink-0 cursor-pointer ${
              showNavAidsOverlay
                ? 'bg-purple-950/60 text-purple-300 border-purple-500/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800'
            }`}
            title="Mostra / Nascondi radioassistenze VOR"
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            <span>VOR</span>
          </button>

          <button
            id="btn-toggle-cities"
            onClick={() => setShowCitiesOverlay(!showCitiesOverlay)}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium shrink-0 cursor-pointer ${
              showCitiesOverlay
                ? 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800'
            }`}
            title="Mostra / Nascondi città"
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Città</span>
          </button>
        </div>
      )}

      {/* Main Interactive OpenLayers Map Area */}
      <div
        id="aviation-map-container"
        className="relative flex-1 w-full h-full overflow-hidden select-none bg-[#070f1e]"
      >
        <div ref={mapTargetRef} className="w-full h-full" />

        {/* Top-left Territory Overlay */}
        {telemetry?.currentTerritory && (
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-slate-900/85 border border-slate-700/60 rounded-lg backdrop-blur-md text-[11px] text-slate-300 pointer-events-none z-10 shadow-lg">
            <Navigation className="w-3 h-3 text-amber-400" />
            <span>
              Sorvolo: <strong className="text-slate-100">{telemetry.currentTerritory}</strong>
            </span>
          </div>
        )}

        {/* Floating Fullscreen Exit + Minimal Controls when in Full Screen Mode */}
        {isFullscreen && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              id="btn-fullscreen-recenter"
              onClick={recenterOnAircraft}
              className={`p-2 rounded-xl border backdrop-blur-md shadow-xl transition-all cursor-pointer ${
                isFollowingAircraft
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                  : 'bg-slate-900/90 text-cyan-400 border-slate-700 hover:bg-slate-800'
              }`}
              title="Centra sull'aereo"
            >
              <Crosshair className="w-4 h-4" />
            </button>

            <button
              id="btn-exit-map-fullscreen"
              onClick={onToggleFullscreen}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/95 hover:bg-slate-800 text-white border border-cyan-400/60 text-xs font-bold backdrop-blur-md shadow-2xl transition-all cursor-pointer"
              title="Torna alla visualizzazione compatta con dashboard e controlli"
            >
              <Minimize2 className="w-4 h-4 text-cyan-400" />
              <span>Vista Compatta</span>
            </button>
          </div>
        )}
      </div>

      {/* OpenLayers Offline Tile Downloader & Coverage Modal */}
      <OfflineMapInfoModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        activeRoute={activeRoute}
        activeTileStyle={activeTileStyle}
        onChangeTileStyle={(style) => onUpdateSettings({ mapTileStyle: style })}
        onCacheUpdated={refreshCachedTileCount}
      />
    </div>
  );
};
