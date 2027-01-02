import React, { useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Radio,
  Navigation,
  Settings,
  Undo2,
  Redo2,
  Pin,
  Target
} from 'lucide-react';

interface FlightControlBarProps {
  isSimulating: boolean;
  isSimPaused: boolean;
  simProgress: number; // Currently displayed slider progress (0 to 1)
  liveProgress: number; // True anchored real-time progress (0 to 1)
  isPreviewing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  undoCount: number;
  redoCount: number;
  onSliderUndo: () => void;
  onSliderRedo: () => void;
  onAnchorCurrentPosition: () => void;
  onReturnToRealPosition: () => void;
  onCommitSliderJump: (fromProgress: number, toProgress: number) => void;
  simSpeedMultiplier: number;
  autoGpsInSim: boolean;
  isAutoGpsLocked: boolean;
  onToggleAutoGpsInSim: (enabled: boolean) => void;
  onToggleSimPlay: () => void;
  onResetSim: () => void;
  onChangeSimProgress: (progress: number) => void;
  onChangeSimSpeed: (speed: number) => void;
  onToggleMode: (mode: 'real-gps' | 'simulation') => void;
  mode: 'real-gps' | 'simulation';
  showRealGpsModeButton: boolean;
  gpsAccuracy: number | null;
  onOpenSettings: () => void;
}

