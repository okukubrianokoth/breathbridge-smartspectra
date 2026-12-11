import {
  SmartSpectraSDK,
  breathingMetrics,
  cardioMetrics,
  faceMetrics,
} from '@smartspectra/node-sdk/renderer';
import { decodeMetrics } from '@smartspectra/node-sdk/messages';
import { VitalsSnapshot } from '../types/vitals';

export interface SmartSpectraCallbacks {
  onStream: (stream: MediaStream) => void;
  onSnapshot: (snapshot: VitalsSnapshot) => void;
  onError: (message: string) => void;
  onStopped: () => void;
}

export class SmartSpectraSessionController {
  private sdk: SmartSpectraSDK | null = null;
  private callbacks: SmartSpectraCallbacks | null = null;
  private latestHint = 'Center your face and upper chest in soft front lighting.';
  private isStable = false;
  private isStopping = false;
  private hostStream: MediaStream | null = null;

  public async start(
    apiKey: string,
    enableTelemetry: boolean,
    callbacks: SmartSpectraCallbacks
  ): Promise<void> {
    await this.stop();
    this.callbacks = callbacks;

    const sdk = new SmartSpectraSDK({
      apiKey,
      enableTelemetry,
      requestedMetrics: [...breathingMetrics, ...cardioMetrics, ...faceMetrics],
    });

    this.sdk = sdk;

    sdk.on('validationStatus', (code, _timestampUs, hint) => {
      this.latestHint =
        hint?.trim() || 'Center your face and upper chest in soft front lighting.';
      this.isStable = code === 0;
    });

    sdk.on('metrics', (buffer) => {
      try {
        const decoded = decodeMetrics(buffer);

        const pulseList = decoded.cardio?.pulseRate || [];
        const latestPulse = Array.isArray(pulseList) && pulseList.length > 0
          ? pulseList[pulseList.length - 1]
          : null;

        const breathList = decoded.breathing?.rate || [];
        const latestBreath = Array.isArray(breathList) && breathList.length > 0
          ? breathList[breathList.length - 1]
          : null;

        const chestList = decoded.breathing?.upperTrace || [];
        const latestChest = Array.isArray(chestList) && chestList.length > 0
          ? Number(chestList[chestList.length - 1]?.value ?? 0)
          : 0;

        const blinkList = decoded.face?.blinking || [];
        const latestBlink = Array.isArray(blinkList) && blinkList.length > 0
          ? Boolean(
              blinkList[blinkList.length - 1]?.detected &&
              blinkList[blinkList.length - 1]?.stable
            )
          : false;

        const talkingList = decoded.face?.talking || [];
        const latestTalking = Array.isArray(talkingList) && talkingList.length > 0
          ? Boolean(
              talkingList[talkingList.length - 1]?.detected &&
              talkingList[talkingList.length - 1]?.stable
            )
          : false;

        const exprList = decoded.face?.expression || [];
        let dominantExpression = 'neutral';
        if (Array.isArray(exprList) && exprList.length > 0) {
          const lastExpr = exprList[exprList.length - 1];
          if (lastExpr.stable) {
            const expressionNames: Record<number, string> = {
              1: 'anger',
              2: 'contempt',
              3: 'disgust',
              4: 'fear',
              5: 'happiness',
              6: 'neutral',
              7: 'sadness',
              8: 'surprise',
            };
            const strongestScore = [...(lastExpr.scores || [])].sort(
              (a, b) => Number(b.confidence ?? 0) - Number(a.confidence ?? 0)
            )[0];
            dominantExpression =
              expressionNames[Number(strongestScore?.type)] || 'neutral';
          }
        }

        const pulseVal = typeof latestPulse?.value === 'number' && isFinite(latestPulse.value)
          ? Math.round(latestPulse.value)
          : null;
        const breathVal = typeof latestBreath?.value === 'number' && isFinite(latestBreath.value)
          ? Number(latestBreath.value.toFixed(1))
          : null;

        callbacks.onSnapshot({
          timestamp: Date.now(),
          pulseBpm: pulseVal,
          pulseConfidence: Number(latestPulse?.confidence ?? 0),
          breathingBpm: breathVal,
          breathingConfidence: Number(latestBreath?.confidence ?? 0),
          chestWaveValue: latestChest,
          blinkDetected: latestBlink,
          talkingDetected: latestTalking,
          dominantExpression,
          validationHint: this.latestHint,
          isSignalStable:
            this.isStable &&
            (Boolean(latestPulse?.stable) || Boolean(latestBreath?.stable)),
        });
      } catch (err) {
        console.error('Failed to decode SmartSpectra metrics buffer:', err);
        callbacks.onError('SmartSpectra returned a metrics packet that could not be decoded.');
      }
    });

    sdk.on('error', (_code, message) => {
      callbacks.onError(message || 'SmartSpectra SDK encountered a camera or auth error.');
    });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { exact: 30 },
          facingMode: 'user',
        },
      });

      const frameRate = stream.getVideoTracks()[0]?.getSettings().frameRate;
      if (frameRate !== undefined && frameRate < 29) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error(
          `This camera reports ${frameRate.toFixed(1)} FPS. SmartSpectra requires a stable 30 FPS camera stream. Use a 30 FPS external webcam or another camera.`
        );
      }

      this.hostStream = stream;
      callbacks.onStream(stream);
      sdk.useMediaStream(stream);
      await sdk.start();
    } catch (err) {
      const errorName = err instanceof Error ? err.name : '';
      if (errorName === 'NotFoundError') {
        throw new Error(
          'No camera device was found. Connect or enable a camera and retry, or launch Simulated Demo Mode.'
        );
      }
      if (errorName === 'NotAllowedError') {
        throw new Error(
          'Camera permission was denied. Allow camera access in Electron and retry.'
        );
      }
      if (errorName === 'OverconstrainedError') {
        throw new Error(
          'This camera cannot provide a stable 30 FPS stream. Use a 30 FPS external webcam or another camera.'
        );
      }
      throw err;
    }
  }

  public async stop(): Promise<void> {
    const sdk = this.sdk;
    if (!sdk || this.isStopping) return;
    this.isStopping = true;

    try {
      await sdk.stop();
    } catch (err) {
      console.error('Failed to stop SmartSpectra session:', err);
      this.callbacks?.onError('SmartSpectra could not stop cleanly.');
    } finally {
      try {
        sdk.destroy();
      } catch (err) {
        console.error('Failed to destroy SmartSpectra session:', err);
        this.callbacks?.onError('SmartSpectra resources could not be released cleanly.');
      } finally {
        this.sdk = null;
        this.hostStream?.getTracks().forEach((track) => track.stop());
        this.hostStream = null;
        this.callbacks?.onStopped();
        this.callbacks = null;
        this.isStopping = false;
      }
    }
  }
}