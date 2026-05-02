import React from 'react';

interface ConsistencyChartProps {
  data: number[];
}

export const ConsistencyChart: React.FC<ConsistencyChartProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const maxWpm = Math.max(...data, 1);
  // Optional: smooth/group data if there are too many samples to fit nicely,
  // but for simplicity we assume `data` has a reasonable amount (10-20 points).
  // The PRD mentions ~10 bars. If we have more, we can sample it.
  
  const MAX_BARS = 10;
  let chartData = data;
  
  if (data.length > MAX_BARS) {
    chartData = [];
    const chunkSize = Math.ceil(data.length / MAX_BARS);
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      const avg = chunk.reduce((a, b) => a + b, 0) / chunk.length;
      chartData.push(Math.round(avg));
    }
  }

  return (
    <div className="w-full flex items-end justify-between h-[100px] gap-2 pt-4 border-b border-surface/20">
      {chartData.map((val, idx) => {
        const heightPercent = Math.max(10, (val / maxWpm) * 100);
        return (
          <div 
            key={idx} 
            className="flex-1 bg-amber opacity-80 rounded-t-sm transition-all hover:opacity-100 relative group"
            style={{ height: `${heightPercent}%` }}
          >
            {/* Tooltip on hover */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface text-main text-[12px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {val} WPM
            </div>
          </div>
        );
      })}
    </div>
  );
};
