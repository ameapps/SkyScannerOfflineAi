import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FlightRoute, GPSLocation, FlightTelemetry, AppSettings, FlightSession } from './types';
import { INITIAL_PRESET_ROUTES } from './data/presetRoutes';
import { AviationMap } from './components/AviationMap';
import { FlightHUD } from './components/FlightHUD';
import { FlightControlBar } from './components/FlightControlBar';
import { RouteSettingsModal } from './components/RouteSettingsModal';
import { RouteQuickSelector } from './components/RouteQuickSelector';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ConfirmActionModal, ConfirmDialogConfig } from './components/ConfirmActionModal';
import {
  calculateFlightTelemetry,
  interpolateGreatCirclePoint,
  calculateHaversineDistanceKm,
  calculateBearing,
  projectPositionOnRoute
} from './utils/aviationMath';
import { AlertCircle } from 'lucide-react';

const STORAGE_ROUTES_KEY = 'skytracker_routes_v1';
const STORAGE_ACTIVE_ROUTE_KEY = 'skytracker_active_route_v1';
const STORAGE_SETTINGS_KEY = 'skytracker_settings_v1';
const STORAGE_SESSION_KEY = 'skytracker_session_v1';

const DEFAULT_SETTINGS: AppSettings = {
  unitSystem: 'metric',
  mapTheme: 'aero-dark',
  mapTileStyle: 'carto-dark',
  showAirports: true,
  showCities: true,
  showWaypoints: true,
  showRangeRings: true,
  showRealGpsModeButton: false,
  autoCenterOnAircraft: true,
  soundAlerts: false,
  simulationSpeed: 5
};

function computeLiveProgress(
  anchorProgress: number,
  anchorTimestamp: number,
  scheduledDurationMinutes: number,
  speedMultiplier: number,
  isPaused: boolean,
  now: number
): number {
  const clampedAnchor = Math.max(0, Math.min(1, anchorProgress));
  if (isPaused || clampedAnchor >= 1) return clampedAnchor;
  const elapsedSec = Math.max(0, (now - anchorTimestamp) / 1000);
  const totalDurationSec = (scheduledDurationMinutes || 120) * 60;
  return Math.min(1, clampedAnchor + (elapsedSec / totalDurationSec) * speedMultiplier);
}

function computeSimulatedLocation(route: FlightRoute, progress: number, now: number): GPSLocation {
  const clamped = Math.max(0, Math.min(1, progress));
  const pt = interpolateGreatCirclePoint(
    route.departure.lat,
    route.departure.lon,
    route.destination.lat,
    route.destination.lon,
    clamped
  );
  const hdg = calculateBearing(pt.lat, pt.lon, route.destination.lat, route.destination.lon);

  let alt = 11000;
  if (clamped < 0.15) {
    alt = 200 + (clamped / 0.15) * 10800;
  } else if (clamped > 0.85) {
    alt = 200 + ((1 - clamped) / 0.15) * 10800;
  }

  let spd = 840;
  if (clamped < 0.1) {
    spd = 250 + (clamped / 0.1) * 590;
  } else if (clamped > 0.88) {
    spd = 250 + ((1 - clamped) / 0.12) * 590;
  }

  return {
    lat: pt.lat,
    lon: pt.lon,
    altitudeMeters: alt,
    speedKmh: spd,
    heading: hdg,
    accuracy: 4,
    timestamp: now
  };
}

function loadInitialRoutes(): FlightRoute[] {
  try {
    const saved = localStorage.getItem(STORAGE_ROUTES_KEY);
    if (saved) {
      const parsed: FlightRoute[] = JSON.parse(saved);
      const customRoutes = parsed.filter((r) => r.isCustom);
      return [...INITIAL_PRESET_ROUTES, ...customRoutes];
    }
  } catch (e) {
    console.warn('Could not load saved routes', e);
  }
  return INITIAL_PRESET_ROUTES;
}

