import React, { useState, useEffect } from 'react';
import { Thermometer, Droplets, Clock } from 'lucide-react';
import { deviceApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { checkPermission } from '../utils/permissions';
import { useToast } from '../context/ToastContext';
import SensorCard from '../components/SensorCard';
import SkeletonCard from '../components/SkeletonCard';
import RelayToggle from '../components/RelayToggle';
import StatusBadge from '../components/StatusBadge';

const Dashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);

  const fetchData = async () => {
    try {
      const res = await deviceApi.getData();
      if (res.data.success) {
        setData(res.data.data);
        
        // Notify if device came back online
        if (!res.data.data.deviceOnline && !wasOffline) {
          showToast('Device went offline. Showing simulator data.', 'error');
          setWasOffline(true);
        } else if (res.data.data.deviceOnline && wasOffline) {
          showToast('Device came back online!', 'success');
          setWasOffline(false);
        }
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // Initial fetch
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [wasOffline, showToast]);

  const canControl = checkPermission(user?.role, 'CONTROL_RELAY');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time device monitoring</p>
        </div>
        
        {data && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              Last update: {new Date(data.lastUpdated).toLocaleTimeString()}
            </div>
            <StatusBadge isOnline={data.deviceOnline} source={data.source} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : data ? (
          <>
            <SensorCard 
              title="Temperature"
              value={data.temperature}
              unit="°C"
              icon={Thermometer}
              colorClass="bg-orange-500"
              borderClass="border-orange-500/20"
            />
            <SensorCard 
              title="Humidity"
              value={data.humidity}
              unit="%"
              icon={Droplets}
              colorClass="bg-cyan-500"
              borderClass="border-cyan-500/20"
            />
          </>
        ) : null}
      </div>

      {canControl && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Device Control</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? <SkeletonCard /> : data && (
              <RelayToggle initialState={data.relay_state} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
