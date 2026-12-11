import { VitalsSnapshot } from '../types/vitals';

/**
 * Explicitly labeled DEMO simulator so judges and developers can test
 * the biofeedback pacer and accessibility blink switch without a webcam or API credits.
 */
export class DemoVitalsSimulator {
  private timer: number | null = null;
  private tickCount = 0;

  public start(onSnapshot: (snapshot: VitalsSnapshot) => void): void {
    this.stop();
    this.tickCount = 0;

    this.timer = window.setInterval(() => {
      this.tickCount += 1;
      const t = this.tickCount * 0.25;

      // Simulate gradual calming effect over time
      const calmFactor = Math.min(1, this.tickCount / 120);
      const pulseBpm = Math.round(84 - calmFactor * 14 + Math.sin(t * 0.7) * 2);
      const breathingBpm = Number((17.5 - calmFactor * 5.5 + Math.cos(t * 0.4) * 0.6).toFixed(1));
      const chestWaveValue = Number((Math.sin(t * 1.3) * 12).toFixed(2));

      // Trigger a simulated intentional blink every ~7 seconds
      const blinkDetected = this.tickCount % 28 === 0;

      onSnapshot({
        timestamp: Date.now(),
        pulseBpm,
        pulseConfidence: 0.94,
        breathingBpm,
        breathingConfidence: 0.91,
        chestWaveValue,
        blinkDetected,
        talkingDetected: false,
        dominantExpression: calmFactor > 0.5 ? 'happiness' : 'neutral',
        validationHint: 'DEMO MODE: Simulated physiological stream active',
        isSignalStable: true,
      });
    }, 250);
  }

  public stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}