function loadRestoredSession(routesList: FlightRoute[]): {
  routeId: string;
  mode: 'real-gps' | 'simulation';
  flightStartTime: number;
  simProgress: number;
  realAnchorProgress: number;
  realAnchorTimestamp: number;
  liveProgress: number;
  isPreviewing: boolean;
  sliderHistory: number[];
  sliderHistoryIndex: number;
  isSimPaused: boolean;
  simSpeedMultiplier: number;
  autoGpsInSim: boolean;
  currentLocation: GPSLocation;
  flightTrail: { lat: number; lon: number }[];
} {
  const now = Date.now();
  let savedSession: FlightSession | null = null;
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (raw) {
      savedSession = JSON.parse(raw);
    }
  } catch {
    savedSession = null;
  }

  let savedActiveRouteId: string | null = null;
  try {
    savedActiveRouteId = localStorage.getItem(STORAGE_ACTIVE_ROUTE_KEY);
  } catch {
    savedActiveRouteId = null;
  }

  const targetRouteId = savedSession?.routeId || savedActiveRouteId || 'route_mxp2_ath';
  const route = routesList.find((r) => r.id === targetRouteId) || routesList[0];

  if (savedSession && route) {
    const mode = savedSession.mode === 'real-gps' ? 'real-gps' : 'simulation';
    const isSimPaused = Boolean(savedSession.isSimPaused);
    const simSpeedMultiplier = savedSession.simSpeedMultiplier || 5;
    const isPreviewing = Boolean(savedSession.isPreviewing);
    const restoredTrail = Array.isArray(savedSession.flightTrail) ? [...savedSession.flightTrail] : [];

    const sliderHistory = Array.isArray(savedSession.sliderHistory)
      ? savedSession.sliderHistory.filter((n) => typeof n === 'number' && !Number.isNaN(n))
      : [];
    const sliderHistoryIndex =
      typeof savedSession.sliderHistoryIndex === 'number' &&
      savedSession.sliderHistoryIndex >= 0 &&
      savedSession.sliderHistoryIndex < sliderHistory.length
        ? savedSession.sliderHistoryIndex
        : sliderHistory.length - 1;

    const savedAnchorProgress =
      typeof savedSession.realAnchorProgress === 'number'
        ? savedSession.realAnchorProgress
        : typeof savedSession.simProgress === 'number'
          ? savedSession.simProgress
          : 0;
    const savedAnchorTimestamp = savedSession.realAnchorTimestamp || savedSession.lastSavedAt || now;

    if (mode === 'simulation') {
      const liveProgress = computeLiveProgress(
        savedAnchorProgress,
        savedAnchorTimestamp,
        route.scheduledDurationMinutes,
        simSpeedMultiplier,
        isSimPaused,
        now
      );

      const displayedProgress =
        isPreviewing && typeof savedSession.simProgress === 'number'
          ? Math.max(0, Math.min(1, savedSession.simProgress))
          : liveProgress;

      // Backfill intermediate trail points for live progression while browser was closed
      if (!isSimPaused && liveProgress > savedAnchorProgress) {
        const steps = Math.min(24, Math.max(1, Math.ceil((liveProgress - savedAnchorProgress) * 60)));
        for (let i = 1; i <= steps; i++) {
          const frac = savedAnchorProgress + ((liveProgress - savedAnchorProgress) * i) / steps;
          const pt = interpolateGreatCirclePoint(
            route.departure.lat,
            route.departure.lon,
            route.destination.lat,
            route.destination.lon,
            frac
          );
          restoredTrail.push({ lat: pt.lat, lon: pt.lon });
        }
      }

      const trimmedTrail = restoredTrail.slice(-250);
      const location = computeSimulatedLocation(route, displayedProgress, now);
      const simulatedElapsedMs = (route.scheduledDurationMinutes || 120) * displayedProgress * 60 * 1000;

      return {
        routeId: route.id,
        mode,
        flightStartTime: now - simulatedElapsedMs,
        simProgress: displayedProgress,
        realAnchorProgress: liveProgress,
        realAnchorTimestamp: now,
        liveProgress,
        isPreviewing,
        sliderHistory,
        sliderHistoryIndex,
        isSimPaused,
        simSpeedMultiplier,
        autoGpsInSim: Boolean(savedSession.autoGpsInSim),
        currentLocation: location,
        flightTrail: trimmedTrail
      };
    } else {
      const location = savedSession.lastLocation
        ? { ...savedSession.lastLocation, timestamp: now }
        : computeSimulatedLocation(route, 0, now);

      return {
        routeId: route.id,
        mode,
        flightStartTime: savedSession.flightStartTime || now,
        simProgress: savedAnchorProgress,
        realAnchorProgress: savedAnchorProgress,
        realAnchorTimestamp: savedAnchorTimestamp,
        liveProgress: savedAnchorProgress,
        isPreviewing: false,
        sliderHistory,
        sliderHistoryIndex,
        isSimPaused,
        simSpeedMultiplier,
        autoGpsInSim: Boolean(savedSession.autoGpsInSim),
        currentLocation: location,
        flightTrail: restoredTrail.slice(-250)
      };
    }
  }

  // First-time default session: starts cleanly at 0% (takeoff)
  const defaultLoc = route
    ? computeSimulatedLocation(route, 0, now)
    : {
        lat: 45.642,
        lon: 8.723,
        altitudeMeters: 200,
        speedKmh: 250,
        heading: 130,
        accuracy: 5,
        timestamp: now
      };

  return {
    routeId: route ? route.id : 'route_mxp2_ath',
    mode: 'simulation',
    flightStartTime: now,
    simProgress: 0,
    realAnchorProgress: 0,
    realAnchorTimestamp: now,
    liveProgress: 0,
    isPreviewing: false,
    sliderHistory: [],
    sliderHistoryIndex: -1,
    isSimPaused: false,
    simSpeedMultiplier: 1,
    autoGpsInSim: false,
    currentLocation: defaultLoc,
    flightTrail: [{ lat: defaultLoc.lat, lon: defaultLoc.lon }]
  };
}

