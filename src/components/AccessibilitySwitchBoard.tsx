import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Eye, Check } from 'lucide-react';
import { PhraseCard, VitalsSnapshot } from '../types/vitals';

interface AccessibilitySwitchBoardProps {
  vitals: VitalsSnapshot | null;
}

const DEFAULT_PHRASES: PhraseCard[] = [
  { id: '1', label: 'Yes / Confirm', spokenText: 'Yes, I agree.', category: 'Response' },
  { id: '2', label: 'No / Pause', spokenText: 'No, please pause for a moment.', category: 'Response' },
  { id: '3', label: 'Need Water', spokenText: 'Could you please bring me some water?', category: 'Need' },
  { id: '4', label: 'Adjust Position', spokenText: 'Please help me adjust my seating position.', category: 'Comfort' },
  { id: '5', label: 'Start Calm Guide', spokenText: 'Starting a guided breathing break.', category: 'Action' },
  { id: '6', label: 'Call Caregiver', spokenText: 'Please notify my caregiver or assistant.', category: 'Need' },
];

export const AccessibilitySwitchBoard: React.FC<AccessibilitySwitchBoardProps> = ({ vitals }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastTriggered, setLastTriggered] = useState<PhraseCard | null>(null);
  const [autoScan, setAutoScan] = useState(true);
  const cooldownRef = useRef<number>(0);

  // Auto-scan through communication cards every 2.2 seconds for single-switch accessibility
  useEffect(() => {
    if (!autoScan) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DEFAULT_PHRASES.length);
    }, 2200);
    return () => window.clearInterval(interval);
  }, [autoScan]);

  const speakPhrase = (phrase: PhraseCard) => {
    setLastTriggered(phrase);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase.spokenText);
      utterance.rate = 0.96;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Trigger currently highlighted phrase when SmartSpectra detects an intentional blink
  useEffect(() => {
    if (!vitals?.blinkDetected) return;
    const now = Date.now();
    if (now - cooldownRef.current < 1600) return; // debounce rapid double-triggers
    cooldownRef.current = now;

    const chosen = DEFAULT_PHRASES[activeIndex];
    if (chosen) {
      speakPhrase(chosen);
    }
  }, [vitals?.blinkDetected, activeIndex]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Eye className="h-4 w-4 text-violet-400" />
            Hands-Free Blink Switch Communicator
          </h3>
          <p className="text-xs text-slate-400">
            Row-scanner highlights options automatically; blink intentionally (or click) to speak
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoScan((s) => !s)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          Auto-Scan: {autoScan ? 'ON' : 'PAUSED'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {DEFAULT_PHRASES.map((phrase, idx) => {
          const isHighlighted = idx === activeIndex;
          const isSelected = lastTriggered?.id === phrase.id;

          return (
            <button
              key={phrase.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                speakPhrase(phrase);
              }}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                isHighlighted
                  ? 'border-teal-400 bg-teal-500/15 shadow-lg shadow-teal-500/10'
                  : 'border-slate-800 bg-slate-950/90 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {phrase.category}
                </span>
                {isSelected && <Check className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="mt-2 text-sm font-semibold text-white">{phrase.label}</div>
              <div className="mt-1 line-clamp-2 text-xs text-slate-400">“{phrase.spokenText}”</div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <Volume2 className="h-4 w-4 text-teal-400" />
          <span>
            Last Spoken:{' '}
            <strong className="text-white">
              {lastTriggered ? lastTriggered.spokenText : 'None yet — blink when highlighted'}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};   