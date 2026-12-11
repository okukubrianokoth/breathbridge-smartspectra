import React, { useEffect, useRef } from 'react';
import { Activity, Wind, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { SessionMode, VitalsSnapshot } from '../types/vitals';

interface CameraStageProps {
  mode: SessionMode;
  stream: MediaStream | null;
  vitals: VitalsSnapshot | null;
}

export const CameraStage: React.FC<CameraStageProps> = ({ mode, stream, vitals }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Optical Sensing Feed
        </span>
        {mode === 'demo' ? (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
            SIMULATED DEMO DATA
          </span>
        ) : (
          <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 text-xs font-medium text-teal-300">
            LIVE SMARTSPECTRA SDK
          </span>
        )}
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        {mode === 'live' && stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full -scale-x-100 object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="h-24 w-24 animate-pulse rounded-full border-2 border-dashed border-teal-400/50 bg-teal-500/10" />
            <p className="mt-3 text-xs text-slate-400">
              {mode === 'demo'
                ? 'Running simulated physiological & blink signals (no webcam active).'
                : 'Waiting for webcam stream...'}
            </p>
          </div>
        )}

        {/* Framing guide overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-44 w-36 rounded-full border border-dashed border-white/25" />
        </div>
      </div>

      {/* Validation Status Bar */}
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs">
        {vitals?.isSignalStable ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
        )}
        <span className="text-slate-300">
          {vitals?.validationHint || 'Initializing SmartSpectra quality validator...'}
        </span>
      </div>

      {/* Live Metrics Strip */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Activity className="h-3.5 w-3.5 text-rose-400" />
            Pulse
          </div>
          <div className="mt-1 text-xl font-bold text-white">
            {vitals?.pulseBpm !== null && vitals?.pulseBpm !== undefined
              ? `${vitals.pulseBpm}`
              : '--'}
            <span className="ml-1 text-xs font-normal text-slate-400">BPM</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Wind className="h-3.5 w-3.5 text-sky-400" />
            Breathing
          </div>
          <div className="mt-1 text-xl font-bold text-white">
            {vitals?.breathingBpm !== null && vitals?.breathingBpm !== undefined
              ? `${vitals.breathingBpm}`
              : '--'}
            <span className="ml-1 text-xs font-normal text-slate-400">RPM</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Eye className="h-3.5 w-3.5 text-violet-400" />
            Switch Cue
          </div>
          <div className="mt-1 text-sm font-semibold text-white">
            {vitals?.blinkDetected ? (
              <span className="text-teal-400">BLINK TRIGGER!</span>
            ) : (
              <span className="capitalize text-slate-300">
                {vitals?.dominantExpression || 'Ready'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};