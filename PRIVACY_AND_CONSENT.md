# Camera Consent, Privacy & Data Handling Disclosure

1. **Explicit Consent Gate:** BreathBridge never accesses the webcam on launch. Users must read the in-app camera disclosure and check the explicit consent box before `SmartSpectraSDK.start()` is invoked.
2. **On-Device Processing Only:** Raw video frames remain inside the local Electron process and Presage SmartSpectra native runtime. No video frames are recorded, written to disk, or transmitted to external servers.
3. **Volatile RAM Retention & Instant Deletion:** Decoded physiological signals (pulse rate, breathing rate, and blink cues) live strictly in React component state in memory. Clicking **Clear Session RAM**, **Stop Camera & Reset**, or closing the application wipes all values immediately.
4. **SDK Telemetry Opt-Out:** `enableTelemetry` is disabled (`false`) by default and exposed as an explicit opt-in checkbox on the consent screen.
5. **No External AI Services:** BreathBridge does not send camera frames or vitals to any third-party LLM or cloud API.
6. **Non-Medical Disclaimer:** All metrics are provided solely for general wellness pacing and hands-free accessibility interaction—not for medical diagnosis or treatment.