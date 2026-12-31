import React from 'react';
import { FlightRoute } from '../types';
import { X, Plane, Plus, ChevronRight, Check } from 'lucide-react';

interface RouteQuickSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  routes: FlightRoute[];
  activeRouteId: string | null;
  onSelectRoute: (route: FlightRoute) => void;
  onOpenNewRouteModal: () => void;
}

export const RouteQuickSelector: React.FC<RouteQuickSelectorProps> = ({
  isOpen,
  onClose,
  routes,
  activeRouteId,
  onSelectRoute,
  onOpenNewRouteModal
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        id="route-quick-selector-panel"
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white text-base">Seleziona Rotta di Volo</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Routes List */}
        <div className="p-3 overflow-y-auto space-y-2 flex-1">
          {routes.map((r) => {
            const isCurrent = r.id === activeRouteId;
            const durH = Math.floor(r.scheduledDurationMinutes / 60);
            const durM = r.scheduledDurationMinutes % 60;
            const durFormatted = durH > 0 ? `${durH}h ${durM.toString().padStart(2, '0')}m` : `${durM}m`;

            return (
              <div
                key={r.id}
                onClick={() => {
                  onSelectRoute(r);
                  onClose();
                }}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                  isCurrent
                    ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm sm:text-base">
                      {r.departure.iata} ➔ {r.destination.iata}
                    </span>
                    {r.flightNumber && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-700">
                        {r.flightNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {r.departure.city} ({r.departure.country}) verso {r.destination.city} ({r.destination.country})
                  </p>
                  <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 mt-1">
                    <span>⏱ {durFormatted}</span>
                    <span>FL{Math.round((r.cruisingAltitudeFt || 35000) / 100)}</span>
                  </div>
                </div>

                <div className="pl-3 flex items-center">
                  {isCurrent ? (
                    <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                      <Check className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-slate-400 group-hover:text-white flex items-center justify-center border border-slate-700">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Action */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60">
          <button
            onClick={() => {
              onClose();
              onOpenNewRouteModal();
            }}
            className="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-cyan-900/30"
          >
            <Plus className="w-4 h-4" /> Crea Nuova Rotta Personalizzata
          </button>
        </div>
      </div>
    </div>
  );
};
