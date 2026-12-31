import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-medium">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>App Installata (Modalità Offline Pronta)</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        id={compact ? 'btn-pwa-install-hud' : 'btn-pwa-install-modal'}
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all shadow-md shadow-emerald-500/20 cursor-pointer ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-4 py-2.5 text-xs'
        }`}
        title="Installa SkyTracker sullo smartphone per l'uso 100% offline"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? 'Installa' : 'Installa App Offline su Smartphone'}</span>
      </button>
    );
  }

  // Fallback for iOS Safari or browsers where beforeinstallprompt has not fired yet
  if (isIOS || !compact) {
    return (
      <>
        <button
          id={compact ? 'btn-pwa-ios-hud' : 'btn-pwa-guide-modal'}
          onClick={() => setShowGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 font-semibold transition-all cursor-pointer ${
            compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
          title="Come installare l'app sulla schermata Home"
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{compact ? 'Installa' : 'Come Installare su Android / iOS'}</span>
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-slate-900 border border-emerald-500/40 p-5 shadow-2xl text-slate-100 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-sm text-white">Installa App Offline</h3>
                </div>
                <button
                  onClick={() => setShowGuide(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
                  <p className="text-slate-200 font-medium">Su iPhone / iPad (Safari):</p>
                  <ol className="list-decimal list-inside space-y-2">
                    <li>
                      Tocca il pulsante <strong className="text-white inline-flex items-center gap-1"><Share className="w-3 h-3 text-cyan-400" /> Condividi</strong> nella barra di Safari.
                    </li>
                    <li>
                      Scorri e seleziona <strong className="text-white inline-flex items-center gap-1"><PlusSquare className="w-3 h-3 text-emerald-400" /> Aggiungi alla schermata Home</strong>.
                    </li>
                    <li>
                      Apri l'icona <strong>SkyTracker</strong> dalla Home: funzionerà offline in modalità aereo.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
                  <p className="text-slate-200 font-medium">Su Android (Chrome da GitHub Pages / HTTPS):</p>
                  <ol className="list-decimal list-inside space-y-2">
                    <li>
                      Apri l'app in <strong>Chrome</strong> mentre sei connesso a internet.
                    </li>
                    <li>
                      Tocca il menu <strong className="text-white">⋮</strong> in alto a destra e scegli <strong className="text-white">Aggiungi a schermata Home / Installa app</strong>.
                    </li>
                    <li>
                      Prima del volo, apri <strong>Mappa Offline</strong> e scarica i tile del corridoio Italia–Grecia: resteranno salvati in locale.
                    </li>
                  </ol>
                </div>
              )}

              <button
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all"
              >
                Ho Capito
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