export default function App() {
  // 1. Routes & Restored Session Bootstrap
  const [routes, setRoutes] = useState<FlightRoute[]>(() => loadInitialRoutes());
  const initialSessionRef = useRef<ReturnType<typeof loadRestoredSession> | null>(null);
  if (!initialSessionRef.current) {
    initialSessionRef.current = loadRestoredSession(routes);
  }
  const init = initialSessionRef.current;

  const [activeRouteId, setActiveRouteId] = useState<string>(init.routeId);
  const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0] || null;

  // 2. Settings State
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SETTINGS;
  });

  // 3. Navigation / Geolocation / Persisted Flight Session State
  const [mode, setMode] = useState<'real-gps' | 'simulation'>(init.mode);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [flightStartTime, setFlightStartTime] = useState<number>(init.flightStartTime);

  // Real anchored flight state (always ticks in real time unless paused)
  const [realAnchorProgress, setRealAnchorProgress] = useState<number>(init.realAnchorProgress);
  const [realAnchorTimestamp, setRealAnchorTimestamp] = useState<number>(init.realAnchorTimestamp);
  const [liveProgress, setLiveProgress] = useState<number>(init.liveProgress);

  // Displayed slider state + full atomic Undo/Redo list
  const [simProgress, setSimProgress] = useState<number>(init.simProgress);
  const [isPreviewing, setIsPreviewing] = useState<boolean>(init.isPreviewing);
  const [historyState, setHistoryState] = useState<{ items: number[]; index: number }>({
    items: init.sliderHistory,
    index: init.sliderHistoryIndex
  });

  const [isSimPaused, setIsSimPaused] = useState<boolean>(init.isSimPaused);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState<number>(init.simSpeedMultiplier);
  const [autoGpsInSim, setAutoGpsInSim] = useState<boolean>(init.autoGpsInSim);
  const [isAutoGpsLocked, setIsAutoGpsLocked] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<GPSLocation>(init.currentLocation);
  const [flightTrail, setFlightTrail] = useState<{ lat: number; lon: number }[]>(init.flightTrail);

  const lastAutoGpsFixTimeRef = useRef<number>(0);

  // Calculated Telemetry
  const [telemetry, setTelemetry] = useState<FlightTelemetry | null>(null);

  // UI Modals & Fullscreen Map State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isQuickSelectorOpen, setIsQuickSelectorOpen] = useState<boolean>(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null);

  // If user hides the GPS Reale button in preferences, fall back cleanly to simulation mode
  useEffect(() => {
    if (!settings.showRealGpsModeButton && mode === 'real-gps') {
      setMode('simulation');
    }
  }, [settings.showRealGpsModeButton, mode]);

  // Allow Escape key to exit full-screen map mode
  useEffect(() => {
    if (!isMapFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMapFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMapFullscreen]);

  // Keep latest session state in ref for flush on visibilitychange / pagehide
  const sessionSnapshotRef = useRef<FlightSession>({
    routeId: activeRouteId,
    mode,
    flightStartTime,
    lastSavedAt: Date.now(),
    simProgress,
    realAnchorProgress,
    realAnchorTimestamp,
    isPreviewing,
    sliderHistory: historyState.items,
    sliderHistoryIndex: historyState.index,
    isSimPaused,
    simSpeedMultiplier,
    autoGpsInSim,
    lastLocation: currentLocation,
    flightTrail
  });

  useEffect(() => {
    const trimmedItems = historyState.items.slice(-2000);
    const offset = historyState.items.length - trimmedItems.length;
    const adjustedIndex =
      trimmedItems.length === 0 ? -1 : Math.max(0, Math.min(trimmedItems.length - 1, historyState.index - offset));

    sessionSnapshotRef.current = {
      routeId: activeRouteId,
      mode,
      flightStartTime,
      lastSavedAt: Date.now(),
      simProgress,
      realAnchorProgress,
      realAnchorTimestamp,
      isPreviewing,
      sliderHistory: trimmedItems,
      sliderHistoryIndex: adjustedIndex,
      isSimPaused,
      simSpeedMultiplier,
      autoGpsInSim,
      lastLocation: currentLocation,
      flightTrail: flightTrail.slice(-250)
    };
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionSnapshotRef.current));
    } catch {}
  }, [
    activeRouteId,
    mode,
    flightStartTime,
    simProgress,
    realAnchorProgress,
    realAnchorTimestamp,
    isPreviewing,
    historyState,
    isSimPaused,
    simSpeedMultiplier,
    autoGpsInSim,
    currentLocation,
    flightTrail
  ]);

  // Flush session when app is backgrounded/closed and recalculate liveProgress immediately on resume
  useEffect(() => {
    const flushSession = () => {
      try {
        localStorage.setItem(
          STORAGE_SESSION_KEY,
          JSON.stringify({
            ...sessionSnapshotRef.current,
            lastSavedAt: Date.now()
          })
        );
      } catch {}
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushSession();
      } else if (document.visibilityState === 'visible' && activeRoute) {
        const snap = sessionSnapshotRef.current;
        if (snap.mode === 'simulation' && !snap.isSimPaused) {
          const now = Date.now();
          const nextLive = computeLiveProgress(
            snap.realAnchorProgress ?? snap.simProgress,
            snap.realAnchorTimestamp ?? snap.lastSavedAt,
            activeRoute.scheduledDurationMinutes,
            snap.simSpeedMultiplier,
            false,
            now
          );
          setLiveProgress(nextLive);
          if (!snap.isPreviewing) {
            setSimProgress(nextLive);
          }
        }
      }
    };

    window.addEventListener('pagehide', flushSession);
    window.addEventListener('beforeunload', flushSession);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', flushSession);
      window.removeEventListener('beforeunload', flushSession);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeRoute]);

  // Persist routes, active route, and settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(routes));
    } catch {}
  }, [routes]);

  useEffect(() => {
    try {
      if (activeRouteId) localStorage.setItem(STORAGE_ACTIVE_ROUTE_KEY, activeRouteId);
    } catch {}
  }, [activeRouteId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // Append point to persisted trail whenever aircraft moves > 2 km
  const appendTrailPoint = useCallback((lat: number, lon: number) => {
    setFlightTrail((prev) => {
      const last = prev[prev.length - 1];
      if (!last || calculateHaversineDistanceKm(last.lat, last.lon, lat, lon) > 2) {
        const next = [...prev, { lat, lon }];
        return next.length > 250 ? next.slice(-250) : next;
      }
      return prev;
    });
  }, []);

  // Real GPS Geolocation Watcher (Active when mode === 'real-gps')
  useEffect(() => {
    if (mode !== 'real-gps') return;

    if (!('geolocation' in navigator)) {
      setGpsError('Geolocalizzazione non supportata dal browser.');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsError(null);
        setGpsAccuracy(pos.coords.accuracy || 10);

        const speedKmh =
          pos.coords.speed !== null && pos.coords.speed !== undefined
            ? Math.round(pos.coords.speed * 3.6)
            : null;

        const nextLoc: GPSLocation = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          altitudeMeters: pos.coords.altitude ?? null,
          speedKmh,
          heading: pos.coords.heading ?? null,
          accuracy: pos.coords.accuracy ?? null,
          timestamp: pos.timestamp || Date.now()
        };

        setCurrentLocation(nextLoc);
        appendTrailPoint(nextLoc.lat, nextLoc.lon);
      },
      (err) => {
        console.warn('GPS Geolocation error:', err);
        setGpsError(
          err.code === 1
            ? 'Permesso GPS negato. Abilita la geolocalizzazione per tracciare il volo.'
            : 'Ricerca segnale satellitare GPS in corso (Modalità Aereo)...'
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 2000,
        timeout: 10000
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [mode, appendTrailPoint]);

  // Hybrid Auto-GPS Probe in Simulation Mode
  useEffect(() => {
    if (mode !== 'simulation' || !autoGpsInSim) {
      setIsAutoGpsLocked(false);
      lastAutoGpsFixTimeRef.current = 0;
      return;
    }

    if (!('geolocation' in navigator)) {
      setIsAutoGpsLocked(false);
      return;
    }

    const GPS_FRESHNESS_MS = 12000;

    const handleGpsFix = (pos: GeolocationPosition) => {
      const now = Date.now();
      lastAutoGpsFixTimeRef.current = now;
      setIsAutoGpsLocked(true);
      setGpsAccuracy(pos.coords.accuracy ?? 10);

      const speedKmh =
        pos.coords.speed !== null && pos.coords.speed !== undefined
          ? Math.round(pos.coords.speed * 3.6)
          : null;

      const realLoc: GPSLocation = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        altitudeMeters: pos.coords.altitude ?? null,
        speedKmh,
        heading: pos.coords.heading ?? null,
        accuracy: pos.coords.accuracy ?? null,
        timestamp: pos.timestamp || now
      };

      // Update real flight anchor from live GPS fix
      if (activeRoute) {
        const proj = projectPositionOnRoute(
          realLoc.lat,
          realLoc.lon,
          activeRoute.departure.lat,
          activeRoute.departure.lon,
          activeRoute.destination.lat,
          activeRoute.destination.lon
        );
        setRealAnchorProgress(proj.projectedFraction);
        setRealAnchorTimestamp(now);
        setLiveProgress(proj.projectedFraction);

        // Only move displayed marker if user is not currently inspecting another slider point
        if (!sessionSnapshotRef.current.isPreviewing) {
          setCurrentLocation(realLoc);
          setSimProgress(proj.projectedFraction);
          appendTrailPoint(realLoc.lat, realLoc.lon);
        }
      } else if (!sessionSnapshotRef.current.isPreviewing) {
        setCurrentLocation(realLoc);
        appendTrailPoint(realLoc.lat, realLoc.lon);
      }
    };

    const handleGpsMiss = () => {
      if (Date.now() - lastAutoGpsFixTimeRef.current > GPS_FRESHNESS_MS) {
        setIsAutoGpsLocked(false);
      }
    };

    const watchId = navigator.geolocation.watchPosition(handleGpsFix, handleGpsMiss, {
      enableHighAccuracy: true,
      maximumAge: 3000,
      timeout: 6000
    });

    const probeInterval = setInterval(() => {
      const age = Date.now() - lastAutoGpsFixTimeRef.current;
      if (age > GPS_FRESHNESS_MS) {
        setIsAutoGpsLocked(false);
      }
      if (age > 4500) {
        navigator.geolocation.getCurrentPosition(handleGpsFix, handleGpsMiss, {
          enableHighAccuracy: true,
          maximumAge: 2000,
          timeout: 4500
        });
      }
    }, 5000);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(probeInterval);
    };
  }, [mode, autoGpsInSim, activeRoute, appendTrailPoint]);

  // Real-Time Flight Timeline Loop (always updates liveProgress; updates simProgress when not previewing)
  useEffect(() => {
    if (mode !== 'simulation' || isSimPaused || !activeRoute) return;

    const interval = setInterval(() => {
      const now = Date.now();
      if (autoGpsInSim && now - lastAutoGpsFixTimeRef.current <= 12000) {
        return;
      }

      const nextLive = computeLiveProgress(
        realAnchorProgress,
        realAnchorTimestamp,
        activeRoute.scheduledDurationMinutes,
        simSpeedMultiplier,
        false,
        now
      );
      setLiveProgress(nextLive);

      if (!isPreviewing) {
        setSimProgress(nextLive);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [
    mode,
    isSimPaused,
    activeRoute,
    realAnchorProgress,
    realAnchorTimestamp,
    simSpeedMultiplier,
    autoGpsInSim,
    isPreviewing
  ]);

  // Sync simulated location when simProgress changes (unless locked to real Auto-GPS while not previewing)
  useEffect(() => {
    if (mode === 'simulation' && activeRoute) {
      if (!isPreviewing && autoGpsInSim && Date.now() - lastAutoGpsFixTimeRef.current <= 12000) {
        return;
      }
      const now = Date.now();
      const loc = computeSimulatedLocation(activeRoute, simProgress, now);
      const simulatedElapsedMinutes = activeRoute.scheduledDurationMinutes * simProgress;
      setFlightStartTime(now - simulatedElapsedMinutes * 60 * 1000);
      setCurrentLocation(loc);
      if (!isPreviewing) {
        appendTrailPoint(loc.lat, loc.lon);
      }
    }
  }, [simProgress, activeRoute, mode, autoGpsInSim, isPreviewing, appendTrailPoint]);

  // Recalculate Flight Telemetry whenever location or route changes
  useEffect(() => {
    if (!activeRoute || !currentLocation) return;

    const telem = calculateFlightTelemetry(
      activeRoute,
      currentLocation,
      flightStartTime,
      telemetry
    );
    setTelemetry(telem);
  }, [currentLocation, activeRoute, flightStartTime]);

  // --- Slider Undo / Redo / Anchor / Return-to-Real Handlers ---

  // Live preview while dragging or clicking slider
  const handlePreviewSimProgress = (progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    setIsPreviewing(true);
    setSimProgress(clamped);
  };

  // Push completed click/drag onto the unlimited Undo/Redo history list
  const handleCommitSliderJump = (fromProgress: number, toProgress: number) => {
    const fromClamped = Math.max(0, Math.min(1, fromProgress));
    const toClamped = Math.max(0, Math.min(1, toProgress));
    if (Math.abs(toClamped - fromClamped) < 0.0005) return;

    setHistoryState((prev) => {
      const base =
        prev.index >= 0 && prev.index < prev.items.length
          ? prev.items.slice(0, prev.index + 1)
          : [];

      const next = [...base];
      if (next.length === 0 || Math.abs(next[next.length - 1] - fromClamped) >= 0.0005) {
        next.push(fromClamped);
      }
      next.push(toClamped);
      return { items: next, index: next.length - 1 };
    });
  };

  const handleSliderUndo = () => {
    if (historyState.index <= 0) return;
    const nextIdx = historyState.index - 1;
    const targetProgress = historyState.items[nextIdx];
    setHistoryState((prev) => ({ ...prev, index: nextIdx }));
    setIsPreviewing(true);
    setSimProgress(targetProgress);
  };

  const handleSliderRedo = () => {
    if (historyState.index < 0 || historyState.index >= historyState.items.length - 1) return;
    const nextIdx = historyState.index + 1;
    const targetProgress = historyState.items[nextIdx];
    setHistoryState((prev) => ({ ...prev, index: nextIdx }));
    setIsPreviewing(true);
    setSimProgress(targetProgress);
  };

  // Determine whether an active flight already has meaningful progress worth protecting
  const hasActiveFlightProgress = (): boolean => {
    if (mode === 'simulation') {
      return liveProgress > 0.005 || flightTrail.length > 2;
    }
    return flightTrail.length > 2 || Date.now() - flightStartTime > 60 * 1000;
  };

  // Fix/anchor the currently inspected slider position as the NEW real flight position
  const executeAnchorCurrentPosition = () => {
    const now = Date.now();
    const target = Math.max(0, Math.min(1, simProgress));
    setRealAnchorProgress(target);
    setRealAnchorTimestamp(now);
    setLiveProgress(target);
    setIsPreviewing(false);
    if (activeRoute) {
      const loc = computeSimulatedLocation(activeRoute, target, now);
      setFlightTrail([{ lat: loc.lat, lon: loc.lon }]);
    }
  };

  const handleAnchorCurrentPosition = () => {
    if (Math.abs(simProgress - liveProgress) <= 0.005) {
      setIsPreviewing(false);
      return;
    }

    if (hasActiveFlightProgress()) {
      const targetPct = Math.round(simProgress * 100);
      const currentPct = Math.round(liveProgress * 100);
      setConfirmDialog({
        title: 'Sovrascrivere la posizione reale?',
        message: `Vuoi impostare ${targetPct}% come nuova posizione reale del volo? Il riferimento attuale (${currentPct}%) e la traccia precedente verranno sostituiti.`,
        confirmLabel: `Fissa al ${targetPct}%`,
        tone: 'warning',
        onConfirm: executeAnchorCurrentPosition
      });
      return;
    }

    executeAnchorCurrentPosition();
  };

  // Jump slider back to the true ticking flight progress (preserving history so Undo can revisit preview)
  const handleReturnToRealPosition = () => {
    const now = Date.now();
    const trueProgress = activeRoute
      ? computeLiveProgress(
          realAnchorProgress,
          realAnchorTimestamp,
          activeRoute.scheduledDurationMinutes,
          simSpeedMultiplier,
          isSimPaused,
          now
        )
      : liveProgress;

    if (Math.abs(simProgress - trueProgress) >= 0.0005) {
      handleCommitSliderJump(simProgress, trueProgress);
    }

    setLiveProgress(trueProgress);
    setSimProgress(trueProgress);
    setIsPreviewing(false);
  };

  // Toggle Play / Pause while baking current liveProgress into the anchor
  const handleToggleSimPlay = () => {
    const now = Date.now();
    const currentLive = activeRoute
      ? computeLiveProgress(
          realAnchorProgress,
          realAnchorTimestamp,
          activeRoute.scheduledDurationMinutes,
          simSpeedMultiplier,
          isSimPaused,
          now
        )
      : liveProgress;

    setRealAnchorProgress(currentLive);
    setRealAnchorTimestamp(now);
    setLiveProgress(currentLive);
    setIsSimPaused(!isSimPaused);
  };

  // Change Simulation Speed while baking current liveProgress into the anchor (prevents sudden jump)
  const handleChangeSimSpeed = (newSpeed: number) => {
    const now = Date.now();
    const currentLive = activeRoute
      ? computeLiveProgress(
          realAnchorProgress,
          realAnchorTimestamp,
          activeRoute.scheduledDurationMinutes,
          simSpeedMultiplier,
          isSimPaused,
          now
        )
      : liveProgress;

    setRealAnchorProgress(currentLive);
    setRealAnchorTimestamp(now);
    setLiveProgress(currentLive);
    setSimSpeedMultiplier(newSpeed);
  };

  // Handlers for Routes & Session Management (with confirmation protection for active flights)
  const executeSelectRoute = (route: FlightRoute) => {
    const now = Date.now();
    setActiveRouteId(route.id);
    setFlightStartTime(now);
    setRealAnchorProgress(0);
    setRealAnchorTimestamp(now);
    setLiveProgress(0);
    setSimProgress(0);
    setIsPreviewing(false);
    setHistoryState({ items: [], index: -1 });
    const startLoc = computeSimulatedLocation(route, 0, now);
    setFlightTrail([{ lat: startLoc.lat, lon: startLoc.lon }]);
    setIsQuickSelectorOpen(false);
    setIsSettingsOpen(false);
  };

  const handleSelectRoute = (route: FlightRoute) => {
    if (route.id === activeRouteId) {
      setIsQuickSelectorOpen(false);
      setIsSettingsOpen(false);
      return;
    }

    if (hasActiveFlightProgress()) {
      const pct = Math.round(liveProgress * 100);
      const currentLabel = activeRoute
        ? `${activeRoute.departure.iata} ➔ ${activeRoute.destination.iata}`
        : 'il volo attuale';
      setConfirmDialog({
        title: 'Avviare un nuovo volo su un’altra rotta?',
        message: `Hai già un viaggio in corso (${currentLabel}${mode === 'simulation' ? ` al ${pct}%` : ''}). Passando a ${route.departure.iata} ➔ ${route.destination.iata} l'avanzamento attuale andrà perso.`,
        confirmLabel: 'Cambia Rotta',
        tone: 'warning',
        onConfirm: () => executeSelectRoute(route)
      });
      return;
    }

    executeSelectRoute(route);
  };

  const executeResetFlightSession = () => {
    const now = Date.now();
    setFlightStartTime(now);
    if (mode === 'simulation') {
      setRealAnchorProgress(0);
      setRealAnchorTimestamp(now);
      setLiveProgress(0);
      setSimProgress(0);
      setIsPreviewing(false);
      setHistoryState({ items: [], index: -1 });
      if (activeRoute) {
        setFlightTrail([{ lat: activeRoute.departure.lat, lon: activeRoute.departure.lon }]);
      } else {
        setFlightTrail([]);
      }
    } else {
      setFlightTrail(currentLocation ? [{ lat: currentLocation.lat, lon: currentLocation.lon }] : []);
    }
  };

  const handleResetFlightSession = () => {
    if (hasActiveFlightProgress()) {
      const pct = Math.round(liveProgress * 100);
      const routeLabel = activeRoute
        ? `${activeRoute.departure.iata} ➔ ${activeRoute.destination.iata}`
        : 'questo volo';
      setConfirmDialog({
        title: 'Riavviare il volo da capo?',
        message: `Sei sicuro di voler avviare un nuovo viaggio su ${routeLabel}? Lo stato di avanzamento attuale${mode === 'simulation' ? ` (${pct}%)` : ''} e la traccia percorsa andranno persi.`,
        confirmLabel: 'Riavvia da 0%',
        tone: 'danger',
        onConfirm: executeResetFlightSession
      });
      return;
    }

    executeResetFlightSession();
  };

  const handleAddRoute = (newRoute: FlightRoute) => {
    setRoutes((prev) => [newRoute, ...prev]);
  };

  const executeDeleteRoute = (routeId: string) => {
    const remaining = routes.filter((r) => r.id !== routeId);
    setRoutes(remaining);
    if (activeRouteId === routeId && remaining.length > 0) {
      executeSelectRoute(remaining[0]);
    }
  };

  const handleDeleteRoute = (routeId: string) => {
    if (activeRouteId === routeId && hasActiveFlightProgress()) {
      const pct = Math.round(liveProgress * 100);
      setConfirmDialog({
        title: 'Eliminare la rotta in corso?',
        message: `Questa rotta è attualmente in uso${mode === 'simulation' ? ` (${pct}% completato)` : ''}. Eliminandola perderai lo stato di avanzamento del volo attuale.`,
        confirmLabel: 'Elimina Rotta',
        tone: 'danger',
        onConfirm: () => executeDeleteRoute(routeId)
      });
      return;
    }

    executeDeleteRoute(routeId);
  };

  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const canUndo = historyState.index > 0;
  const canRedo = historyState.index >= 0 && historyState.index < historyState.items.length - 1;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Top Heads-Up Display (HUD) — hidden in full-screen map mode */}
      {!isMapFullscreen && (
        <FlightHUD
          activeRoute={activeRoute}
          telemetry={telemetry}
          unitSystem={settings.unitSystem}
          onOpenRouteSelector={() => setIsQuickSelectorOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {/* PWA Offline Mode Banner (visible only when offline and not full-screen) */}
      {!isMapFullscreen && <OfflineIndicator />}

      {/* GPS Warning Banner if any */}
      {!isMapFullscreen && mode === 'real-gps' && gpsError && (
        <div className="px-4 py-2 bg-amber-950/80 border-b border-amber-500/40 text-amber-300 text-xs flex items-center gap-2 shrink-0">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Main Full-Screen OpenLayers Map Area */}
      <main className="flex-1 relative w-full h-full overflow-hidden">
        <AviationMap
          activeRoute={activeRoute}
          allRoutes={routes}
          currentLocation={currentLocation}
          flightTrail={flightTrail}
          telemetry={telemetry}
          settings={settings}
          isFullscreen={isMapFullscreen}
          onToggleFullscreen={() => setIsMapFullscreen((prev) => !prev)}
          onUpdateSettings={handleUpdateSettings}
          onSelectRoute={handleSelectRoute}
        />
      </main>

      {/* Bottom Flight Control Bar — hidden in full-screen map mode */}
      {!isMapFullscreen && (
        <FlightControlBar
          isSimulating={mode === 'simulation'}
          isSimPaused={isSimPaused}
          simProgress={simProgress}
          liveProgress={liveProgress}
          isPreviewing={isPreviewing}
          canUndo={canUndo}
          canRedo={canRedo}
          undoCount={Math.max(0, historyState.index)}
          redoCount={historyState.index >= 0 ? Math.max(0, historyState.items.length - 1 - historyState.index) : 0}
          onSliderUndo={handleSliderUndo}
          onSliderRedo={handleSliderRedo}
          onAnchorCurrentPosition={handleAnchorCurrentPosition}
          onReturnToRealPosition={handleReturnToRealPosition}
          onCommitSliderJump={handleCommitSliderJump}
          simSpeedMultiplier={simSpeedMultiplier}
          autoGpsInSim={autoGpsInSim}
          isAutoGpsLocked={isAutoGpsLocked}
          onToggleAutoGpsInSim={(enabled) => setAutoGpsInSim(enabled)}
          onToggleSimPlay={handleToggleSimPlay}
          onResetSim={handleResetFlightSession}
          onChangeSimProgress={handlePreviewSimProgress}
          onChangeSimSpeed={handleChangeSimSpeed}
          onToggleMode={(m) => setMode(m)}
          mode={mode}
          showRealGpsModeButton={Boolean(settings.showRealGpsModeButton)}
          gpsAccuracy={gpsAccuracy}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {/* Settings & Route Creation Modal */}
      <RouteSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        routes={routes}
        activeRouteId={activeRouteId}
        onSelectRoute={handleSelectRoute}
        onAddRoute={handleAddRoute}
        onDeleteRoute={handleDeleteRoute}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Route Quick Selector Drawer */}
      <RouteQuickSelector
        isOpen={isQuickSelectorOpen}
        onClose={() => setIsQuickSelectorOpen(false)}
        routes={routes}
        activeRouteId={activeRouteId}
        onSelectRoute={handleSelectRoute}
        onOpenNewRouteModal={() => setIsSettingsOpen(true)}
      />

      {/* Guard Confirmation Modal for Destructive Flight Actions */}
      <ConfirmActionModal
        dialog={confirmDialog}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
}
