import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';

const StatusBadge = ({ isOnline, source }) => {
  if (isOnline) {
    return (
      <div className="badge-online">
        <Wifi className="w-3.5 h-3.5" />
        <span>Connected</span>
        {source === 'simulator' && (
          <span className="ml-1 text-[10px] uppercase font-mono text-emerald-500/50">(Sim)</span>
        )}
      </div>
    );
  }

  return (
    <div className="badge-offline">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline</span>
    </div>
  );
};

export default StatusBadge;