export const FlightControlBar: React.FC<FlightControlBarProps> = ({
  isSimPaused,
  simProgress,
  liveProgress,
  isPreviewing,
  canUndo,
  canRedo,
  undoCount,
  redoCount,
  onSliderUndo,
  onSliderRedo,
  onAnchorCurrentPosition,
  onReturnToRealPosition,
  onCommitSliderJump,
  simSpeedMultiplier,
  autoGpsInSim,
  isAutoGpsLocked,
  onToggleAutoGpsInSim,
  onToggleSimPlay,
  onResetSim,
  onChangeSimProgress,
  onChangeSimSpeed,
  onToggleMode,
  mode,
  showRealGpsModeButton,
  gpsAccuracy,
  onOpenSettings
}) => {
  const dragStartRef = useRef<number | null>(null);
  const latestDragValueRef = useRef<number | null>(null);
  const commitCallbackRef = useRef(onCommitSliderJump);
  commitCallbackRef.current = onCommitSliderJump;

  useEffect(() => {
    const finishDrag = () => {
      if (dragStartRef.current !== null && latestDragValueRef.current !== null) {
        commitCallbackRef.current(dragStartRef.current, latestDragValueRef.current);
      }
      dragStartRef.current = null;
      latestDragValueRef.current = null;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, []);

  const handleSliderPointerDown = () => {
    dragStartRef.current = simProgress;
    latestDragValueRef.current = null;
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = parseFloat(e.target.value);
    if (dragStartRef.current !== null) {
      latestDragValueRef.current = nextVal;
      onChangeSimProgress(nextVal);
    } else {
      const prevVal = simProgress;
      onChangeSimProgress(nextVal);
      onCommitSliderJump(prevVal, nextVal);
    }
  };

  const isOffReal = isPreviewing || Math.abs(simProgress - liveProgress) > 0.003;
  const livePercent = Math.round(liveProgress * 100);
  const shownPercent = Math.round(simProgress * 100);

  return (
    <div
      id="flight-control-bar"
      className="w-full bg-slate-950/95 border-t border-slate-800/90 px-3 sm:px-4 py-2 backdrop-blur-xl shadow-2xl z-20 flex flex-col gap-1.5 shrink-0"
    >
      {/* Optional Top Mode Switcher Row (shown only if user enabled "GPS Reale" in Preferences) */}
      {showRealGpsModeButton && (
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-900">
          <div className="flex items-center gap-1 p-0.5 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              id="btn-mode-gps"
              onClick={() => onToggleMode('real-gps')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                mode === 'real-gps'
                  ? 'bg-emerald-500 text-slate-950 shadow font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3 h-3" />
              <span>GPS Reale</span>
            </button>

            <button
              id="btn-mode-sim"
              onClick={() => onToggleMode('simulation')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                mode === 'simulation'
                  ? 'bg-cyan-500 text-slate-950 shadow font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Navigation className="w-3 h-3" />
              <span>Simulatore</span>
            </button>
          </div>

          {mode === 'real-gps' && (
            <div className="flex items-center gap-1.5">
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>GPS {gpsAccuracy ? `±${Math.round(gpsAccuracy)}m` : '...'}</span>
              </div>
              <button
                id="btn-reset-gps-session"
                onClick={onResetSim}
                title="Nuovo volo (azzera partenza e scia)"
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
                <span>Nuovo Volo</span>
              </button>
              <button
                id="btn-settings-header-gps"
                onClick={onOpenSettings}
                title="Impostazioni e Rotte"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Clean Simulation Controls */}
      {mode === 'simulation' && (
        <>
          {/* Row 1: Play/Pause, Reset, Slider with Real Marker, %, Settings */}
          <div className="flex items-center gap-2">
            <button
              id="btn-sim-play-pause"
              onClick={onToggleSimPlay}
              className="p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow cursor-pointer shrink-0"
              title={isSimPaused ? 'Avvia' : 'Pausa'}
            >
              {isSimPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            </button>

            <button
              id="btn-sim-reset"
              onClick={onResetSim}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all cursor-pointer shrink-0"
              title="Ricomincia dal Decollo (0%)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="relative flex-1 flex items-center">
              {isOffReal && (
                <div
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
                  style={{ left: `${Math.max(1, Math.min(99, liveProgress * 100))}%` }}
                  title={`Posizione reale: ${livePercent}%`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                </div>
              )}
              <input
                id="slider-sim-progress"
                type="range"
                min="0"
                max="1"
                step="0.002"
                value={simProgress}
                onPointerDown={handleSliderPointerDown}
                onChange={handleSliderChange}
                className={`w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer ${
                  isOffReal ? 'accent-amber-400' : 'accent-cyan-400'
                }`}
              />
            </div>

            <span
              className={`text-xs font-mono font-bold min-w-9 text-right shrink-0 ${
                isOffReal ? 'text-amber-400' : 'text-cyan-400'
              }`}
              title={isOffReal ? `Anteprima ${shownPercent}% (Reale: ${livePercent}%)` : `Posizione reale: ${shownPercent}%`}
            >
              {shownPercent}%
            </span>

            <button
              id="btn-settings-header"
              onClick={onOpenSettings}
              title="Rotte & Impostazioni"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 transition-all cursor-pointer shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="text-[11px] font-semibold text-white hidden sm:inline">Impostazioni</span>
            </button>
          </div>

          {/* Row 2: Single Scrollable Strip — Undo/Redo, Anchor, Return-to-Real, Auto-GPS, Speed */}
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button
              id="btn-slider-undo"
              onClick={onSliderUndo}
              disabled={!canUndo}
              title={canUndo ? `Indietro (${undoCount})` : 'Nessun passo precedente'}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer shrink-0"
            >
              <Undo2 className="w-3 h-3 text-cyan-400" />
              <span>Indietro</span>
            </button>

            <button
              id="btn-slider-redo"
              onClick={onSliderRedo}
              disabled={!canRedo}
              title={canRedo ? `Avanti (${redoCount})` : 'Nessun passo successivo'}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer shrink-0"
            >
              <Redo2 className="w-3 h-3 text-cyan-400" />
              <span>Avanti</span>
            </button>

            <button
              id="btn-anchor-position"
              onClick={onAnchorCurrentPosition}
              title="Imposta questo punto come nuova posizione reale del volo"
              className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                isOffReal
                  ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Pin className="w-3 h-3 text-cyan-400" />
              <span>Fissa qui</span>
            </button>

            {isOffReal && (
              <button
                id="btn-return-to-real"
                onClick={onReturnToRealPosition}
                title="Torna alla posizione reale di volo"
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-bold text-[11px] shadow cursor-pointer shrink-0"
              >
                <Target className="w-3 h-3" />
                <span>Torna a Reale ({livePercent}%)</span>
              </button>
            )}

            <div className="h-4 w-px bg-slate-800 mx-0.5 shrink-0" />

            {/* Auto-GPS Checkbox */}
            <label
              htmlFor="chk-auto-gps-sim"
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] cursor-pointer select-none shrink-0 ${
                autoGpsInSim
                  ? isAutoGpsLocked
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
              title="Prova spesso a rilevare la posizione via GPS: se acceso usa il GPS reale, se spento continua a stimare"
            >
              <input
                id="chk-auto-gps-sim"
                type="checkbox"
                checked={autoGpsInSim}
                onChange={(e) => onToggleAutoGpsInSim(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-500 cursor-pointer"
              />
              <Radio className="w-3 h-3 shrink-0" />
              <span>
                {autoGpsInSim
                  ? isAutoGpsLocked
                    ? `GPS Reale${gpsAccuracy ? ` ±${Math.round(gpsAccuracy)}m` : ''}`
                    : 'Auto-GPS (stima)'
                  : 'Auto-GPS'}
              </span>
            </label>

            <div className="h-4 w-px bg-slate-800 mx-0.5 shrink-0" />

            {/* Compact Speed Selector */}
            <div className="flex items-center gap-1 text-[10px] font-mono shrink-0">
              {[1, 5, 20, 50].map((s) => (
                <button
                  key={s}
                  onClick={() => onChangeSimSpeed(s)}
                  className={`px-1.5 py-1 rounded border cursor-pointer ${
                    simSpeedMultiplier === s
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
