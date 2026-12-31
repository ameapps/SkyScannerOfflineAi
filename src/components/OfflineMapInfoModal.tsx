import React, { useEffect, useState, useRef } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  WifiOff,
  Map as MapIcon,
  Compass,
  Globe2,
  Plane,
  Download,
  Trash2,
  HardDrive,
  StopCircle,
  Loader2,
  Layers
} from 'lucide-react';
import { EUROPE_LANDMASSES, EUROPE_CITIES, EUROPE_NAVAIDS } from '../data/europeMapData';
import { EUROPEAN_AIRPORTS } from '../data/airportsData';
import { FlightRoute, TileStyleId } from '../types';
import {
  TILE_STYLES,
  TileCacheStats,
  TileDownloadProgress,
  getItalyGreeceCorridorTiles,
  getRouteCorridorTiles,
  getEuropeOverviewTiles,
  getTileCacheStats,
  downloadTilesBatch,
  clearTileCache
} from '../utils/offlineTileStore';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineMapInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeRoute: FlightRoute | null;
  activeTileStyle: TileStyleId;
  onChangeTileStyle: (style: TileStyleId) => void;
  onCacheUpdated?: () => void;
}

export const OfflineMapInfoModal: React.FC<OfflineMapInfoModalProps> = ({
  isOpen,
  onClose,
  activeRoute,
  activeTileStyle,
  onChangeTileStyle,
  onCacheUpdated
}) => {
  const isOnline = useOnlineStatus();
  const [stats, setStats] = useState<TileCacheStats>({
    totalTiles: 0,
    byStyle: {},
    estimatedMb: 0,
    isPersisted: false
  });
  const [downloadStyle, setDownloadStyle] = useState<TileStyleId>(
    activeTileStyle === 'vector-only' ? 'carto-dark' : activeTileStyle
  );
  const [progress, setProgress] = useState<TileDownloadProgress | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refreshStats = async () => {
    const s = await getTileCacheStats();
    setStats(s);
    onCacheUpdated?.();
  };

  useEffect(() => {
    if (isOpen) {
      refreshStats();
      if (activeTileStyle !== 'vector-only') {
        setDownloadStyle(activeTileStyle);
      }
    }
  }, [isOpen, activeTileStyle]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!isOpen) return null;

  const italyGreeceTiles = getItalyGreeceCorridorTiles();
  const activeRouteTiles = activeRoute ? getRouteCorridorTiles(activeRoute) : [];
  const europeOverviewTiles = getEuropeOverviewTiles();

  const startDownload = async (tiles: ReturnType<typeof getItalyGreeceCorridorTiles>, label: string) => {
    if (!isOnline) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Switch active map style to match downloaded style if currently vector-only
    if (activeTileStyle !== downloadStyle) {
      onChangeTileStyle(downloadStyle);
    }

    await downloadTilesBatch(
      tiles,
      downloadStyle,
      label,
      (p) => setProgress(p),
      controller.signal
    );
    await refreshStats();
  };

  const handleStopDownload = () => {
    abortRef.current?.abort();
  };

  const handleClearCache = async () => {
    abortRef.current?.abort();
    await clearTileCache();
    setProgress(null);
    await refreshStats();
  };

  const totalPolygons = EUROPE_LANDMASSES.length;
  const totalCities = EUROPE_CITIES.length;
  const totalAirports = EUROPEAN_AIRPORTS.length;
  const totalNavAids = EUROPE_NAVAIDS.length;

  const pct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.completed / progress.total) * 100))
      : 0;

  return (
    <div
      id="offline-map-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="offline-map-modal-content"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                Mappe OpenLayers & Tile Offline
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
                  CACHE PERSISTENTE
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Scarica i tile una sola volta online: restano salvati in locale per i tuoi voli
              </p>
            </div>
          </div>
          <button
            id="btn-close-offline-info"
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Tiles Storage Status */}
        <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>Tile salvati nel dispositivo:</span>
                <span className="font-mono text-cyan-300 text-sm">{stats.totalTiles}</span>
                <span className="text-[11px] font-mono text-slate-400">(~{stats.estimatedMb} MB)</span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 flex-wrap">
                <span>Dark: {stats.byStyle['carto-dark'] || 0}</span>
                <span>•</span>
                <span>OSM: {stats.byStyle['osm-standard'] || 0}</span>
                <span>•</span>
                <span>Chiara: {stats.byStyle['carto-voyager'] || 0}</span>
                {stats.isPersisted && (
                  <span className="text-emerald-400 font-semibold">• Storage Protetto</span>
                )}
              </div>
            </div>
          </div>

          {stats.totalTiles > 0 && !progress?.isRunning && (
            <button
              id="btn-clear-tile-cache"
              onClick={handleClearCache}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Svuota Cache
            </button>
          )}
        </div>

        {/* Style Selector for Download */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Stile Mappa OpenLayers da Scaricare
            </span>
            {!isOnline && (
              <span className="text-[11px] font-mono text-amber-400 flex items-center gap-1">
                <WifiOff className="w-3 h-3" /> Connettiti per scaricare nuovi tile
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['carto-dark', 'osm-standard', 'carto-voyager'] as TileStyleId[]).map((sid) => {
              const cfg = TILE_STYLES[sid];
              const isSelected = downloadStyle === sid;
              return (
                <button
                  key={sid}
                  disabled={progress?.isRunning}
                  onClick={() => setDownloadStyle(sid)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-950/60 border-cyan-400 text-white shadow'
                      : 'bg-slate-800/50 border-slate-700/70 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold">{cfg.shortLabel}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{cfg.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Download Progress Bar */}
        {progress && (
          <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-semibold text-cyan-200">
                {progress.isRunning ? (
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
                <span>
                  {progress.isRunning ? `Download: ${progress.label}` : `Completato: ${progress.label}`}
                </span>
              </div>
              <span className="font-mono font-bold text-white">{pct}%</span>
            </div>

            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span>
                {progress.completed}/{progress.total} tile ({progress.downloaded} nuovi, {progress.cachedAlready} già salvati
                {progress.failed > 0 ? `, ${progress.failed} saltati` : ''})
              </span>
              {progress.isRunning && (
                <button
                  onClick={handleStopDownload}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-300 font-sans font-semibold cursor-pointer"
                >
                  <StopCircle className="w-3.5 h-3.5" />
                  Ferma
                </button>
              )}
            </div>
          </div>
        )}

        {/* Preset Offline Tile Packs */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Pacchetti Tile Scaricabili in Locale:
          </h3>

          {/* Pack 1: Italy - Greece Corridor */}
          <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs sm:text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-emerald-400" />
                Corridoio Italia ➔ Grecia (MXP – ATH)
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Zoom 4–8 su tutta Italia, Adriatico, Mar Ionio e Grecia + Zoom 9–10 alta definizione su Milano Malpensa e Atene.
              </p>
              <div className="text-[10px] font-mono text-emerald-400/90 mt-1">
                {italyGreeceTiles.length} tile • ~{Math.round((italyGreeceTiles.length * 18) / 1024)} MB stimati
              </div>
            </div>
            <button
              id="btn-download-italy-greece-tiles"
              disabled={!isOnline || progress?.isRunning}
              onClick={() => startDownload(italyGreeceTiles, 'Italia ➔ Grecia (MXP–ATH)')}
              className="shrink-0 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Scarica Ora
            </button>
          </div>

          {/* Pack 2: Active Route Corridor */}
          {activeRoute && (
            <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs sm:text-sm font-bold text-cyan-300">
                  Corridoio Rotta Attiva ({activeRoute.departure.iata} ➔ {activeRoute.destination.iata})
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Scarica i tile lungo la geodetica della rotta selezionata + dettaglio aeroporti di partenza e arrivo.
                </p>
                <div className="text-[10px] font-mono text-cyan-400/80 mt-1">
                  {activeRouteTiles.length} tile • ~{Math.max(1, Math.round((activeRouteTiles.length * 18) / 1024))} MB stimati
                </div>
              </div>
              <button
                id="btn-download-active-route-tiles"
                disabled={!isOnline || progress?.isRunning}
                onClick={() =>
                  startDownload(
                    activeRouteTiles,
                    `Rotta ${activeRoute.departure.iata} ➔ ${activeRoute.destination.iata}`
                  )
                }
                className="shrink-0 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Scarica Rotta
              </button>
            </div>
          )}

          {/* Pack 3: Europe Overview */}
          <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-200">
                Panoramica Europa Completa (Zoom 4–6)
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Copertura raster di base su tutto il continente europeo per qualsiasi rotta imprevista.
              </p>
              <div className="text-[10px] font-mono text-slate-400 mt-1">
                {europeOverviewTiles.length} tile • ~{Math.max(1, Math.round((europeOverviewTiles.length * 18) / 1024))} MB stimati
              </div>
            </div>
            <button
              id="btn-download-europe-tiles"
              disabled={!isOnline || progress?.isRunning}
              onClick={() => startDownload(europeOverviewTiles, 'Europa Panoramica (Zoom 4–6)')}
              className="shrink-0 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Scarica Europa
            </button>
          </div>
        </div>

        {/* Built-in Vector Fallback Stats */}
        <div className="space-y-2 pt-1 border-t border-slate-800">
          <p className="text-[11px] text-slate-400">
            <strong className="text-slate-200">Fallback Vettoriale Sempre Inclusa:</strong> anche senza aver scaricato tile raster, OpenLayers mostra sempre la mappa vettoriale europea integrata nel bundle ({totalPolygons} coste/isole/rilievi, {totalAirports} aeroporti, {totalCities} città, {totalNavAids} VOR).
          </p>
          <div className="grid grid-cols-4 gap-2">
            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col items-center text-center">
              <Globe2 className="w-4 h-4 text-cyan-400 mb-0.5" />
              <span className="text-sm font-bold font-mono text-cyan-300">{totalPolygons}</span>
              <span className="text-[10px] text-slate-400">Coste/Isole</span>
            </div>
            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col items-center text-center">
              <Plane className="w-4 h-4 text-emerald-400 mb-0.5" />
              <span className="text-sm font-bold font-mono text-emerald-300">{totalAirports}</span>
              <span className="text-[10px] text-slate-400">Aeroporti</span>
            </div>
            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col items-center text-center">
              <MapIcon className="w-4 h-4 text-amber-400 mb-0.5" />
              <span className="text-sm font-bold font-mono text-amber-300">{totalCities}</span>
              <span className="text-[10px] text-slate-400">Città</span>
            </div>
            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col items-center text-center">
              <Compass className="w-4 h-4 text-purple-400 mb-0.5" />
              <span className="text-sm font-bold font-mono text-purple-300">{totalNavAids}</span>
              <span className="text-[10px] text-slate-400">VOR</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            id="btn-close-offline-info-footer"
            onClick={onClose}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-medium text-xs transition-colors shadow-lg shadow-cyan-600/30 cursor-pointer"
          >
            Torna alla Mappa
          </button>
        </div>
      </div>
    </div>
  );
};
