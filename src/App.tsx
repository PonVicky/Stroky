import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LiveStats } from './components/LiveStats';
import { WordDisplay } from './components/WordDisplay';
import { ResultCard } from './components/ResultCard';
import { useTypingEngine } from './hooks/useTypingEngine';
import type { TestMode, TimeOption, WordsOption } from './hooks/useTypingEngine';

function App() {
  const [mode, setMode] = useState<TestMode>('time');
  const [timeOption, setTimeOption] = useState<TimeOption>(15);
  const [wordsOption, setWordsOption] = useState<WordsOption>(25);
  const [punctuation, setPunctuation] = useState(false);

  const {
    phase,
    words,
    liveWPM,
    liveAcc,
    timeLeft,
    wordsTyped,
    results,
    wordRefs,
    containerRef,
    currentInputValue,
    hasInputError,
    initTest,
    handleInputChange,
    handleKeyDown
  } = useTypingEngine({
    mode,
    timeOption,
    wordsOption,
    punctuation
  });

  const resetToDefault = () => {
    setMode('time');
    setTimeOption(15);
    setWordsOption(25);
    setPunctuation(false);
    initTest();
  };

  // Handle global shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        initTest(); // New Test
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [initTest]);

  // Read theme on mount to apply initially if needed, though index.html sets dark.
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 sm:px-8 pb-8">
      <div className="w-full max-w-[1000px] flex-1 flex flex-col mx-auto">
        
        <Header 
          mode={mode}
          setMode={setMode}
          timeOption={timeOption}
          setTimeOption={setTimeOption}
          wordsOption={wordsOption}
          setWordsOption={setWordsOption}
          punctuation={punctuation}
          setPunctuation={setPunctuation}
          phase={phase}
          onLogoClick={resetToDefault}
        />

        <main className="flex-1 flex flex-col justify-center w-full">
          {phase !== 'finished' ? (
            <div className="w-full">
              <LiveStats 
                phase={phase}
                mode={mode}
                timeLeft={timeLeft}
                wordsTyped={wordsTyped}
                wordsOption={wordsOption}
                liveWPM={liveWPM}
                liveAcc={liveAcc}
              />
              
              <WordDisplay 
                words={words}
                wordRefs={wordRefs}
                containerRef={containerRef}
                phase={phase}
                currentInputValue={currentInputValue}
                hasInputError={hasInputError}
                onRestart={initTest}
                handleInputChange={handleInputChange}
                handleKeyDown={handleKeyDown}
              />
              
              <div 
                className={`mt-12 flex justify-center transition-opacity duration-300 ${
                  phase === 'idle' ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <button 
                  onClick={initTest}
                  className="px-6 py-2 rounded-full hover:cursor-pointer text-muted hover:text-main hover:bg-surface transition-all text-[12px] uppercase tracking-wider"
                >
                  ↺ Restart Test
                </button>
              </div>
            </div>
          ) : (
            <ResultCard 
              results={results}
              mode={mode}
              timeOption={timeOption}
              wordsOption={wordsOption}
              onRetry={initTest}
              onNewTest={initTest}
            />
          )}
        </main>

        <footer className="w-full text-center py-4 text-muted text-[12px] tracking-wide opacity-50">
          stroky · feel every stroke
        </footer>

      </div>
    </div>
  );
}

export default App;
