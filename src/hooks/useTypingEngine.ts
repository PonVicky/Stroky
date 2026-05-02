import { useState, useRef, useEffect, useCallback } from 'react';
import { COMMON_WORDS } from '../data/words';

export type TestMode = 'time' | 'words';
export type TimeOption = 15 | 30 | 60;
export type WordsOption = 25 | 50 | 100;

interface UseTypingEngineProps {
  mode: TestMode;
  timeOption: TimeOption;
  wordsOption: WordsOption;
  punctuation: boolean;
}

type Phase = 'idle' | 'running' | 'finished';

interface Results {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  timeTaken: number;
  consistency: number[]; // WPM samples
}

// Helper to shuffle array
const shuffle = <T>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const PUNCTUATION_MARKS = ['.', ',', '!', '?'];

export const useTypingEngine = ({
  mode,
  timeOption,
  wordsOption,
  punctuation
}: UseTypingEngineProps) => {
  const [phaseState, setPhaseState] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);
  const phase = phaseState;
  const [words, setWords] = useState<string[]>([]);
  const [liveWPM, setLiveWPM] = useState(0);
  const [liveAcc, setLiveAcc] = useState(100);
  const [results, setResults] = useState<Results | null>(null);
  
  const [timeLeft, setTimeLeft] = useState<number>(timeOption);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [currentInputValue, setCurrentInputValue] = useState('');

  const currentWordIndex = useRef(0);
  const typedInput = useRef<{ expected: string; typed: string }[]>([]);
  const startTime = useRef<number | null>(null);
  const rafId = useRef<number | null>(null);
  const lastUpdateTime = useRef<number>(0);
  const wpmHistory = useRef<number[]>([]);

  const wordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const calculateCurrentCorrectChars = useCallback(() => {
    let correct = 0;
    let typed = 0;
    for (let i = 0; i < currentWordIndex.current; i++) {
      const obj = typedInput.current[i];
      typed += obj.typed.length + 1; // +1 for space
      if (obj.typed === obj.expected) {
        correct += obj.expected.length + 1;
      } else {
        for (let j = 0; j < Math.min(obj.typed.length, obj.expected.length); j++) {
          if (obj.typed[j] === obj.expected[j]) correct++;
        }
      }
    }
    // Add current typing box
    const currentObj = typedInput.current[currentWordIndex.current];
    if (currentObj) {
      typed += currentInputValue.length;
      for (let j = 0; j < Math.min(currentInputValue.length, currentObj.expected.length); j++) {
        if (currentInputValue[j] === currentObj.expected[j]) correct++;
      }
    }
    return { correct, typed };
  }, [currentInputValue]);

  const scrollLogic = useCallback(() => {
    if (!containerRef.current) return;
    const currentWordEl = wordRefs.current[currentWordIndex.current];
    if (!currentWordEl) return;

    const wrapper = containerRef.current.parentElement;
    if (!wrapper) return;

    const wrapperTop = wrapper.getBoundingClientRect().top;
    const wordTop = currentWordEl.getBoundingClientRect().top;
    
    const firstWord = wordRefs.current[0];
    const lineHeight = firstWord ? firstWord.getBoundingClientRect().height : 48;
    // Word spacing includes padding/gap which is usually small.
    // We add a tiny buffer (4px) to ensure we clear the gap exactly if needed,
    // but moving up by `lineHeight + 4` matches `gap-y-1`.
    const rowHeight = lineHeight + 4;

    const offset = wordTop - wrapperTop;
    if (offset >= rowHeight * 0.8) {
       const transform = containerRef.current.style.transform;
       const currentY = transform ? parseInt(transform.replace(/[^\d.-]/g, '')) || 0 : 0;
       containerRef.current.style.transform = `translateY(${currentY - rowHeight}px)`;
    }
  }, []);

  const finishTest = useCallback((endWpm: number, raw: number, acc: number) => {
    setPhase('finished');
    if (rafId.current) cancelAnimationFrame(rafId.current);
    
    const elapsed = startTime.current ? (performance.now() - startTime.current) : 0;
    const { correct, typed } = calculateCurrentCorrectChars();
    
    setResults({
      wpm: Math.round(endWpm),
      rawWpm: Math.round(raw),
      accuracy: Math.round(acc),
      correctChars: correct,
      incorrectChars: typed - correct,
      extraChars: 0,
      timeTaken: Math.round(elapsed / 1000),
      consistency: wpmHistory.current
    });
  }, [calculateCurrentCorrectChars, setPhase]);

  const rafLoop = useCallback((timestamp: number) => {
    if (!startTime.current) startTime.current = timestamp;
    const elapsed = timestamp - startTime.current;
    
    if (timestamp - lastUpdateTime.current > 250) {
      lastUpdateTime.current = timestamp;
      
      const { correct, typed } = calculateCurrentCorrectChars();
      const minutes = elapsed / 60000;
      
      if (minutes > 0) {
        const wpm = (correct / 5) / minutes;
        const acc = typed > 0 ? (correct / typed) * 100 : 100;
        
        setLiveWPM(Math.round(wpm));
        setLiveAcc(Math.round(acc));
        
        if (wpmHistory.current.length < Math.floor(elapsed / 2000)) {
           wpmHistory.current.push(Math.round(wpm));
        }
      }

      if (mode === 'time') {
        const remaining = Math.max(0, Math.ceil(timeOption - (elapsed / 1000)));
        setTimeLeft(remaining);
        if (remaining <= 0) {
          const m = timeOption / 60;
          const wpm = (correct / 5) / m;
          const raw = (typed / 5) / m;
          const acc = typed > 0 ? (correct / typed) * 100 : 100;
          finishTest(wpm, raw, acc);
          return;
        }
      }
    }
    
    if (phaseRef.current === 'running') {
      rafId.current = requestAnimationFrame(rafLoop);
    }
  }, [mode, timeOption, finishTest, calculateCurrentCorrectChars]);

  const initTest = useCallback(() => {
    let wordList = shuffle(COMMON_WORDS);
    
    if (mode === 'words') {
      wordList = wordList.slice(0, wordsOption);
    } else {
      wordList = wordList.slice(0, 300); // 300 is plenty
    }

    if (punctuation) {
      wordList = wordList.map(w => {
        if (Math.random() < 0.25) {
          const mark = PUNCTUATION_MARKS[Math.floor(Math.random() * PUNCTUATION_MARKS.length)];
          return w + mark;
        }
        return w;
      });
    }

    setWords(wordList);
    setPhase('idle');
    setLiveWPM(0);
    setLiveAcc(100);
    setResults(null);
    setTimeLeft(mode === 'time' ? timeOption : 0);
    setWordsTyped(0);
    setCurrentInputValue('');

    currentWordIndex.current = 0;
    typedInput.current = wordList.map(w => ({ expected: w, typed: '' }));
    startTime.current = null;
    wpmHistory.current = [];
    
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = null;

    if (containerRef.current) {
      containerRef.current.style.transform = `translateY(0px)`;
    }
    
    setTimeout(() => {
       wordRefs.current.forEach((wEl, idx) => {
          if (!wEl) return;
          wEl.className = idx === 0 ? 'word-active' : 'word-default';
       });
    }, 0);
  }, [mode, timeOption, wordsOption, punctuation, setPhase]);

  useEffect(() => {
    initTest();
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [initTest]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (phaseRef.current === 'finished') return;
    if (phaseRef.current === 'idle') {
      setPhase('running');
      rafId.current = requestAnimationFrame(rafLoop);
    }
    setCurrentInputValue(e.target.value.trimStart());
  }, [rafLoop, setPhase]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phaseRef.current === 'finished') return;
    if (phaseRef.current === 'idle') {
      setPhase('running');
      rafId.current = requestAnimationFrame(rafLoop);
    }

    const { key } = e;
    const wordObj = typedInput.current[currentWordIndex.current];
    if (!wordObj) return;

    if (key === ' ') {
      e.preventDefault();
      if (currentInputValue === '') return;
      
      wordObj.typed = currentInputValue;
      const isCorrect = currentInputValue === wordObj.expected;
      const currentWordEl = wordRefs.current[currentWordIndex.current];
      
      if (currentWordEl) {
         currentWordEl.className = isCorrect ? 'word-correct' : 'word-error';
      }
      
      currentWordIndex.current++;
      setWordsTyped(currentWordIndex.current);
      setCurrentInputValue('');
      
      const nextWordEl = wordRefs.current[currentWordIndex.current];
      if (nextWordEl) nextWordEl.className = 'word-active';
      
      scrollLogic();

      if (mode === 'words' && currentWordIndex.current >= wordsOption) {
        const elapsed = startTime.current ? performance.now() - startTime.current : 0;
        const minutes = elapsed / 60000;
        const { correct, typed } = calculateCurrentCorrectChars();
        const wpm = (correct / 5) / minutes;
        const raw = (typed / 5) / minutes;
        const acc = typed > 0 ? (correct / typed) * 100 : 100;
        finishTest(wpm, raw, acc);
      }
      return;
    }

    if (key === 'Backspace' && currentInputValue === '') {
      e.preventDefault();
      if (currentWordIndex.current > 0) {
         const currentWordEl = wordRefs.current[currentWordIndex.current];
         if (currentWordEl) currentWordEl.className = 'word-default';
         
         currentWordIndex.current--;
         const prevWordObj = typedInput.current[currentWordIndex.current];
         setCurrentInputValue(prevWordObj.typed);
         
         const prevWordEl = wordRefs.current[currentWordIndex.current];
         if (prevWordEl) prevWordEl.className = 'word-active';
         
         // Since we move up, we don't automatically scroll down visually, but if needed,
         // we could implement reverse scrollLogic. For simplicity and typings.gg standard,
         // we just let it be.
      }
    }
  }, [currentInputValue, scrollLogic, mode, wordsOption, finishTest, calculateCurrentCorrectChars, rafLoop, setPhase]);

  const currentExpectedWord = typedInput.current[currentWordIndex.current]?.expected || '';
  const hasInputError = currentInputValue.length > 0 && !currentExpectedWord.startsWith(currentInputValue);

  return {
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
  };
};
