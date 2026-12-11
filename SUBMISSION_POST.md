---
title: BreathBridge - Turning SmartSpectra Signals into Calm and Communication
published: true
tags: devchallenge, presagechallenge
---

*This is a submission for the [Presage SmartSpectra SDK Challenge: Round Two](https://dev.to/challenges/presage-2026-12-09).*

## What I Built

BreathBridge is a consent-first desktop application that turns real-time,
camera-derived human signals into two useful experiences:

1. **Adaptive biofeedback pacing:** SmartSpectra breathing and cardio metrics
   guide an inhale/hold/exhale pacer toward a calmer cadence.
2. **Hands-free communication:** Stable SmartSpectra blink detection activates
   a row-scanned communication board, allowing a person to speak a phrase
   without hand input.

The project is designed around practical accessibility and everyday wellness
use cases rather than a generic metrics dashboard.

## Demo

The repository includes a deliberately labeled simulated demo that lets judges
exercise the full interaction flow without a webcam or API key. It also includes
real Windows camera recordings from the live SmartSpectra path.

- [Watch the 12-second demo video](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/demo.mp4)
- [Demo preview image](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/demo-frame.png)
- [Consent and privacy screenshot](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/screenshots/01-consent.png)
- [Adaptive pacing and accessibility screenshot](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/screenshots/02-demo-session.png)

### Real live camera recordings

- [23-second live camera recording](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/recordings/2026-12-11-234307.mp4)
- [30-second live camera recording](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/recordings/2026-12-11-235913.mp4)
- [45-second live camera recording](https://github.com/okukubrianokoth/breathbridge-smartspectra/raw/master/submission-assets/recordings/2026-12-12-001244.mp4)

The 30-second and 45-second recordings show live breathing-rate values from
SmartSpectra. The 23-second recording shows the live session startup and
validation state.

**Recording clarity:** My laptop has a very low-quality built-in camera. Its
image is heavily blurred and cannot capture a clearer view, and it also cannot
reliably deliver the stable 30 FPS stream SmartSpectra needs. The recordings
therefore reflect my camera's hardware limitation, not the app's intended
live-sensing quality.

The [demo walkthrough](https://github.com/okukubrianokoth/breathbridge-smartspectra/blob/master/DEMO_WALKTHROUGH.md)
explains every step.

## Code

[Public GitHub repository](https://github.com/okukubrianokoth/breathbridge-smartspectra)

The repository includes the complete Electron, React, TypeScript, and
SmartSpectra SDK implementation plus setup instructions in the
[README](https://github.com/okukubrianokoth/breathbridge-smartspectra/blob/master/README.md).

## How It Responds to Human Signals

The live session creates a `SmartSpectraSDK` and requests breathing, cardio,
and face metrics:

- `breathingMetrics`
- `cardioMetrics`
- `faceMetrics`

The renderer receives SmartSpectra metric buffers, decodes them with
`decodeMetrics`, and creates a compact `VitalsSnapshot`.

The app responds to those live signals in two ways:

- **Breathing rate controls pacing:** A detected breathing rate selects a
  gentler target cadence. The pacer then guides inhale, hold, and exhale
  phases toward that target.
- **Stable blink detection controls the switch:** A stable, intentional blink
  activates the currently highlighted communication card. The switch is
  debounced to prevent rapid repeated triggers.

The live path uses `navigator.mediaDevices.getUserMedia` only after the user
has accepted the consent disclosure. The stream is passed to the SDK with
`sdk.useMediaStream(stream)`, then the SDK session starts.

The repository's
[SmartSpectra client](https://github.com/okukubrianokoth/breathbridge-smartspectra/blob/master/src/services/smartspectraClient.ts)
shows the complete integration, metric decoding, validation handling, and
session cleanup.

## Prize Categories

I am entering both categories:

- **Best Game or Interactive Experience:** Live breathing signals shape the
  pacing experience, while stable blink signals shape the row-scanned
  communication interaction. The experience is immediately usable and gives
  the user direct feedback.
- **Best Accessibility or Wellbeing Use:** BreathBridge is designed for people
  with limited hand mobility and for people who want a simple, consent-first
  breathing guide. It uses an accessible single-switch interaction, clear
  consent language, a non-medical disclaimer, and an explicit no-camera demo
  path.

## Consent and Data Handling

BreathBridge uses an explicit consent gate. The camera never activates at
launch, and live sensing begins only after the user reads the disclosure and
checks the consent box.

- **Camera access:** The app requests camera access only for the live session.
  Raw frames remain inside the local Electron process and the Presage
  SmartSpectra native runtime.
- **Recording and storage:** The app does not record or save camera frames.
  Decoded values remain in volatile React state and are cleared when the user
  stops/reset the session or closes the app.
- **SDK telemetry:** SmartSpectra diagnostic telemetry is disabled by default.
  The consent screen exposes it as an explicit opt-in checkbox.
- **Sharing:** No camera frames or vitals are sent to a third-party LLM,
  analytics service, or external AI service.
- **Retention and deletion:** Session values are kept only in memory.
  **Clear Session RAM** clears the current values, and **Stop Camera & Reset**
  stops the SDK, stops media tracks, and clears the session.
- **API key handling:** A key from `.env` is exposed to the renderer only as
  runtime configuration. A session-only key can also be entered in the
  consent screen. Keys are not written by the app to persistent storage.
- **SDK telemetry disclosure:** When telemetry is enabled by the user,
  SmartSpectra may send the diagnostic data described by Presage. The app
  does not send video or decoded vitals to an external AI service.

The complete disclosure is in
[PRIVACY_AND_CONSENT.md](https://github.com/okukubrianokoth/breathbridge-smartspectra/blob/master/PRIVACY_AND_CONSENT.md).

BreathBridge is not a medical device. It does not diagnose, treat, screen for,
or make medical decisions about health conditions. It supports general
wellbeing pacing and hands-free interface control only.

## Run It

```bash
npm install
cp .env.example .env
# Add your Presage API key to .env for live camera mode
npm run build
npm run start:nosandbox
```

The simulated demo mode does not require a camera or API key.

### Windows camera requirement

Windows users should run the project from Windows PowerShell, not WSL:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run start:nosandbox
```

The live SmartSpectra path requires a stable 30 FPS camera stream. The app
requests exactly 30 FPS and reports a clear error when the camera cannot
provide it. A blurry or low-frame-rate built-in camera may still be accepted
by Windows, but it cannot produce reliable physiological measurements.
Use a physical 30 FPS USB webcam when the built-in camera cannot meet the
requirement.
