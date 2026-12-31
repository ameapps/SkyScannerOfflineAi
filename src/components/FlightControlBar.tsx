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
  gpsAccuracy,
  onOpenSettings
}) => {
  // Track pointer gesture on slider so each click/drag records a single clean entry in Undo history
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
      // Keyboard or direct programmatic change outside pointer gesture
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
      className="w-full bg-slate-950/95 border-t border-slate-800/90 px-3 sm:px-5 py-2.5 backdrop-blur-xl shadow-2xl z-20 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {/* Mode Toggle: Real GPS (Offline Airplane Mode) vs Flight Simulator */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            id="btn-mode-gps"
            onClick={() => onToggleMode('real-gps')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'real-gps'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>GPS Reale</span>
          </button>

          <button
            id="btn-mode-sim"
            onClick={() => onToggleMode('simulation')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'simulation'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Simulatore Volo</span>
          </button>
        </div>

        {/* GPS / Simulation Status Indicator */}
        <div className="hidden sm:flex items-center gap-2">
          {mode === 'real-gps' ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>GPS ATTIVO {gpsAccuracy ? `(±${Math.round(gpsAccuracy)}m)` : '(In ascolto...)'}</span>
              </div>
              <button
                id="btn-reset-gps-session"
                onClick={onResetSim}
                title="Avvia un nuovo volo da ora (azzera cronometro partenza e scia)"
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold transition-all cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
                <span>Nuovo Volo</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300">
              <span>Velocità Sim:</span>
              <div className="flex gap-1">
                {[1, 5, 20, 50].map((s) => (
                  <button
                    key={s}
                    onClick={() => onChangeSimSpeed(s)}
                    className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                      simSpeedMultiplier === s
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings & Route Creation Icon Button */}
        <button
          id="btn-settings-header"
          onClick={onOpenSettings}
          title="Impostazioni e Nuova Rotta"
          className="flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 transition-all shadow-md group cursor-pointer"
        >
          <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
          <span className="text-xs font-semibold text-white hidden sm:inline">Rotte & Impostazioni</span>
        </button>
      </div>

      {/* Simulator Playback Slider, History Undo/Redo, Anchor & Return-to-Real Controls */}
      {mode === 'simulation' && (
        <div className="flex flex-col gap-2 pt-1.5 border-t border-slate-900">
          {/* Row 1: Play/Pause, Reset, Slider with Real Position Marker */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="btn-sim-play-pause"
              onClick={onToggleSimPlay}
              className="p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow cursor-pointer shrink-0"
              title={isSimPaused ? 'Avvia Simulazione' : 'Pausa Simulazione'}
            >
              {isSimPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
            </button>

            <button
              id="btn-sim-reset"
              onClick={onResetSim}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all cursor-pointer shrink-0"
              title="Ricomincia dal Decollo (0%)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="flex-1 flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">Decollo</span>
              <div className="relative flex-1 flex items-center">
                {/* Real-time flight position marker visible on the track when inspecting another point */}
                {isOffReal && (
                  <div
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
                    style={{ left: `${Math.max(1, Math.min(99, liveProgress * 100))}%` }}
                    title={`Posizione reale attuale: ${livePercent}%`}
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
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">Atterraggio</span>
            </div>

            <span
              className={`text-xs font-mono font-bold min-w-11 text-right shrink-0 ${
                isOffReal ? 'text-amber-400' : 'text-cyan-400'
              }`}
              title={isOffReal ? `Anteprima ${shownPercent}% (Reale: ${livePercent}%)` : `Posizione reale: ${shownPercent}%`}
            >
              {shownPercent}%
            </span>
          </div>

          {/* Row 2: Slider History (Undo / Redo), Anchor ("Fissa qui"), Return to Real ("Torna a Reale") */}
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5">
            {/* Undo Button */}
            <button
              id="btn-slider-undo"
              onClick={onSliderUndo}
              disabled={!canUndo}
              title={canUndo ? `Annulla ultimo spostamento slider (${undoCount} disponibili)` : 'Nessuno spostamento da annullare'}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-700 text-slate-200 text-[11px] font-semibold transition-all cursor-pointer shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Indietro</span>
              {undoCount > 0 && (
                <span className="text-[10px] font-mono text-slate-400">({undoCount})</span>
              )}
            </button>

            {/* Redo Button */}
            <button
              id="btn-slider-redo"
              onClick={onSliderRedo}
              disabled={!canRedo}
              title={canRedo ? `Ripeti spostamento slider (${redoCount} disponibili)` : 'Nessuno spostamento da ripetere'}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-700 text-slate-200 text-[11px] font-semibold transition-all cursor-pointer shrink-0"
            >
              <Redo2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Avanti</span>
              {redoCount > 0 && (
                <span className="text-[10px] font-mono text-slate-400">({redoCount})</span>
              )}
            </button>

            {/* Anchor / Fix Current Slider Position as Real */}
            <button
              id="btn-anchor-position"
              onClick={onAnchorCurrentPosition}
              title="Imposta questo punto dello slider come posizione reale del volo"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                isOffReal
                  ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Pin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Fissa qui ({shownPercent}%)</span>
            </button>

            {/* Return to Real Tick Position */}
            <button
              id="btn-return-to-real"
              onClick={onReturnToRealPosition}
              disabled={!isOffReal}
              title="Riporta lo slider alla posizione reale di volo in corso"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all shrink-0 ${
                isOffReal
                  ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950 shadow-md shadow-emerald-500/20 cursor-pointer'
                  : 'bg-slate-900/60 border-slate-800 text-emerald-400/70 cursor-default'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>
                {isOffReal ? `Torna a Reale (${livePercent}%)` : `In Posizione Reale (${livePercent}%)`}
              </span>
            </button>
          </div>

          {/* Row 3: Auto-GPS Hybrid Checkbox */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <label
              htmlFor="chk-auto-gps-sim"
              className="flex items-center gap-2 cursor-pointer select-none text-slate-300 hover:text-white"
            >
              <input
                id="chk-auto-gps-sim"
                type="checkbox"
                checked={autoGpsInSim}
                onChange={(e) => onToggleAutoGpsInSim(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
              />
              <Radio className={`w-3.5 h-3.5 ${autoGpsInSim ? 'text-emerald-400' : 'text-slate-500'}`} />
              <span>
                Usa <strong className="text-white">GPS reale</strong> se disponibile (altrimenti stima)
              </span>
            </label>

            {autoGpsInSim && (
              <div
                id="auto-gps-sim-status"
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] border ${
                  isAutoGpsLocked
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-950/50 border-amber-500/40 text-amber-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAutoGpsLocked ? 'bg-emerald-400 animate-ping' : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span>
                  {isAutoGpsLocked
                    ? `GPS REALE AGGANCIATO${gpsAccuracy ? ` (±${Math.round(gpsAccuracy)}m)` : ''}`
                    : 'GPS assente/spento — Stima in corso'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
