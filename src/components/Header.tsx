import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { ModeSelector } from './ModeSelector';
import type { TestMode, TimeOption, WordsOption } from '../hooks/useTypingEngine';

interface HeaderProps {
  mode: TestMode;
  setMode: (mode: TestMode) => void;
  timeOption: TimeOption;
  setTimeOption: (time: TimeOption) => void;
  wordsOption: WordsOption;
  setWordsOption: (words: WordsOption) => void;
  punctuation: boolean;
  setPunctuation: (val: boolean) => void;
  phase: 'idle' | 'running' | 'finished';
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  setMode,
  timeOption,
  setTimeOption,
  wordsOption,
  setWordsOption,
  punctuation,
  setPunctuation,
  phase,
  onLogoClick
}) => {
  const [isDark, setIsDark] = useState(true);

  // Read theme from html class on mount
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  // Fade out header when test is running
  const opacity = phase === 'running' ? 'opacity-0 pointer-events-none' : 'opacity-100';

  return (
    <header className={`w-full flex flex-wrap md:flex-nowrap items-center justify-between gap-y-6 py-6 md:py-8 transition-opacity duration-500 ${opacity}`}>
      <div className="flex items-center gap-2 order-1">
        <button onClick={onLogoClick} className="text-amber font-bold text-[18px] tracking-tighter hover:cursor-pointer transition-opacity hover:opacity-80 outline-none">Stroky</button>
      </div>

      <div className="flex items-center gap-4 text-muted order-2 md:order-3">
        <button 
          onClick={toggleTheme}
          className="relative flex items-center justify-center w-8 h-8 hover:text-main hover:cursor-pointer transition-colors outline-none"
          title="Toggle Theme"
        >
          <Sun 
            className={`absolute w-5 h-5 transition-all duration-500 ease-in-out ${
              isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0'
            }`} 
          />
          <Moon 
            className={`absolute w-5 h-5 transition-all duration-500 ease-in-out ${
              !isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 rotate-90 opacity-0'
            }`} 
          />
        </button>
      </div>

      <div className="w-full md:w-auto md:flex-1 flex justify-center order-3 md:order-2">
        <ModeSelector 
          mode={mode}
          setMode={setMode}
          timeOption={timeOption}
          setTimeOption={setTimeOption}
          wordsOption={wordsOption}
          setWordsOption={setWordsOption}
          punctuation={punctuation}
          setPunctuation={setPunctuation}
        />
      </div>
    </header>
  );
};
