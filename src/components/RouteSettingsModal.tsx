import React, { useState } from 'react';
import { FlightRoute, Airport, AppSettings, UnitSystem, TileStyleId } from '../types';
import { EUROPEAN_AIRPORTS } from '../data/airportsData';
import { TILE_STYLES } from '../utils/offlineTileStore';
import { PWAInstallButton } from './PWAInstallButton';
import { X, Plus, Trash2, Check, Plane, Settings, Sliders, Radio, Info, HelpCircle, Download, FileArchive, Smartphone } from 'lucide-react';

interface RouteSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  routes: FlightRoute[];
  activeRouteId: string | null;
  onSelectRoute: (route: FlightRoute) => void;
  onAddRoute: (newRoute: FlightRoute) => void;
  onDeleteRoute: (routeId: string) => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
}

export const RouteSettingsModal: React.FC<RouteSettingsModalProps> = ({
  isOpen,
  onClose,
  routes,
  activeRouteId,
  onSelectRoute,
  onAddRoute,
  onDeleteRoute,
  settings,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'routes' | 'add' | 'preferences' | 'guide'>('routes');

  // Form state for creating a new route
  const [depQuery, setDepQuery] = useState('');
  const [destQuery, setDestQuery] = useState('');
  const [selectedDep, setSelectedDep] = useState<Airport | null>(null);
  const [selectedDest, setSelectedDest] = useState<Airport | null>(null);
  const [flightNumber, setFlightNumber] = useState('');
  const [airline, setAirline] = useState('');
  const [hours, setHours] = useState('1');
  const [minutes, setMinutes] = useState('45');
  const [cruiseAlt, setCruiseAlt] = useState('36000');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Manual airport input toggles
  const [isManualDep, setIsManualDep] = useState(false);
  const [manualDepIata, setManualDepIata] = useState('');
  const [manualDepCity, setManualDepCity] = useState('');
  const [manualDepLat, setManualDepLat] = useState('');
  const [manualDepLon, setManualDepLon] = useState('');

  const [isManualDest, setIsManualDest] = useState(false);
  const [manualDestIata, setManualDestIata] = useState('');
  const [manualDestCity, setManualDestCity] = useState('');
  const [manualDestLat, setManualDestLat] = useState('');
  const [manualDestLon, setManualDestLon] = useState('');

  if (!isOpen) return null;

  // Filtered airport lists
  const filteredDepAirports = EUROPEAN_AIRPORTS.filter(
    (a) =>
      a.city.toLowerCase().includes(depQuery.toLowerCase()) ||
      a.iata.toLowerCase().includes(depQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(depQuery.toLowerCase())
  ).slice(0, 6);

  const filteredDestAirports = EUROPEAN_AIRPORTS.filter(
    (a) =>
      a.city.toLowerCase().includes(destQuery.toLowerCase()) ||
      a.iata.toLowerCase().includes(destQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(destQuery.toLowerCase())
  ).slice(0, 6);

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let dep: Airport | null = selectedDep;
    if (isManualDep) {
      if (!manualDepIata || !manualDepLat || !manualDepLon) {
        setFormError('Inserisci codice IATA e coordinate valide per la partenza.');
        return;
      }
      dep = {
        iata: manualDepIata.toUpperCase(),
        icao: manualDepIata.toUpperCase(),
        name: manualDepCity || manualDepIata,
        city: manualDepCity || 'Partenza',
        country: 'Personalizzato',
        lat: parseFloat(manualDepLat),
        lon: parseFloat(manualDepLon)
      };
    }

    let dest: Airport | null = selectedDest;
    if (isManualDest) {
      if (!manualDestIata || !manualDestLat || !manualDestLon) {
        setFormError('Inserisci codice IATA e coordinate valide per la destinazione.');
        return;
      }
      dest = {
        iata: manualDestIata.toUpperCase(),
        icao: manualDestIata.toUpperCase(),
        name: manualDestCity || manualDestIata,
        city: manualDestCity || 'Destinazione',
        country: 'Personalizzato',
        lat: parseFloat(manualDestLat),
        lon: parseFloat(manualDestLon)
      };
    }

    if (!dep) {
      setFormError('Seleziona un aeroporto di partenza.');
      return;
    }
    if (!dest) {
      setFormError('Seleziona un aeroporto di destinazione.');
      return;
    }
    if (dep.iata === dest.iata) {
      setFormError('La partenza e la destinazione non possono coincidere.');
      return;
    }

    const durationMins = parseInt(hours || '0', 10) * 60 + parseInt(minutes || '0', 10);
    if (durationMins <= 0) {
      setFormError('Inserisci un tempo stimato di volo valido (> 0 minuti).');
      return;
    }

    const newRoute: FlightRoute = {
      id: `custom_route_${Date.now()}`,
      name: `${dep.city} (${dep.iata}) ➔ ${dest.city} (${dest.iata})`,
      flightNumber: flightNumber.trim() || undefined,
      airline: airline.trim() || undefined,
      departure: dep,
      destination: dest,
      scheduledDurationMinutes: durationMins,
      cruisingAltitudeFt: parseInt(cruiseAlt, 10) || 35000,
      notes: notes.trim() || undefined,
      createdAt: Date.now(),
      isCustom: true
    };

    onAddRoute(newRoute);
    onSelectRoute(newRoute);
    setActiveTab('routes');
    // Reset form
    setSelectedDep(null);
    setSelectedDest(null);
    setDepQuery('');
    setDestQuery('');
    setFlightNumber('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        id="settings-modal-panel"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Gestione Rotte & Impostazioni
              </h2>
              <p className="text-xs text-slate-400">
                100% Offline GPS Flight Tracker per Modalità Aereo
              </p>
            </div>
          </div>
          <button
            id="btn-close-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 px-3">
          <button
            id="tab-btn-routes"
            onClick={() => setActiveTab('routes')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'routes'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plane className="w-4 h-4" />
            Rotte Preconfigurate ({routes.length})
          </button>
          <button
            id="tab-btn-add"
            onClick={() => setActiveTab('add')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'add'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" />
            Aggiungi Nuova Rotta
          </button>
          <button
            id="tab-btn-preferences"
            onClick={() => setActiveTab('preferences')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'preferences'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Preferenze
          </button>
          <button
            id="tab-btn-guide"
            onClick={() => setActiveTab('guide')}
            className={`hidden sm:flex px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 items-center gap-1.5 transition-all ${
              activeTab === 'guide'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Guida Volo
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-slate-200 space-y-4">
          {/* TAB 1: LIST OF ROUTES */}
          {activeTab === 'routes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Seleziona la rotta per il tuo volo attuale
                </span>
                <button
                  onClick={() => setActiveTab('add')}
                  className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 px-2.5 py-1 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" /> Nuova Rotta
                </button>
              </div>

              <div className="space-y-2 max-h-[48vh] overflow-y-auto pr-1">
                {routes.map((r) => {
                  const isActive = r.id === activeRouteId;
                  const durH = Math.floor(r.scheduledDurationMinutes / 60);
                  const durM = r.scheduledDurationMinutes % 60;
                  const durStr = durH > 0 ? `${durH}h ${durM.toString().padStart(2, '0')}m` : `${durM}m`;

                  return (
                    <div
                      key={r.id}
                      className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                        isActive
                          ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/30'
                          : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                      }`}
                    >
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => {
                          onSelectRoute(r);
                          onClose();
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm sm:text-base">
                            {r.departure.iata} ➔ {r.destination.iata}
                          </span>
                          {r.flightNumber && (
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-700">
                              {r.flightNumber}
                            </span>
                          )}
                          {isActive && (
                            <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                              ATTIVA
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {r.departure.city} ({r.departure.country}) verso {r.destination.city} ({r.destination.country})
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-1">
                          <span>⏱ Durata stimata: {durStr}</span>
                          <span>✈ Quota: FL{Math.round((r.cruisingAltitudeFt || 35000) / 100)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-3">
                        {!isActive ? (
                          <button
                            onClick={() => {
                              onSelectRoute(r);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow"
                          >
                            Attiva
                          </button>
                        ) : (
                          <span className="text-emerald-400 p-1.5">
                            <Check className="w-5 h-5" />
                          </span>
                        )}

                        {r.isCustom && (
                          <button
                            onClick={() => onDeleteRoute(r.id)}
                            title="Elimina rotta personalizzata"
                            className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ADD NEW ROUTE FORM */}
          {activeTab === 'add' && (
            <form onSubmit={handleCreateRoute} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Departure Airport Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">
                    Aeroporto di Partenza (Departure) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsManualDep(!isManualDep)}
                    className="text-[11px] text-cyan-400 hover:underline"
                  >
                    {isManualDep ? 'Cerca nel catalogo europeo' : 'Inserisci coordinate manuali'}
                  </button>
                </div>

                {!isManualDep ? (
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Cerca per città o IATA (es. Roma, FCO, Milano, MXP)..."
                      value={selectedDep ? `${selectedDep.city} (${selectedDep.iata}) - ${selectedDep.name}` : depQuery}
                      onChange={(e) => {
                        setSelectedDep(null);
                        setDepQuery(e.target.value);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    {depQuery && !selectedDep && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-20 max-h-44 overflow-y-auto">
                        {filteredDepAirports.length > 0 ? (
                          filteredDepAirports.map((a) => (
                            <div
                              key={a.iata}
                              onClick={() => {
                                setSelectedDep(a);
                                setDepQuery('');
                              }}
                              className="px-3.5 py-2 hover:bg-cyan-950/50 cursor-pointer border-b border-slate-800 last:border-0 flex items-center justify-between"
                            >
                              <div>
                                <span className="font-bold text-white text-xs">{a.city}</span>{' '}
                                <span className="text-[11px] text-slate-400">({a.name})</span>
                              </div>
                              <span className="text-xs font-mono font-bold text-cyan-400">{a.iata}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-xs text-slate-400">Nessun aeroporto trovato.</div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="IATA (es. CAG)"
                      value={manualDepIata}
                      onChange={(e) => setManualDepIata(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white uppercase"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Lat (es. 39.25)"
                      value={manualDepLat}
                      onChange={(e) => setManualDepLat(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Lon (es. 9.05)"
                      value={manualDepLon}
                      onChange={(e) => setManualDepLon(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Destination Airport Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">
                    Aeroporto di Destinazione (Arrival) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsManualDest(!isManualDest)}
                    className="text-[11px] text-cyan-400 hover:underline"
                  >
                    {isManualDest ? 'Cerca nel catalogo europeo' : 'Inserisci coordinate manuali'}
                  </button>
                </div>

                {!isManualDest ? (
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Cerca per città o IATA (es. Londra, LHR, Parigi, CDG)..."
                      value={selectedDest ? `${selectedDest.city} (${selectedDest.iata}) - ${selectedDest.name}` : destQuery}
                      onChange={(e) => {
                        setSelectedDest(null);
                        setDestQuery(e.target.value);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    {destQuery && !selectedDest && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-20 max-h-44 overflow-y-auto">
                        {filteredDestAirports.length > 0 ? (
                          filteredDestAirports.map((a) => (
                            <div
                              key={a.iata}
                              onClick={() => {
                                setSelectedDest(a);
                                setDestQuery('');
                              }}
                              className="px-3.5 py-2 hover:bg-cyan-950/50 cursor-pointer border-b border-slate-800 last:border-0 flex items-center justify-between"
                            >
                              <div>
                                <span className="font-bold text-white text-xs">{a.city}</span>{' '}
                                <span className="text-[11px] text-slate-400">({a.name})</span>
                              </div>
                              <span className="text-xs font-mono font-bold text-cyan-400">{a.iata}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-xs text-slate-400">Nessun aeroporto trovato.</div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="IATA (es. CTA)"
                      value={manualDestIata}
                      onChange={(e) => setManualDestIata(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white uppercase"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Lat (es. 37.46)"
                      value={manualDestLat}
                      onChange={(e) => setManualDestLat(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Lon (es. 15.06)"
                      value={manualDestLon}
                      onChange={(e) => setManualDestLon(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Estimated Flight Duration */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Tempo Stimato di Volo Iniziale (Ore e Minuti) *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2">
                    <input
                      type="number"
                      min="0"
                      max="18"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      className="w-full bg-transparent text-sm text-white font-mono focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">Ore</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2">
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={minutes}
                      onChange={(e) => setMinutes(e.target.value)}
                      className="w-full bg-transparent text-sm text-white font-mono focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">Minuti</span>
                  </div>
                </div>
              </div>

              {/* Optional Flight Details */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Numero Volo (Opzionale)</label>
                  <input
                    type="text"
                    placeholder="es. AZ 1234, FR 450"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Quota Crociera (Piedi)</label>
                  <input
                    type="number"
                    placeholder="es. 36000"
                    value={cruiseAlt}
                    onChange={(e) => setCruiseAlt(e.target.value)}
                    className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Salva ed Attiva Questa Rotta
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: APP PREFERENCES */}
          {activeTab === 'preferences' && (
            <div className="space-y-4">
              {/* Unit System */}
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700">
                <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2">
                  Unità di Misura Aeronautiche
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['aviation', 'metric', 'imperial'] as UnitSystem[]).map((u) => (
                    <button
                      key={u}
                      onClick={() => onUpdateSettings({ unitSystem: u })}
                      className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all ${
                        settings.unitSystem === u
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-850'
                      }`}
                    >
                      {u === 'aviation' && 'Nodi / NM / Piedi'}
                      {u === 'metric' && 'km/h / km / Metri'}
                      {u === 'imperial' && 'mph / Miglia / ft'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Map Layers & Rings */}
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
                <label className="text-xs font-bold text-white uppercase tracking-wider block">
                  Visualizzazione Mappa Vettoriale
                </label>

                <div className="flex items-center justify-between text-xs">
                  <span>Anelli Radar Portata (Range Rings)</span>
                  <input
                    type="checkbox"
                    checked={settings.showRangeRings}
                    onChange={(e) => onUpdateSettings({ showRangeRings: e.target.checked })}
                    className="w-4 h-4 rounded text-cyan-500"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span>Mostra Tutti gli Aeroporti d'Europa</span>
                  <input
                    type="checkbox"
                    checked={settings.showAirports}
                    onChange={(e) => onUpdateSettings({ showAirports: e.target.checked })}
                    className="w-4 h-4 rounded text-cyan-500"
                  />
                </div>
              </div>

              {/* OpenLayers Base Map Style */}
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 space-y-2.5">
                <label className="text-xs font-bold text-white uppercase tracking-wider block">
                  Stile Mappa OpenLayers
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['carto-dark', 'osm-standard', 'carto-voyager', 'vector-only'] as TileStyleId[]).map((sid) => (
                    <button
                      key={sid}
                      onClick={() => onUpdateSettings({ mapTileStyle: sid })}
                      className={`p-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                        (settings.mapTileStyle || 'carto-dark') === sid
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {TILE_STYLES[sid].shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* PWA Offline Installation Card */}
              <div className="p-3.5 rounded-xl bg-cyan-950/35 border border-cyan-500/40 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  <span>Installa App Offline (PWA su Android / iOS)</span>
                </div>
                <p className="text-xs text-slate-300">
                  Una volta pubblicata su GitHub Pages (HTTPS), chiunque può installare SkyTracker direttamente da Chrome Android o Safari iOS sulla schermata Home e usarla <strong>100% offline in modalità aereo</strong>, salvando la sessione di volo anche chiudendo il browser.
                </p>
                <div className="pt-1">
                  <PWAInstallButton />
                </div>
              </div>

              {/* Download Compiled ZIP Bundle */}
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <FileArchive className="w-4 h-4 text-emerald-400" />
                  <span>Download Compilato Production (dist/)</span>
                </div>
                <p className="text-xs text-slate-300">
                  L'applicazione è stata compilata con <code>npm run build</code> completa di PWA (Service Worker + Manifest) e OpenLayers. Puoi scaricare il pacchetto <strong>.zip</strong> pronto da caricare su GitHub Pages o qualsiasi server statico HTTPS.
                </p>
                <div className="pt-1">
                  <a
                    id="btn-download-compiled-zip"
                    href="./skytracker-dist.zip"
                    download="skytracker-offline-dist.zip"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Scarica skytracker-offline-dist.zip
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AIRPLANE MODE GPS GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/40">
                <h4 className="font-bold text-cyan-300 mb-1 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-cyan-400" /> Come usare l'app a bordo dell'aereo:
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-200 mt-2">
                  <li>
                    <strong>Attiva la Modalità Aereo</strong> sul tuo smartphone (come richiesto dalle norme di sicurezza).
                  </li>
                  <li>
                    <strong>Mantieni attivo il GPS / Posizione</strong>: i ricevitori GPS moderni sono passivi (ricevono solo segnali dai satelliti senza trasmettere onde radio) e funzionano anche in modalità aereo.
                  </li>
                  <li>
                    <strong>Posiziona lo smartphone vicino al finestrino</strong> dell'aereo per ottenere un fix satellitare ottimale e rapido.
                  </li>
                  <li>
                    L'app utilizzerà la mappa vettoriale europea già memorizzata al 100% offline, calcolando la velocità media e il tempo rimanente stimato in tempo reale.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
