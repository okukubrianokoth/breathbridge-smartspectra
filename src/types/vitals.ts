export type SessionMode = 'idle' | 'live' | 'demo';

export interface VitalsSnapshot {
  timestamp: number;
  pulseBpm: number | null;
  pulseConfidence: number;
  breathingBpm: number | null;
  breathingConfidence: number;
  chestWaveValue: number;
  blinkDetected: boolean;
  talkingDetected: boolean;
  dominantExpression: string;
  validationHint: string;
  isSignalStable: boolean;
}

export interface ConsentState {
  accepted: boolean;
  allowTelemetry: boolean;
  customApiKey: string;
}

export interface PhraseCard {
  id: string;
  label: string;
  spokenText: string;
  category: 'Need' | 'Comfort' | 'Response' | 'Action';
}

declare global {
  interface Window {
    breathBridgeEnv?: {
      getRuntimeConfig: () => Promise<{
        hasApiKey: boolean;
        apiKey: string;
        telemetryEnabled: boolean;
        platform: string;
      }>;
    };
  }
}