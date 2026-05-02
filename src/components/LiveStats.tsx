import React from 'react';
import type { TestMode } from '../hooks/useTypingEngine';

interface LiveStatsProps {
  phase: 'idle' | 'running' | 'finished';
  mode: TestMode;
  timeLeft: number;
  wordsTyped: number;
  wordsOption: number;
  liveWPM: number;
  liveAcc: number;
}

export const LiveStats: React.FC<LiveStatsProps> = ({
  phase,
  mode,
  timeLeft,
  wordsTyped,
  wordsOption,
  liveWPM,
  liveAcc
}) => {
  if (phase === 'idle') return <div className="h-6 opacity-0"></div>;
  if (phase === 'finished') return <div className="h-6 opacity-0"></div>;

  return (
    <div className="flex justify-between items-center text-[20px] text-amber mb-2 transition-opacity duration-300">
      <div className="font-bold">
        {mode === 'time' ? timeLeft : `${wordsTyped}/${wordsOption}`}
      </div>
      <div className="flex gap-6 text-[14px] text-muted">
        <div>
          <span className="text-main">{liveWPM}</span> WPM
        </div>
        <div>
          <span className="text-main">{liveAcc}%</span> ACC
        </div>
      </div>
    </div>
  );
};
