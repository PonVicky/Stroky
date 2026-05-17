import React, { useRef, useEffect } from 'react';

interface WordDisplayProps {
  words: string[];
  wordRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  phase: 'idle' | 'running' | 'finished';
  currentInputValue: string;
  hasInputError: boolean;
  onRestart: () => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export const WordDisplay: React.FC<WordDisplayProps> = ({
  words,
  wordRefs,
  containerRef,
  phase,
  currentInputValue,
  hasInputError,
  onRestart,
  handleInputChange,
  handleKeyDown
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleWrapperClick = () => {
    if (phase !== 'finished') {
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    if (phase !== 'finished') {
      inputRef.current?.focus();
    }
  }, [phase]);

  return (
    <div 
      className="w-full flex flex-col gap-8 items-center"
      onClick={handleWrapperClick}
    >
      <div className="relative w-full h-[140px] overflow-hidden select-none text-[24px] sm:text-[32px] leading-[36px] sm:leading-[48px] tracking-[-0.02em]">
        {/* Words Container */}
        <div
          ref={containerRef}
          className="flex flex-wrap gap-x-3 gap-y-1 transition-transform duration-150 ease-out py-[10px]"
          style={{ willChange: 'transform' }}
        >
          {words.map((word, wIdx) => (
            <div
              key={wIdx}
              ref={(el) => { wordRefs.current[wIdx] = el; }}
              className={wIdx === 0 ? 'word-active' : 'word-default'}
            >
              {word}
            </div>
          ))}
        </div>
      </div>

      {/* Input and Redo Button Container */}
      <div className="w-full flex items-center justify-center gap-4">
        {/* Visible Input Box */}
        <input
          ref={inputRef}
          type="text"
          value={currentInputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className={`w-full max-w-[400px] text-xl sm:text-[24px] rounded-lg px-6 py-3 outline-none border-2 transition-colors placeholder-muted text-center ${
            hasInputError 
              ? 'bg-error/20 border-error/50 text-error focus:border-error' 
              : 'bg-surface border-surface text-main focus:border-amber/50'
          }`}
          placeholder="Type here..."
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          data-gramm="false"
          spellCheck="false"
          autoFocus
        />

        {/* Redo Button */}
        <button
          onClick={(e) => {
            e.stopPropagation(); // Prevent input focus trigger from wrapper
            onRestart();
          }}
          className="p-3 rounded-lg text-muted hover:text-main hover:bg-surface focus:outline-none focus:text-main focus:bg-surface transition-colors outline-none cursor-pointer"
          title="Restart Test (Tab + Enter)"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
        </button>
      </div>
    </div>
  );
};
