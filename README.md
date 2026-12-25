# Trust-Aware-Wearable-IoT-for-Intelligent-Fall-Detection-and-Secure-Emergency-Monitoring-System

# AuraSafe — Secure Smart Safety Bracelet & Caregiver App

> Care Today, Safety Always

AuraSafe is an affordable, secure smart safety bracelet built around an **ESP32-C3 SuperMini** that protects people who live alone, especially the elderly. It combines:
- **Module 1 — Intelligent Safety & Health Monitoring**: IMU-based fall detection (MPU6050), manual SOS with cancel window, heart rate & SpO₂ (MAX30102), skin temperature (NTC), wear detection, and phone GPS.
- **Module 2 — Environment & Emergency Management**: VOC, temperature & humidity sensing (BME680), fire/gas hazard alerts, prioritized caregiver notifications, acknowledgement, and escalation.
- **Module 3 — Cybersecurity & Data Integrity**: AES encryption, HMAC-SHA-256 packet signing, replay/unknown-device detection, and hash-chained tamper-evident logs.

## Quick Start (Frontend with Dummy Backend Endpoints)

```bash
cd mobile-app
npm install
npm run dev
```

Open the local URL shown by Vite (default: `http://localhost:5173`).

## Project Structure

- `mobile-app/` — React + Vite mobile-first PWA frontend with dummy backend endpoints (`src/services/api.js`)
- `watch-display/` — ESP32-C3 firmware structure (scaffold)
- `backend/` — Cloud backend REST API structure (scaffold)
- `shared/` — Shared constants, data models, and protocols
- `hardware/` — Circuit diagrams, sensor details, and component list
- `docs/` — Architecture, requirements, API docs, and user manual
- `tests/` — Test directories
