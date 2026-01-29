
import React from 'react';

interface VitalCardProps {
  label: string;
  value: number | string;
  unit: string;
  icon: React.ReactNode;
  color: string;
  trend?: 'up' | 'down' | 'stable';
}

const VitalCard: React.FC<VitalCardProps> = ({ label, value, unit, icon, color, trend }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm transition-all hover:border-slate-700">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-xl`}>
          {icon}
        </div>
        {trend && (
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Real-time
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="text-slate-400 text-sm font-medium">{label}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold tracking-tight">{value}</span>
          <span className="text-slate-500 text-sm">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default VitalCard;
