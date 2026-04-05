import React, { useState, useEffect } from 'react';
import { deviceApi } from '../api';
import TimeseriesChart from '../components/charts/TimeseriesChart';

const History = () => {
  const [variable, setVariable] = useState('temperature');
  const [range, setRange] = useState(1); // Hours
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await deviceApi.getHistory(variable, range);
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [variable, range]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">History & Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Timeseries visualization</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
              onClick={() => setVariable('temperature')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                variable === 'temperature' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Temperature
            </button>
            <button
              onClick={() => setVariable('humidity')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                variable === 'humidity' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Humidity
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Range:</span>
            <select
              value={range}
              onChange={(e) => setRange(Number(e.target.value))}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2"
            >
              <option value={1}>Last 1 Hour</option>
              <option value={6}>Last 6 Hours</option>
              <option value={24}>Last 24 Hours</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="h-72 flex items-center justify-center">
            <div className="skeleton w-full h-full rounded-xl opacity-30"></div>
          </div>
        ) : (
          <TimeseriesChart 
            data={data}
            dataKey="value"
            name={variable === 'temperature' ? 'Temperature' : 'Humidity'}
            color={variable === 'temperature' ? '#f97316' : '#06b6d4'}
            unit={variable === 'temperature' ? '°C' : '%'}
          />
        )}
      </div>
    </div>
  );
};

export default History;
