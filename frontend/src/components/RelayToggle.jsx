import React, { useState } from 'react';
import { Power } from 'lucide-react';
import { deviceApi } from '../api';
import { useToast } from '../context/ToastContext';

const RelayToggle = ({ initialState, onToggle }) => {
  const [isOn, setIsOn] = useState(initialState === '1');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleToggle = async () => {
    if (loading) return;
    const newValue = isOn ? '0' : '1';
    setLoading(true);

    try {
      const res = await deviceApi.controlRelay(newValue);
      
      if (res.data.success) {
        setIsOn(newValue === '1');
        if (onToggle) onToggle(newValue);
        
        if (newValue === '1') {
          showToast('Relay turned ON successfully', 'success');
        } else {
          showToast('Relay turned OFF successfully', 'info');
        }

        if (!res.data.anedyaSync) {
          showToast('Anedya cloud sync failed. Updated locally only.', 'error');
        }
      }
    } catch (err) {
      showToast('Failed to toggle relay', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card-hover p-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl border ${isOn ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-800/50 border-white/[0.08]'}`}>
          <Power className={`w-6 h-6 ${isOn ? 'text-emerald-400' : 'text-slate-400'}`} />
        </div>
        <div>
          <h3 className="text-slate-200 font-semibold text-lg leading-tight">Main Relay</h3>
          <p className="text-sm text-slate-400 mt-0.5">Control connected device</p>
        </div>
      </div>

      <button
        onClick={handleToggle}
        disabled={loading}
        className={`${isOn ? 'relay-on' : 'relay-off'} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-checked={isOn}
        role="switch"
      >
        <span
          className={`absolute h-5 w-5 rounded-full bg-white transition-transform duration-300 shadow-md ${
            isOn ? 'translate-x-[30px]' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

export default RelayToggle;
