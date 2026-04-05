import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="glass-card p-6 h-[140px] flex flex-col justify-between">
      <div className="flex justify-between items-start mb-4">
        <div className="skeleton h-5 w-24 rounded"></div>
        <div className="skeleton w-9 h-9 rounded-lg opacity-50"></div>
      </div>
      <div>
        <div className="skeleton h-10 w-20 rounded mb-1"></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
