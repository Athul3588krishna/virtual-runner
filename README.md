# VisionRunner 3D

A 3D endless railway runner game controlled **entirely through webcam hand signals** using real-time computer vision — no keyboard or mouse gameplay controls.

## Screenshots

### Main Menu / Landing Page
![VisionRunner 3D Landing Page](screenshots/landing-page.png)

### Active Gameplay
![VisionRunner 3D Gameplay](screenshots/gameplay.png)

### Settings & Calibration
![VisionRunner 3D Settings](screenshots/settings.png)

## Features

- **Hand-Signal Controls (MediaPipe HandLandmarker)**
  - 21-point real-time hand tracking with neon skeleton overlay
  - Direct 3-lane horizontal hand zone mapping (`L | C | R`)
  - Rotation-invariant finger counting for jump and slide gestures
  - Runs comfortably from a laptop webcam without stepping back
- **3D Endless Railway World (Three.js + React Three Fiber)**
  - Infinite seamless 3-track railway with continuous steel rails, platforms, tunnels, stations, buildings, trees, street lights, and railway signals
  - Moving and stationary trains in multiple themes
  - Low hazard barriers (jump over) and high overhead barriers (slide under)
  - Stylized articulated runner character with running, jumping, sliding, lane-switch banking, and game-over animations
- **Power-Ups**
  - **Magnet** — attracts nearby coins across all lanes
  - **Shield** — absorbs one collision
  - **2x Score** — doubles distance and coin points temporarily
  - **Super Jump** — boosts jump height
  - **Turbo Boost** — high-speed surge with obstacle immunity
- **Audio & UI**
  - Self-contained synthesized sound effects & background loop via Howler.js
  - Camera setup & calibration screen with live gesture testing
  - Hide/show webcam preview toggle (keeps tracking active)
  - Persistent high scores and settings via `localStorage`

## Hand Signal Controls

| Hand Signal | Game Action |
|---|---|
| Move hand to **Left (`L`)** zone | Switch to Left Lane |
| Move hand to **Center (`C`)** zone | Stay in Center Lane |
| Move hand to **Right (`R`)** zone | Switch to Right Lane |
| **Open Palm** (4–5 fingers extended) | Jump |
| **Closed Fist** (0 fingers extended) | Slide |
| Relaxed (1–3 fingers) | Continue running |

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS
- **3D Engine:** Three.js, React Three Fiber, Drei, React Three Rapier
- **Computer Vision:** MediaPipe Tasks Vision (`HandLandmarker`)
- **State & Audio:** Zustand, Howler.js, `localStorage`

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (default `http://localhost:5173`), click **Camera Setup & Calibration**, allow webcam access, test your hand signals, and click **Start Running**.

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
  components/
    Game/        # GameScene, Player, Track, Train, Obstacle, Coin, PowerUp, CameraController
    Vision/      # Webcam, PoseDetector (HandLandmarker), GestureRecognizer, SkeletonOverlay
    UI/          # MainMenu, CameraSetup, HowToPlay, Settings, GameHUD, GameOver
  hooks/         # usePoseDetection, useGameEngine
  store/         # Zustand gameStore
  utils/         # constants, collision, spawning, gestureUtils, audio
  App.jsx
  main.jsx
```
