import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const TimeseriesChart = ({ data, dataKey, color, name, unit }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 font-mono text-sm">
        No data available for this period.
      </div>
    );
  }

  // Format time for X-axis (HH:MM)
  const formatTime = (tickItem) => {
    const date = new Date(tickItem);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Custom toolitp
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const date = new Date(label);
      return (
        <div className="glass-card !bg-slate-900 border !border-slate-700/50 p-3 shadow-xl">
          <p className="text-slate-400 text-xs mb-1">
            {date.toLocaleDateString()} {date.toLocaleTimeString()}
          </p>
          <p className="font-mono font-bold text-slate-100">
            {name}: <span style={{ color }}>{payload[0].value}</span> {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-72 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={formatTime} 
            stroke="#475569" 
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            stroke="#475569" 
            tick={{ fill: '#64748b', fontSize: 12 }}
            domain={['auto', 'auto']}
            tickMargin={10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1, strokeDasharray: '4 4' }} />
          <Line 
            type="monotone" 
            dataKey="value" // expects { timestamp, value }
            stroke={color} 
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 6, fill: color, stroke: '#0f1729', strokeWidth: 2 }}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimeseriesChart;
