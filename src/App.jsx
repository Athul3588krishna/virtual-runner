import React from 'react';
import { GameScene } from './components/Game/GameScene';
import { MainMenu } from './components/UI/MainMenu';
import { CameraSetup } from './components/UI/CameraSetup';
import { HowToPlay } from './components/UI/HowToPlay';
import { Settings } from './components/UI/Settings';
import { GameHUD } from './components/UI/GameHUD';
import { GameOver } from './components/UI/GameOver';
import { Webcam } from './components/Vision/Webcam';
import { useGameEngine } from './hooks/useGameEngine';
import { usePoseDetection } from './hooks/usePoseDetection';
import { useGameStore } from './store/gameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const { playerRef, speedRef, shakeRef, handleGesture } = useGameEngine();

  const {
    attachVideoElement,
    landmarksRef,
    gestureRef,
    startCamera,
    recalibrate,
  } = usePoseDetection({
    onGestureTrigger: handleGesture,
  });

  const isGameActive = screen === 'playing' || screen === 'paused';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b1021] text-white">
      {/* Persistent 3D World Background & Gameplay Canvas */}
      <GameScene playerRef={playerRef} speedRef={speedRef} shakeRef={shakeRef} />

      {/* Keep webcam stream mounted in background on menu/settings/gameover */}
      {screen !== 'camera-setup' && !isGameActive && (
        <Webcam
          attachVideoElement={attachVideoElement}
          landmarksRef={landmarksRef}
          gestureRef={gestureRef}
          onRetry={startCamera}
          mode="hidden"
        />
      )}

      {/* Active UI Screens */}
      {screen === 'menu' && <MainMenu onStartCamera={startCamera} />}

      {screen === 'camera-setup' && (
        <CameraSetup
          attachVideoElement={attachVideoElement}
          landmarksRef={landmarksRef}
          gestureRef={gestureRef}
          onStartCamera={startCamera}
          onRecalibrate={recalibrate}
        />
      )}

      {screen === 'how-to-play' && <HowToPlay />}

      {screen === 'settings' && <Settings />}

      {isGameActive && (
        <GameHUD
          attachVideoElement={attachVideoElement}
          landmarksRef={landmarksRef}
          gestureRef={gestureRef}
          onStartCamera={startCamera}
        />
      )}

      {screen === 'gameover' && <GameOver />}
    </div>
  );
}

export default App;
