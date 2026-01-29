
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { HistoryPoint } from '../types';

interface VitalsChartProps {
  data: HistoryPoint[];
}

const VitalsChart: React.FC<VitalsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[300px] bg-slate-900/30 rounded-2xl p-4 border border-slate-800">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
            itemStyle={{ fontSize: '12px' }}
          />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
          <Line 
            type="monotone" 
            dataKey="hr" 
            name="Heart Rate" 
            stroke="#ef4444" 
            strokeWidth={2} 
            dot={false} 
            animationDuration={300}
          />
          <Line 
            type="monotone" 
            dataKey="spo2" 
            name="SpO2" 
            stroke="#3b82f6" 
            strokeWidth={2} 
            dot={false}
            animationDuration={300}
          />
          <Line 
            type="monotone" 
            dataKey="rr" 
            name="Respiration" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VitalsChart;
