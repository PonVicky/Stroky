import React, { useEffect, useState } from 'react';
import { ConsistencyChart } from './ConsistencyChart';

interface ResultCardProps {
  results: {
    wpm: number;
    rawWpm: number;
    accuracy: number;
    correctChars: number;
    incorrectChars: number;
    extraChars: number;
    timeTaken: number;
    consistency: number[];
  } | null;
  mode: 'time' | 'words';
  timeOption: number;
  wordsOption: number;
  onRetry: () => void;
  onNewTest: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  results,
  mode,
  timeOption,
  wordsOption,
  onRetry,
  onNewTest
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger fade in animation
    const t = setTimeout(() => setMounted(true), 10);
    
    // Handle Tab to focus Retry
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        document.getElementById('retry-button')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!results) return null;

  const handleShare = () => {
    const text = `Stroky: ${results.wpm} WPM / ${results.accuracy}% ACC (${
      mode === 'time' ? `${timeOption}s` : `${wordsOption} words`
    }) — stroky.gg`;
    navigator.clipboard.writeText(text);
    // Optional: could add a toast here
  };

  return (
    <div 
      className={`w-full flex flex-col gap-8 transition-opacity duration-500 ease-in-out ${
        mounted ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="flex flex-wrap gap-4 sm:gap-12 text-muted text-[12px] uppercase tracking-wider">
        <div>
          TEST TYPE: <span className="text-amber">{mode} {mode === 'time' ? timeOption : wordsOption}</span>
        </div>
        <div>
          RAW WPM: <span className="text-main">{results.rawWpm}</span>
        </div>
        <div>
          CHARACTERS: <span className="text-main">{results.correctChars}/{results.incorrectChars}/{results.extraChars}</span>
        </div>
        <div>
          ERRORS: <span className="text-main">{results.incorrectChars + results.extraChars}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-8 sm:gap-20 items-end">
        <div>
          <div className="text-6xl sm:text-[80px] font-bold text-amber leading-none">{results.wpm}</div>
          <div className="text-[16px] sm:text-[20px] text-muted tracking-wider">WPM</div>
        </div>
        <div>
          <div className="text-6xl sm:text-[80px] font-bold text-main leading-none">{results.accuracy}%</div>
          <div className="text-[16px] sm:text-[20px] text-muted tracking-wider">ACCURACY</div>
        </div>
      </div>

      <div className="w-full">
        <div className="text-muted text-[12px] uppercase tracking-wider mb-2">Consistency</div>
        <ConsistencyChart data={results.consistency} />
      </div>

      <div className="flex flex-wrap justify-center gap-6 sm:gap-8 mt-4 text-[14px] text-muted">
        <button 
          id="retry-button"
          onClick={onRetry}
          className="hover:text-amber focus:text-amber focus:outline-none transition-colors flex items-center gap-2"
        >
          <span>↺</span> RETRY
        </button>
        <button 
          onClick={onNewTest}
          className="hover:text-amber transition-colors flex items-center gap-2"
        >
          <span>+</span> NEW TEST
        </button>
        <button 
          onClick={handleShare}
          className="hover:text-amber transition-colors flex items-center gap-2"
        >
          <span>⤴</span> SHARE
        </button>
      </div>
    </div>
  );
};
