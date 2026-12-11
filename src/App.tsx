import React, { useEffect, useRef, useState } from 'react';
import { Square, Trash2, HeartPulse } from 'lucide-react';
import { ConsentModal } from './components/ConsentModal';
import { CameraStage } from './components/CameraStage';
import { BiofeedbackPacer } from './components/BiofeedbackPacer';
import { AccessibilitySwitchBoard } from './components/AccessibilitySwitchBoard';
import { SmartSpectraSessionController } from './services/smartspectraClient';
import { DemoVitalsSimulator } from './services/simulator';
import { ConsentState, SessionMode, VitalsSnapshot } from './types/vitals';

export const App: React.FC = () => {
  const [mode, setMode] = useState<SessionMode>('idle');
  const [hasEnvKey, setHasEnvKey] = useState(false);
  const [envApiKey, setEnvApiKey] = useState('');
  const [defaultTelemetry, setDefaultTelemetry] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [vitals, setVitals] = useState<VitalsSnapshot | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sdkControllerRef = useRef<SmartSpectraSessionController | null>(null);
  const simulatorRef = useRef<DemoVitalsSimulator | null>(null);

  useEffect(() => {
    const applyRuntimeConfig = () => {
      void window.breathBridgeEnv?.getRuntimeConfig()
        .then((cfg) => {
          setHasEnvKey(cfg.hasApiKey);
          setEnvApiKey(cfg.apiKey);
          setDefaultTelemetry(cfg.telemetryEnabled);
        })
        .catch((error: unknown) => {
          console.error('Unable to load runtime configuration.', error);
        });
    };

    if (window.breathBridgeEnv) {
      applyRuntimeConfig();
    } else {
      window.addEventListener('breathbridge-env-ready', applyRuntimeConfig, {
        once: true,
      });
    }

    return () => {
      window.removeEventListener('breathbridge-env-ready', applyRuntimeConfig);
      sdkControllerRef.current?.stop();
      simulatorRef.current?.stop();
    };
  }, []);

  const handleStopAndClear = async () => {
    await sdkControllerRef.current?.stop();
    simulatorRef.current?.stop();
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    setStream(null);
    setVitals(null);
    setErrorMsg(null);
    setMode('idle');
  };

  const handleStartLive = async (consent: ConsentState) => {
    setErrorMsg(null);
    const activeKey = consent.customApiKey || envApiKey;
    if (!activeKey) {
      setErrorMsg('Missing Presage SmartSpectra API key.');
      return;
    }

    const controller = new SmartSpectraSessionController();
    sdkControllerRef.current = controller;
    setMode('live');

    try {
      await controller.start(activeKey, consent.allowTelemetry, {
        onStream: (mediaStream) => setStream(mediaStream),
        onSnapshot: (snap) => setVitals(snap),
        onError: (msg) => {
          setErrorMsg(msg);
          void sdkControllerRef.current?.stop();
          setStream(null);
          setVitals(null);
          setMode('idle');
        },
        onStopped: () => {
          setStream(null);
          setVitals(null);
          setMode('idle');
        },
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to start SmartSpectra session.'
      );
      await controller.stop();
      setMode('idle');
    }
  };

  const handleStartDemo = () => {
    setErrorMsg(null);
    const sim = new DemoVitalsSimulator();
    simulatorRef.current = sim;
    setMode('demo');
    sim.start((snap) => setVitals(snap));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">BreathBridge</h1>
              <p className="text-xs text-slate-400">
                Contactless Biofeedback & Hands-Free Switch · Powered by Presage SmartSpectra SDK
              </p>
            </div>
          </div>

          {mode !== 'idle' && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setVitals(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Session RAM
              </button>
              <button
                type="button"
                onClick={handleStopAndClear}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                <Square className="h-3.5 w-3.5" />
                Stop Camera & Reset
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {errorMsg && (
          <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <strong>Session Notice:</strong> {errorMsg}
          </div>
        )}

        {mode === 'idle' ? (
          <ConsentModal
            hasEnvKey={hasEnvKey}
            defaultTelemetry={defaultTelemetry}
            onStartLive={handleStartLive}
            onStartDemo={handleStartDemo}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <CameraStage mode={mode} stream={stream} vitals={vitals} />
              <BiofeedbackPacer vitals={vitals} />
            </div>

            <AccessibilitySwitchBoard vitals={vitals} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;