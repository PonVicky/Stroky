import React from 'react';
import type { TestMode, TimeOption, WordsOption } from '../hooks/useTypingEngine';

interface ModeSelectorProps {
  mode: TestMode;
  setMode: (mode: TestMode) => void;
  timeOption: TimeOption;
  setTimeOption: (time: TimeOption) => void;
  wordsOption: WordsOption;
  setWordsOption: (words: WordsOption) => void;
  punctuation: boolean;
  setPunctuation: (val: boolean) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  mode,
  setMode,
  timeOption,
  setTimeOption,
  wordsOption,
  setWordsOption,
  punctuation,
  setPunctuation
}) => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-[12px] text-muted select-none">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMode('time')}
          className={`flex items-center gap-1 transition-colors ${
            mode === 'time' ? 'text-amber border-b-2 border-amber hover:cursor-pointer pb-0.5 -mb-[2px]' : 'hover:text-main'
          }`}
        > 
          TIME
        </button>
        <div className="h-4 w-px bg-muted opacity-30 mx-1"></div>
        <button
          onClick={() => setMode('words')}
          className={`flex items-center gap-1 transition-colors hover:cursor-pointer ${
            mode === 'words' ? 'text-amber border-b-2 border-amber  pb-0.5 -mb-[2px]' : 'hover:text-main'
          }`}
        >
          WORDS
        </button>
      </div>

      <div className="h-4 w-px bg-muted opacity-30"></div>

      {mode === 'time' ? (
        <div className="flex items-center gap-4">
          {[15, 30, 60].map((t) => (
            <button
              key={t}
              onClick={() => setTimeOption(t as TimeOption)}
              className={`transition-colors hover:cursor-pointer ${timeOption === t ? 'text-amber' : 'hover:text-main'}`}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-4">
          {[25, 50, 100].map((w) => (
            <button
              key={w}
              onClick={() => setWordsOption(w as WordsOption)}
              className={`transition-colors ${wordsOption === w ? 'text-amber' : 'hover:text-main'}`}
            >
              {w}
            </button>
          ))}
        </div>
      )}

      <div className="h-4 w-px bg-muted opacity-30"></div>

      <button
        onClick={() => setPunctuation(!punctuation)}
        className={`transition-colors hover:cursor-pointer ${punctuation ? 'text-amber' : 'hover:text-main'}`}
      >
        PUNCTUATION
      </button>
    </div>
  );
};
