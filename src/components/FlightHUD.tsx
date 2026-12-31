import React, { useState } from 'react';
import { FlightRoute, FlightTelemetry, UnitSystem } from '../types';
import { formatSpeed, formatDistance, formatAltitude } from '../utils/aviationMath';
import { Plane, Clock, Gauge, ArrowUpRight, Navigation, ChevronDown, ChevronUp } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface FlightHUDProps {
  activeRoute: FlightRoute | null;
  telemetry: FlightTelemetry | null;
  unitSystem: UnitSystem;
  onOpenRouteSelector: () => void;
  onOpenSettings: () => void;
}

export const FlightHUD: React.FC<FlightHUDProps> = ({
  activeRoute,
  telemetry,
  unitSystem,
  onOpenRouteSelector,
  onOpenSettings
}) => {
  // Collapsible Dashboard state (can be toggled to maximize map space on mobile)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('skytracker_hud_collapsed');
      if (saved !== null) return saved === 'true';
    } catch (e) {}
    // Default open on initial load
    return false;
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('skytracker_hud_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  if (!activeRoute || !telemetry) {
    return (
      <div className="w-full bg-slate-900/90 border-b border-slate-800 p-4 text-center text-slate-400">
        Nessuna rotta selezionata. Seleziona o crea una rotta per iniziare.
      </div>
    );
  }

  const speedData = formatSpeed(telemetry.averageSpeedKmh, unitSystem);
  const instantSpeedData = formatSpeed(telemetry.instantSpeedKmh, unitSystem);
  const remainingDist = formatDistance(telemetry.distanceRemainingKm, unitSystem);
  const coveredDist = formatDistance(telemetry.distanceCoveredKm, unitSystem);
  const totalDist = formatDistance(telemetry.totalRouteDistanceKm, unitSystem);
  const altitudeData = formatAltitude(telemetry.altitudeFt, unitSystem);

  const phaseLabels: Record<FlightTelemetry['flightPhase'], { label: string; color: string }> = {
    gate: { label: 'AL GATE / RULLAGGIO', color: 'text-slate-400 border-slate-700 bg-slate-800' },
    takeoff: { label: 'DECOLLO', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/50' },
    climb: { label: 'SALITA', color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/50' },
    cruise: { label: 'IN CROCIERA', color: 'text-sky-400 border-sky-500/40 bg-sky-950/50' },
    descent: { label: 'IN DISCESA', color: 'text-amber-400 border-amber-500/40 bg-amber-950/50' },
    approach: { label: 'AVVICINAMENTO', color: 'text-orange-400 border-orange-500/40 bg-orange-950/50' },
    landed: { label: 'ATTERRATO', color: 'text-emerald-300 border-emerald-400 bg-emerald-900/60' }
  };

  const currentPhase = phaseLabels[telemetry.flightPhase] || phaseLabels.cruise;

  return (
    <div id="flight-hud-primary" className="w-full bg-slate-950/95 border-b border-slate-800/90 shadow-2xl backdrop-blur-xl transition-all duration-300">
      {/* 1. Header Bar: Route Name, Phase Tag and Collapse/Expand Toggle */}
      <div className="px-3 sm:px-4 py-2 flex items-center justify-between border-b border-slate-800/60 gap-2">
        {/* Route Quick Switch Button */}
        <button
          id="btn-hud-change-route"
          onClick={onOpenRouteSelector}
          className="flex items-center gap-2 text-left group hover:opacity-90 transition-all shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 shrink-0">
            <Plane className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-white tracking-wide text-xs sm:text-base">
                {activeRoute.departure.iata} ➔ {activeRoute.destination.iata}
              </span>
              {activeRoute.flightNumber && (
                <span className="text-[10px] sm:text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                  {activeRoute.flightNumber}
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-[11px] text-slate-400 hidden md:block">
              {activeRoute.departure.city} ({activeRoute.departure.icao}) verso {activeRoute.destination.city} ({activeRoute.destination.icao})
            </p>
          </div>
        </button>

        {/* Compact Mode Inline Summary Metrics when Collapsed */}
        {isCollapsed && (
          <div className="hidden sm:flex items-center gap-3 overflow-x-auto text-xs font-mono">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span className="font-bold text-white">{telemetry.remainingTimeFormatted}</span>
              <span className="text-[10px] text-cyan-400/80">(ETA {telemetry.etaFormatted})</span>
            </div>
            <div className="flex items-center gap-1 text-slate-300">
              <Gauge className="w-3 h-3 text-emerald-400" />
              <span>{speedData.value} {speedData.unitLabel}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-300">
              <Navigation className="w-3 h-3 text-amber-400" />
              <span>{remainingDist.value} {remainingDist.unitLabel}</span>
            </div>
            <div className="flex items-center gap-1 text-sky-300">
              <ArrowUpRight className="w-3 h-3 text-sky-400" />
              <span>FL{Math.round(telemetry.altitudeFt / 100)}</span>
            </div>
          </div>
        )}

        {/* Right Controls: PWA Install, Flight Phase & Open/Close Toggle Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton compact />

          <span className={`text-[9px] sm:text-xs font-mono font-semibold px-2 py-0.5 rounded-full border ${currentPhase.color}`}>
            {currentPhase.label}
          </span>

          {/* Open / Close Dashboard Toggle Button */}
          <button
            id="btn-toggle-hud-collapse"
            onClick={toggleCollapse}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400 text-xs font-medium transition-all shadow-sm cursor-pointer"
            title={isCollapsed ? 'Espandi telemetria completa' : 'Comprimi dashboard per più spazio mappa'}
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px] font-mono">Espandi</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px] font-mono">Comprimi</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Collapsed View: 1-Line Compact Summary on Mobile */}
      {isCollapsed && (
        <div className="sm:hidden px-3 py-1.5 flex items-center justify-between text-[11px] font-mono bg-slate-900/50 border-b border-slate-800/40">
          <div className="flex items-center gap-1 text-cyan-300">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span className="font-bold text-white">{telemetry.remainingTimeFormatted}</span>
            <span className="text-[9px] text-cyan-400/80">({telemetry.etaFormatted})</span>
          </div>
          <div className="text-slate-300">
            <span className="text-emerald-400">{speedData.value}</span> {speedData.unitLabel}
          </div>
          <div className="text-slate-300">
            <span className="text-amber-400">{remainingDist.value}</span> {remainingDist.unitLabel}
          </div>
          <div className="text-sky-300 font-semibold">
            FL{Math.round(telemetry.altitudeFt / 100)}
          </div>
        </div>
      )}

      {/* 3. Expanded View: Full 4-Card Real-Time Telemetry Grid */}
      {!isCollapsed && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5 p-2.5 sm:p-4 animate-fadeIn">
          {/* 1. TEMPO DI VOLO RIMANENTE */}
          <div
            id="hud-stat-ete"
            className="col-span-2 sm:col-span-1 p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-cyan-950/60 to-slate-900/90 border border-cyan-500/40 relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-cyan-400 font-mono tracking-wider mb-1">
              <span className="flex items-center gap-1 font-semibold">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                TEMPO RIMANENTE
              </span>
              <span className="text-[9px] sm:text-[10px] text-cyan-500/80">STIMA ETE</span>
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-xl sm:text-3xl font-black text-white font-mono tracking-tight drop-shadow-md">
                {telemetry.remainingTimeFormatted}
              </div>
            </div>
            <div className="text-[10px] sm:text-[11px] text-cyan-300/80 flex items-center justify-between mt-1 pt-1 border-t border-cyan-900/40">
              <span>Arrivo previsto (ETA):</span>
              <span className="font-mono font-bold text-white">{telemetry.etaFormatted}</span>
            </div>
          </div>

          {/* 2. VELOCITÀ MEDIA */}
          <div id="hud-stat-speed" className="p-2.5 sm:p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 font-mono mb-1">
              <span className="flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                VELOCITÀ MEDIA
              </span>
              <span className="text-[8px] sm:text-[9px] text-slate-500">DA PARTENZA</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">
              {speedData.value} <span className="text-xs font-normal text-slate-400">{speedData.unitLabel}</span>
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-400 flex items-center justify-between mt-1 pt-1 border-t border-slate-800/80">
              <span>Istantanea GPS:</span>
              <span className="font-mono text-emerald-300">{instantSpeedData.value} {instantSpeedData.unitLabel}</span>
            </div>
          </div>

          {/* 3. DISTANZA RIMANENTE */}
          <div id="hud-stat-distance" className="p-2.5 sm:p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 font-mono mb-1">
              <span className="flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-amber-400" />
                DISTANZA RIMANENTE
              </span>
              <span className="text-[8px] sm:text-[9px] text-slate-500">ALL'ARRIVO</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">
              {remainingDist.value} <span className="text-xs font-normal text-slate-400">{remainingDist.unitLabel}</span>
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-400 flex items-center justify-between mt-1 pt-1 border-t border-slate-800/80">
              <span>Percorsi:</span>
              <span className="font-mono text-slate-300">{coveredDist.value} / {totalDist.value} {totalDist.unitLabel}</span>
            </div>
          </div>

          {/* 4. QUOTA DI VOLO */}
          <div id="hud-stat-altitude" className="p-2.5 sm:p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 font-mono mb-1">
              <span className="flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                QUOTA DI VOLO
              </span>
              <span className="text-[8px] sm:text-[9px] text-sky-400/80">FL{Math.round(telemetry.altitudeFt / 100)}</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-white font-mono">
              {altitudeData.value} <span className="text-xs font-normal text-slate-400">{altitudeData.unitLabel}</span>
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-400 flex items-center justify-between mt-1 pt-1 border-t border-slate-800/80">
              <span>Direzione (HDG):</span>
              <span className="font-mono text-sky-300">{telemetry.headingDeg}°</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Progress Ribbon (Sleeker when collapsed) */}
      <div className={`px-3 sm:px-4 ${isCollapsed ? 'py-1.5' : 'pb-2.5'}`}>
        <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-400 mb-1">
          <span className="flex items-center gap-1 text-emerald-400 font-semibold truncate max-w-[35%]">
            {activeRoute.departure.iata} ({activeRoute.departure.city})
          </span>
          <span className="text-cyan-400 font-bold shrink-0">{Math.round(telemetry.progressPercent)}% COMPLETATO</span>
          <span className="flex items-center gap-1 text-amber-400 font-semibold truncate max-w-[35%] text-right justify-end">
            {activeRoute.destination.iata} ({activeRoute.destination.city})
          </span>
        </div>

        <div className={`relative w-full ${isCollapsed ? 'h-1.5' : 'h-2.5'} bg-slate-800 rounded-full overflow-hidden border border-slate-700/60`}>
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.max(2, Math.min(100, telemetry.progressPercent))}%` }}
          />
        </div>
      </div>
    </div>
  );
};
