'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, Square, Volume2, Globe } from 'lucide-react';

interface ReadingAudioBarProps {
  paragraphs: string[];
  language: 'vi' | 'en';
  onActiveParagraphChange?: (index: number | null) => void;
}

export function ReadingAudioBar({
  paragraphs,
  language,
  onActiveParagraphChange,
}: ReadingAudioBarProps) {
  const [isSupported, setIsSupported] = useState(true);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [accent, setAccent] = useState<'en-US' | 'en-GB'>('en-US');
  const [rate, setRate] = useState<number>(1);
  const [currentPara, setCurrentPara] = useState<number>(0);

  const cancelledRef = useRef(false);
  const statusRef = useRef(status);
  statusRef.current = status;

  const stopSpeech = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setCurrentPara(0);
    onActiveParagraphChange?.(null);
  }, [onActiveParagraphChange]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
    }
    return () => {
      cancelledRef.current = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Reset if paragraphs change (e.g. navigated to next reading)
  useEffect(() => {
    stopSpeech();
  }, [paragraphs, stopSpeech]);

  const speakFrom = useCallback(
    (startIndex: number, chosenAccent: 'en-US' | 'en-GB', chosenRate: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === chosenAccent.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(chosenAccent.slice(0, 2).toLowerCase()));

      const speakParagraph = (idx: number) => {
        if (cancelledRef.current) return;
        if (idx >= paragraphs.length) {
          setStatus('idle');
          setCurrentPara(0);
          onActiveParagraphChange?.(null);
          return;
        }

        setCurrentPara(idx);
        onActiveParagraphChange?.(idx);

        const utterance = new SpeechSynthesisUtterance(paragraphs[idx]);
        utterance.lang = chosenAccent;
        utterance.rate = chosenRate;
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onend = () => {
          if (!cancelledRef.current) {
            speakParagraph(idx + 1);
          }
        };

        utterance.onerror = () => {
          if (!cancelledRef.current) {
            setStatus('idle');
            onActiveParagraphChange?.(null);
          }
        };

        window.speechSynthesis.speak(utterance);
      };

      setStatus('playing');
      speakParagraph(startIndex);
    },
    [paragraphs, onActiveParagraphChange]
  );

  const handlePlayPause = () => {
    if (!isSupported) return;
    if (status === 'playing') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
    } else {
      speakFrom(0, accent, rate);
    }
  };

  const handleAccentChange = (nextAccent: 'en-US' | 'en-GB') => {
    setAccent(nextAccent);
    if (status === 'playing' || status === 'paused') {
      speakFrom(currentPara, nextAccent, rate);
    }
  };

  const handleRateChange = (nextRate: number) => {
    setRate(nextRate);
    if (status === 'playing' || status === 'paused') {
      speakFrom(currentPara, accent, nextRate);
    }
  };

  if (!isSupported) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePlayPause}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          {status === 'playing' ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>{language === 'vi' ? 'Tạm dừng' : 'Pause'}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>
                {status === 'paused'
                  ? language === 'vi'
                    ? 'Tiếp tục'
                    : 'Resume'
                  : language === 'vi'
                    ? 'Nghe bài đọc'
                    : 'Listen'}
              </span>
            </>
          )}
        </button>

        {status !== 'idle' && (
          <button
            type="button"
            onClick={stopSpeech}
            className="p-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors cursor-pointer"
            title={language === 'vi' ? 'Dừng phát' : 'Stop'}
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        )}

        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
          <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
          <span>
            {status !== 'idle'
              ? language === 'vi'
                ? `Đang đọc đoạn ${currentPara + 1}/${paragraphs.length}`
                : `Reading paragraph ${currentPara + 1}/${paragraphs.length}`
              : language === 'vi'
                ? 'Audio đọc bài (US/UK)'
                : 'Audio Narration (US/UK)'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Accent Toggle */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-[11px] font-bold">
          <Globe className="w-3 h-3 text-slate-400 ml-1.5 mr-1" />
          {(['en-US', 'en-GB'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => handleAccentChange(code)}
              className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                accent === code
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {code === 'en-US' ? 'US' : 'UK'}
            </button>
          ))}
        </div>

        {/* Speed Selector */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-[11px] font-bold">
          {[0.75, 1, 1.25].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => handleRateChange(spd)}
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                rate === spd
                  ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
