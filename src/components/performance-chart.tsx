'use client';

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface PerformanceChartProps {
  data: {
    name: string;
    value: number;
    color: string;
  }[];
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-black text-white italic tracking-tight uppercase">User Distribution</h3>
          <p className="text-zinc-500 text-sm font-medium">Breakdown of learner types</p>
        </div>
      </div>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#71717a', fontSize: 12, fontWeight: 600 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#71717a', fontSize: 12 }}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)', radius: 10 }}
              contentStyle={{ 
                backgroundColor: '#18181b', 
                border: '1px solid #27272a', 
                borderRadius: '16px',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)'
              }}
              itemStyle={{ color: '#fff', fontWeight: 700 }}
            />
            <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={50}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
