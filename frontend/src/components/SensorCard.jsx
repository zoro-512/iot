import React from 'react';

const SensorCard = ({ title, value, unit, icon: Icon, colorClass, borderClass }) => {
  return (
    <div className={`glass-card-hover p-6 relative overflow-hidden group`}>
      {/* Background glow effect top-right */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full ${colorClass} blur-3xl opacity-10 group-hover:opacity-20 transition-opacity duration-500`}></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-slate-400 font-medium">{title}</h3>
        <div className={`p-2 rounded-lg bg-slate-800/50 border ${borderClass}`}>
          <Icon className="w-5 h-5 text-slate-200" />
        </div>
      </div>
      
      <div className="flex items-baseline gap-2 relative z-10">
        <span className="metric-value text-slate-100 group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-400 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
          {value}
        </span>
        <span className="text-slate-500 font-medium font-mono">{unit}</span>
      </div>
    </div>
  );
};

export default SensorCard;
