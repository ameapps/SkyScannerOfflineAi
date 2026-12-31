import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      id="pwa-offline-banner"
      className="px-3 py-1 bg-amber-950/90 border-b border-amber-500/40 text-amber-300 text-[11px] font-mono flex items-center justify-center gap-2 shrink-0"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>MODALITÀ OFFLINE ATTIVA — Mappa e dati serviti dalla cache locale</span>
    </div>
  );
};
