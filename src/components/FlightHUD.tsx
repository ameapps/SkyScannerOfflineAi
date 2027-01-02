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

const HUD_COLLAPSED_KEY = 'skytracker_hud_collapsed_v2';

export const FlightHUD: React.FC<FlightHUDProps> = ({
  activeRoute,
  telemetry,
  unitSystem,
  onOpenRouteSelector
}) => {
  // Default to compact mode so the map gets maximum screen space
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(HUD_COLLAPSED_KEY);
      if (saved !== null) return saved === 'true';
    } catch {}
    return true;
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HUD_COLLAPSED_KEY, String(next));
      } catch {}
      return next;
    });
  };

  if (!activeRoute || !telemetry) {
    return (
      <div className="w-full bg-slate-900/90 border-b border-slate-800 px-3 py-2 text-center text-xs text-slate-400">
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
    gate: { label: 'GATE', color: 'text-slate-400 border-slate-700 bg-slate-800' },
    takeoff: { label: 'DECOLLO', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/50' },
    climb: { label: 'SALITA', color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/50' },
    cruise: { label: 'CROCIERA', color: 'text-sky-400 border-sky-500/40 bg-sky-950/50' },
    descent: { label: 'DISCESA', color: 'text-amber-400 border-amber-500/40 bg-amber-950/50' },
    approach: { label: 'AVVICIN.', color: 'text-orange-400 border-orange-500/40 bg-orange-950/50' },
    landed: { label: 'ATTERRATO', color: 'text-emerald-300 border-emerald-400 bg-emerald-900/60' }
  };

  const currentPhase = phaseLabels[telemetry.flightPhase] || phaseLabels.cruise;

  return (
    <div
      id="flight-hud-primary"
      className="w-full bg-slate-950/95 border-b border-slate-800/90 shadow-lg backdrop-blur-xl transition-all duration-200 shrink-0"
    >
      {/* 1. Compact Header Row: Route + Inline Key Metrics (desktop) + Toggle */}
      <div className="px-3 py-1.5 flex items-center justify-between gap-2">
        <button
          id="btn-hud-change-route"
          onClick={onOpenRouteSelector}
          className="flex items-center gap-2 text-left group hover:opacity-90 transition-all shrink-0 cursor-pointer"
          title="Cambia rotta di volo"
        >
          <div className="w-6 h-6 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Plane className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white tracking-wide text-xs sm:text-sm">
              {activeRoute.departure.iata} ➔ {activeRoute.destination.iata}
            </span>
            {activeRoute.flightNumber && (
              <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                {activeRoute.flightNumber}
              </span>
            )}
          </div>
        </button>

        {/* Compact Inline Summary (Desktop) */}
        {isCollapsed && (
          <div className="hidden md:flex items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span className="font-bold text-white">{telemetry.remainingTimeFormatted}</span>
              <span className="text-[10px] text-cyan-400/80">ETA {telemetry.etaFormatted}</span>
            </div>
            <span className="text-slate-300">
              <span className="text-emerald-400 font-semibold">{speedData.value}</span> {speedData.unitLabel}
            </span>
            <span className="text-slate-300">
              <span className="text-amber-400 font-semibold">{remainingDist.value}</span> {remainingDist.unitLabel}
            </span>
            <span className="text-sky-300 font-semibold">
              FL{Math.round(telemetry.altitudeFt / 100)}
            </span>
            <span className="text-cyan-400 font-bold">
              {Math.round(telemetry.progressPercent)}%
            </span>
          </div>
        )}

        {/* Right Controls: PWA Install, Phase Badge & Compact/Expand Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton compact />

          <span className={`hidden sm:inline text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${currentPhase.color}`}>
            {currentPhase.label}
          </span>

          <button
            id="btn-toggle-hud-collapse"
            onClick={toggleCollapse}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400 text-[11px] font-mono transition-all cursor-pointer"
            title={isCollapsed ? 'Espandi dettagli telemetria' : 'Riduci dashboard compatta'}
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                <span>Dettagli</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                <span>Compatta</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Compact 1-Line Telemetry Strip on Mobile / Tablet */}
      {isCollapsed && (
        <div className="md:hidden px-3 pb-1.5 flex items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-1 text-cyan-300">
            <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="font-bold text-white">{telemetry.remainingTimeFormatted}</span>
            <span className="text-[10px] text-cyan-400/80">({telemetry.etaFormatted})</span>
          </div>
          <span className="text-slate-300">
            <strong className="text-emerald-400">{speedData.value}</strong> {speedData.unitLabel}
          </span>
          <span className="text-slate-300">
            <strong className="text-amber-400">{remainingDist.value}</strong> {remainingDist.unitLabel}
          </span>
          <span className="text-sky-300 font-semibold">
            FL{Math.round(telemetry.altitudeFt / 100)}
          </span>
        </div>
      )}

      {/* 3. Expanded View: Sleek 4-Card Telemetry Grid */}
      {!isCollapsed && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 px-3 py-2 border-t border-slate-800/60 animate-fadeIn">
          {/* Tempo Rimanente */}
          <div
            id="hud-stat-ete"
            className="p-2 rounded-xl bg-gradient-to-br from-cyan-950/60 to-slate-900/90 border border-cyan-500/40"
          >
            <div className="flex items-center justify-between text-[10px] text-cyan-400 font-mono">
              <span className="flex items-center gap-1 font-semibold">
                <Clock className="w-3 h-3" />
                RIMANENTE
              </span>
              <span>ETA {telemetry.etaFormatted}</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white font-mono leading-tight mt-0.5">
              {telemetry.remainingTimeFormatted}
            </div>
          </div>

          {/* Velocità Media */}
          <div id="hud-stat-speed" className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Gauge className="w-3 h-3 text-emerald-400" />
                VELOCITÀ
              </span>
              <span className="text-emerald-300">GPS {instantSpeedData.value}</span>
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-white font-mono leading-tight mt-0.5">
              {speedData.value} <span className="text-[11px] font-normal text-slate-400">{speedData.unitLabel}</span>
            </div>
          </div>

          {/* Distanza Rimanente */}
          <div id="hud-stat-distance" className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Navigation className="w-3 h-3 text-amber-400" />
                DISTANZA
              </span>
              <span>{coveredDist.value}/{totalDist.value}</span>
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-white font-mono leading-tight mt-0.5">
              {remainingDist.value} <span className="text-[11px] font-normal text-slate-400">{remainingDist.unitLabel}</span>
            </div>
          </div>

          {/* Quota di Volo */}
          <div id="hud-stat-altitude" className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-sky-400" />
                QUOTA
              </span>
              <span className="text-sky-400">FL{Math.round(telemetry.altitudeFt / 100)} • {telemetry.headingDeg}°</span>
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-white font-mono leading-tight mt-0.5">
              {altitudeData.value} <span className="text-[11px] font-normal text-slate-400">{altitudeData.unitLabel}</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Ultra-Slim Progress Bar */}
      <div className="w-full h-1 bg-slate-900 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-amber-400 transition-all duration-500"
          style={{ width: `${Math.max(1, Math.min(100, telemetry.progressPercent))}%` }}
        />
      </div>
    </div>
  );
};
