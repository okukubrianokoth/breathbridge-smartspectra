# BreathBridge (`breathbridge-smartspectra`)

A consent-first desktop wellness & accessibility application built with **Electron**, **React**, **TypeScript**, and the **Presage SmartSpectra Node.js SDK (`@smartspectra/node-sdk`)**.

## Features
- **Explicit Consent & Privacy Gate:** Camera stays off until explicit user consent is granted; SDK telemetry is disabled by default.
- **Adaptive Biofeedback Breathing Pacer:** Reads real-time `breathingMetrics` and `cardioMetrics` from SmartSpectra to adjust guided inhale/hold/exhale pacing to the user's current breathing rate.
- **Hands-Free Blink Switch Communicator:** Uses SmartSpectra `faceMetrics` blink detection to trigger spoken Web Speech API phrases during row scanning for users with limited hand mobility.
- **Simulated Demo Mode:** Allows full UI and interaction testing without burning API credits or requiring a live camera.

## Prerequisites
- Node.js 20+ (Node.js 22 LTS recommended)
- Webcam
- Presage SmartSpectra API key from [smartspectra.presagetech.com](https://smartspectra.presagetech.com/)

## Setup & Run

### Windows PowerShell

Run these commands from Windows PowerShell, not from WSL:

```powershell
cd C:\Users\admin\Documents\breathbridge-smartspectra
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
npm.cmd ci
npm.cmd run build
npm.cmd run start:nosandbox
```

The `postinstall` script downloads the Windows Electron binary. Use `npm.cmd`
because PowerShell 5.1 may block `npm.ps1` under its default script policy.

If you are currently inside WSL, type `exit` first, then run the commands above
from Windows PowerShell. Do not run Windows `Remove-Item` commands inside WSL.

### macOS or Linux

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Presage API key:
   ```bash
   cp .env.example .env
   ```
3. Build the renderer and Electron process:
   ```bash
   npm run build
   ```
4. Launch the desktop app:
   ```bash
   npm run start:nosandbox
   ```

The app also includes a simulated demo mode that exercises the pacer and
hands-free communicator without a camera or API key.

Live SmartSpectra measurement requires a camera that can provide a stable
30 FPS stream. A blurry or low-frame-rate built-in camera can still be
accepted by Windows, but it will not produce reliable physiological
measurements. Use a physical 30 FPS USB webcam when the built-in camera cannot
meet this requirement.

## Submission Assets
- [Challenge submission article](./SUBMISSION_POST.md)
- [Demo walkthrough](./DEMO_WALKTHROUGH.md)
- [Consent and privacy screenshot](./submission-assets/screenshots/01-consent.png)
- [Adaptive pacing and accessibility screenshot](./submission-assets/screenshots/02-demo-session.png)
- [12-second demo video](./submission-assets/demo.mp4)
- [Demo video preview](./submission-assets/demo-frame.png)
- [Live camera recording — 23 seconds](./submission-assets/recordings/2026-12-11-234307.mp4)
- [Live camera recording — 30 seconds](./submission-assets/recordings/2026-12-11-235913.mp4)
- [Live camera recording — 45 seconds](./submission-assets/recordings/2026-12-12-001244.mp4)