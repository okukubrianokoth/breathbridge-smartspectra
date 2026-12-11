import React, { useEffect, useState } from 'react';
import { Wind } from 'lucide-react';
import { VitalsSnapshot } from '../types/vitals';

interface BiofeedbackPacerProps {
  vitals: VitalsSnapshot | null;
}

export const BiofeedbackPacer: React.FC<BiofeedbackPacerProps> = ({ vitals }) => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [scale, setScale] = useState(1);

  // Adapt target breathing cadence smoothly based on live breathing rate
  const liveRpm = vitals?.breathingBpm ?? 14;
  const targetRpm = liveRpm > 16 ? 10 : liveRpm > 12 ? 8 : 6;
  const cycleSeconds = Math.round(60 / targetRpm);

  useEffect(() => {
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsedSec = ((now - start) / 1000) % cycleSeconds;
      const ratio = elapsedSec / cycleSeconds;

      if (ratio < 0.4) {
        setPhase('Inhale');
        setScale(0.75 + (ratio / 0.4) * 0.45);
      } else if (ratio < 0.55) {
        setPhase('Hold');
        setScale(1.2);
      } else {
        setPhase('Exhale');
        const exhaleRatio = (ratio - 0.55) / 0.45;
        setScale(1.2 - exhaleRatio * 0.45);
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [cycleSeconds]);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Wind className="h-4 w-4 text-teal-400" />
            Adaptive Biofeedback Pacer
          </h3>
          <p className="text-xs text-slate-400">
            Cadence automatically adjusts to your live SmartSpectra breathing rate
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-right">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Target Pace</div>
          <div className="text-sm font-bold text-teal-400">{targetRpm} breaths/min</div>
        </div>
      </div>

      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <div
            style={{ transform: `scale(${scale})` }}
            className="absolute h-32 w-32 rounded-full bg-gradient-to-tr from-teal-500/30 to-sky-400/30 blur-md transition-transform duration-150"
          />
          <div
            style={{ transform: `scale(${scale})` }}
            className="flex h-28 w-28 items-center justify-center rounded-full border border-teal-400/60 bg-slate-950/90 shadow-inner transition-transform duration-150"
          >
            <span className="text-sm font-semibold tracking-wide text-teal-300">{phase}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300">
        {vitals?.breathingBpm ? (
          <span>
            Detected breathing at <strong>{vitals.breathingBpm} RPM</strong> — guiding you gently
            toward <strong>{targetRpm} RPM</strong> ({cycleSeconds}s cycle).
          </span>
        ) : (
          <span>
            Hold steady for ~15–30 seconds while SmartSpectra locks onto your chest respiratory
            waveform.
          </span>
        )}
      </div>
    </div>
  );
};