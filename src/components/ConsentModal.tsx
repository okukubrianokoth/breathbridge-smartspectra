import React, { useEffect, useState } from 'react';
import { ShieldCheck, Camera, Lock, Play, Sparkles } from 'lucide-react';
import { ConsentState } from '../types/vitals';

interface ConsentModalProps {
  hasEnvKey: boolean;
  defaultTelemetry: boolean;
  onStartLive: (consent: ConsentState) => void;
  onStartDemo: () => void;
}

export const ConsentModal: React.FC<ConsentModalProps> = ({
  hasEnvKey,
  defaultTelemetry,
  onStartLive,
  onStartDemo,
}) => {
  const [accepted, setAccepted] = useState(false);
  const [allowTelemetry, setAllowTelemetry] = useState(defaultTelemetry);
  const [customApiKey, setCustomApiKey] = useState('');

  useEffect(() => {
    setAllowTelemetry(defaultTelemetry);
  }, [defaultTelemetry]);

  const canLaunchLive = accepted && (hasEnvKey || customApiKey.trim().length > 10);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Camera Consent & Privacy Disclosure</h2>
          <p className="text-xs text-slate-400">
            Required before activating your webcam or Presage SmartSpectra SDK
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
        <div className="flex items-start gap-2.5">
          <Camera className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
          <p>
            <strong>On-Device Optical Sensing:</strong> Your webcam activates only after you check
            the box below. Raw camera frames are processed locally by the SmartSpectra SDK and are{' '}
            <strong>never recorded, saved to disk, or uploaded</strong>.
          </p>
        </div>

        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
          <p>
            <strong>Zero Persistent Storage:</strong> Pulse, breathing rate, and facial cues stay
            strictly in volatile RAM during your session and are erased immediately when you stop or
            close the app. No external AI services receive your video or vitals.
          </p>
        </div>

        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <strong>Wellness & Accessibility Notice:</strong> BreathBridge is built for general
          wellbeing, relaxation pacing, and hands-free interface control. It is{' '}
          <strong>not a medical device</strong> and does not diagnose, treat, or screen for any
          health condition.
        </div>
      </div>

      {!hasEnvKey && (
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Presage SmartSpectra API Key (Session-only in RAM; or set <code>PRESAGE_API_KEY</code> in{' '}
            <code>.env</code>)
          </label>
          <input
            type="password"
            value={customApiKey}
            onChange={(e) => setCustomApiKey(e.target.value)}
            placeholder="Paste your Presage API key..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
          />
        </div>
      )}

      <div className="mt-4 space-y-2.5">
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-800 text-teal-500 focus:ring-teal-500"
          />
          <span>
            I understand how camera sensing works and consent to activating my webcam for live
            SmartSpectra signal processing.
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={allowTelemetry}
            onChange={(e) => setAllowTelemetry(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-600 bg-slate-800 text-teal-500"
          />
          <span>
            Allow optional SmartSpectra SDK diagnostic telemetry (off by default; sends only
            readiness diagnostics, never video or vitals).
          </span>
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onStartDemo}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          Launch Simulated Demo Mode
        </button>

        <button
          type="button"
          disabled={!canLaunchLive}
          onClick={() =>
            onStartLive({
              accepted,
              allowTelemetry,
              customApiKey: customApiKey.trim(),
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play className="h-4 w-4" />
          Start Live Camera Session
        </button>
      </div>
    </div>
  );
};