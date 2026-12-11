# BreathBridge: Turning SmartSpectra Signals into Calm and Communication

## What I built

BreathBridge is a consent-first Electron desktop app that turns real-time camera-derived human signals into two useful experiences:

1. **Adaptive biofeedback pacing:** SmartSpectra breathing and cardio metrics guide an inhale/hold/exhale pacer toward a calmer cadence.
2. **Hands-free communication:** SmartSpectra blink detection activates a row-scanned communication board, allowing users to speak phrases without hand input.

The app is designed around a practical accessibility and wellness use case rather than a generic dashboard.

## Why it matters

Breathing tools often use fixed timers, while assistive switches often require a physical button or a specialized device. BreathBridge connects the camera-derived signals already available through Presage SmartSpectra to meaningful interactions:

- A person can receive pacing that adapts to their current breathing rate.
- A person with limited hand mobility can select and speak a communication phrase with an intentional blink.
- The app explains camera use and requires explicit consent before live sensing starts.

## SmartSpectra integration

The live session requests breathing, cardio, and face metrics from `@smartspectra/node-sdk`. The renderer decodes the metrics packet and produces a compact `VitalsSnapshot` containing:

- Pulse rate and confidence
- Breathing rate and confidence
- Chest respiratory waveform value
- Stable blink detection
- Stable talking detection
- Dominant expression
- Signal validation hints and stability

The adaptive pacer reads the detected breathing rate and changes the target cadence. The accessibility board uses stable blink events as a single-switch trigger and debounces repeated detections.

## Privacy and consent

BreathBridge does not activate the camera at launch. Live sensing starts only after the user checks the consent box. The app:

- Keeps raw camera frames inside the local SmartSpectra runtime
- Does not record or save camera frames
- Keeps decoded values in volatile React state
- Disables SDK telemetry by default
- Provides a clear non-medical disclaimer

The complete disclosure is available in [PRIVACY_AND_CONSENT.md](./PRIVACY_AND_CONSENT.md).

## Simulated demo mode

The app includes a clearly labeled simulated demo so judges and reviewers can exercise the pacer and switch communicator without a camera or API key. It produces realistic changing pulse, breathing, and blink signals while keeping the UI behavior identical.

## Screenshots

### Consent and privacy gate

![BreathBridge consent and privacy gate](./submission-assets/screenshots/01-consent.png)

### Adaptive pacing and hands-free communication

![BreathBridge simulated demo session](./submission-assets/screenshots/02-demo-session.png)

## Demo video

[Watch the 12-second demo walkthrough](./submission-assets/demo.mp4)

![Demo preview](./submission-assets/demo-frame.png)

## Built with

- Presage SmartSpectra Node.js SDK
- Electron
- React + TypeScript
- Vite
- Tailwind CSS
- Web Speech API

## Run it

```bash
npm install
cp .env.example .env
# Add your Presage API key to .env for live camera mode
npm run build
npm run start:nosandbox
```

The simulated demo mode can be launched without a camera or API key.

## Challenge fit

BreathBridge uses real-time camera-derived signals in a way that responds meaningfully to the person using the app. It combines wellness pacing and accessibility control, demonstrates consent-first camera handling, and includes a no-key demo path for easy evaluation.