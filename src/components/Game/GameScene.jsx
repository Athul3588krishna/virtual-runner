import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { Track } from './Track';
import { Player } from './Player';
import { Train } from './Train';
import { Obstacle } from './Obstacle';
import { Coin } from './Coin';
import { PowerUp } from './PowerUp';
import { CameraController } from './CameraController';
import { useGameStore } from '../../store/gameStore';
import {
  LANES,
  PLAYER_CONFIG,
  POWERUP_TYPES,
  SPEED_CONFIG,
  WORLD_CONFIG,
} from '../../utils/constants';
import { boxesIntersect, getDistanceSq, getObstacleBox, getPlayerBox } from '../../utils/collision';
import { generateWave, getWaveSpacing } from '../../utils/spawning';
import { soundManager } from '../../utils/audio';

function WorldController({ playerRef, speedRef, shakeRef }) {
  const screen = useGameStore((s) => s.screen);
  const runId = useGameStore((s) => s.runId);
  const activePowerUps = useGameStore((s) => s.activePowerUps);
  const quality = useGameStore((s) => s.settings.quality);

  const [entities, setEntities] = useState({
    obstacles: [],
    coins: [],
    powerUps: [],
  });

  const worldRef = useRef({
    obstacles: [],
    coins: [],
    powerUps: [],
    distance: 0,
    score: 0,
    coinsCollected: 0,
    lastSpawnZ: -45,
    wavesSincePowerUp: 0,
    lastHudSync: 0,
    lastEntitySync: 0,
  });

  // Reset world entities on every new run
  useEffect(() => {
    const w = worldRef.current;
    w.obstacles = [];
    w.coins = [];
    w.powerUps = [];
    w.distance = 0;
    w.score = 0;
    w.coinsCollected = 0;
    w.lastSpawnZ = -48;
    w.wavesSincePowerUp = 0;

    // Seed initial waves ahead so track feels alive immediately
    let cursor = -46;
    for (let i = 0; i < 4; i += 1) {
      const wave = generateWave(cursor, 0, i === 2);
      wave.coins.forEach((c) => {
        c.x = LANES[c.lane];
      });
      w.obstacles.push(...wave.obstacles);
      w.coins.push(...wave.coins);
      w.powerUps.push(...wave.powerUps);
      cursor -= 28;
    }
    w.lastSpawnZ = cursor;

    setEntities({
      obstacles: [...w.obstacles],
      coins: [...w.coins],
      powerUps: [...w.powerUps],
    });
  }, [runId]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const store = useGameStore.getState();
    const isPlaying = store.screen === 'playing';
    const isMenu =
      store.screen === 'menu' ||
      store.screen === 'camera-setup' ||
      store.screen === 'how-to-play' ||
      store.screen === 'settings';

    if (isMenu) {
      // Gentle scenic speed on title screen
      speedRef.current = 12;
      return;
    }

    if (!isPlaying) return;

    const p = playerRef.current;
    const w = worldRef.current;

    // Tick active power-up timers
    store.updatePowerUpTimers(dt);
    const powers = useGameStore.getState().activePowerUps;
    const hasBoost = Boolean(powers.speedBoost);
    const hasMagnet = Boolean(powers.magnet);
    const hasMultiplier = Boolean(powers.multiplier);
    const hasShield = Boolean(powers.shield);

    // 1. Speed progression
    const baseSpeed = Math.min(
      SPEED_CONFIG.max,
      SPEED_CONFIG.base + (w.distance * SPEED_CONFIG.acceleration) / 14
    );
    const targetSpeed = hasBoost ? baseSpeed * SPEED_CONFIG.boostMultiplier : baseSpeed;
    speedRef.current = THREE.MathUtils.lerp(speedRef.current, targetSpeed, 1 - Math.exp(-3.5 * dt));
    const speed = speedRef.current;

    // 2. Player horizontal lane interpolation
    const targetX = LANES[p.lane];
    const prevX = p.x;
    p.x = THREE.MathUtils.lerp(p.x, targetX, 1 - Math.exp(-PLAYER_CONFIG.laneSwitchSpeed * dt));
    p.vx = (p.x - prevX) / Math.max(dt, 0.001);

    // 3. Player vertical jump & gravity
    if (p.y > 0 || p.vy > 0) {
      p.y += p.vy * dt;
      p.vy -= PLAYER_CONFIG.gravity * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        if (!p.isSliding) {
          store.setPlayerAction('run');
        }
      }
    } else {
      // Running footsteps synced with speed
      const stepInterval = Math.max(150, 290 - (speed - 18) * 5);
      if (!p.isSliding) {
        soundManager.playFootstep(stepInterval);
      }
    }

    // 4. Slide timer
    if (p.isSliding) {
      p.slideTimer -= dt;
      if (p.slideTimer <= 0) {
        p.isSliding = false;
        p.slideTimer = 0;
        if (p.y <= 0.05) store.setPlayerAction('run');
      }
    }

    // 5. Invulnerability timer (after shield absorb)
    if (p.invulnTimer > 0) {
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    }

    // 6. Score & distance tracking
    const distDelta = speed * dt;
    w.distance += distDelta;
    const scoreMult = hasMultiplier ? 2 : 1;
    w.score += distDelta * 1.6 * scoreMult;

    // 7. Advance obstacles, trains, coins & power-ups toward camera (+Z)
    const playerBox = getPlayerBox(p.x, p.y, p.isSliding);
    let dirtyEntities = false;

    for (let i = w.obstacles.length - 1; i >= 0; i -= 1) {
      const obs = w.obstacles[i];
      obs.z += (speed + (obs.speed || 0)) * dt;

      if (obs.z > WORLD_CONFIG.despawnZ + (obs.length || 0) * 0.5) {
        w.obstacles.splice(i, 1);
        dirtyEntities = true;
        continue;
      }

      // Collision check (skip if invulnerable or in Turbo Boost)
      if (p.invulnTimer <= 0 && !hasBoost) {
        const obsBox = getObstacleBox(obs);
        if (obsBox && boxesIntersect(playerBox, obsBox)) {
          if (hasShield) {
            store.consumeShield();
            p.invulnTimer = PLAYER_CONFIG.hitInvulnDuration + 0.5;
            shakeRef.current = 0.9;
            w.obstacles.splice(i, 1);
            dirtyEntities = true;
          } else {
            shakeRef.current = 1.4;
            store.triggerGameOver({
              score: w.score,
              coins: w.coinsCollected,
              distance: Math.floor(w.distance),
            });
            return;
          }
        }
      }
    }

    // Advance coins + Magnet attraction
    for (let i = w.coins.length - 1; i >= 0; i -= 1) {
      const c = w.coins[i];
      c.z += speed * dt;

      if (c.z > WORLD_CONFIG.despawnZ) {
        w.coins.splice(i, 1);
        dirtyEntities = true;
        continue;
      }

      if (hasMagnet && !c.collected) {
        const distSq = getDistanceSq(c.x, c.y, c.z, p.x, p.y + 1.0, 0);
        if (distSq < 185) {
          c.x = THREE.MathUtils.lerp(c.x, p.x, 1 - Math.exp(-14 * dt));
          c.y = THREE.MathUtils.lerp(c.y, p.y + 1.0, 1 - Math.exp(-14 * dt));
          c.z = THREE.MathUtils.lerp(c.z, 0, 1 - Math.exp(-11 * dt));
        }
      }

      if (!c.collected) {
        const dx = Math.abs(c.x - p.x);
        const dy = Math.abs(c.y - (p.y + (p.isSliding ? 0.55 : 1.0)));
        const dz = Math.abs(c.z);
        if (dx < 0.95 && dy < 1.15 && dz < 0.95) {
          c.collected = true;
          w.coinsCollected += 1;
          w.score += 10 * scoreMult;
          soundManager.play('coin');
          w.coins.splice(i, 1);
          dirtyEntities = true;
        }
      }
    }

    // Advance power-ups
    for (let i = w.powerUps.length - 1; i >= 0; i -= 1) {
      const pu = w.powerUps[i];
      pu.z += speed * dt;

      if (pu.z > WORLD_CONFIG.despawnZ) {
        w.powerUps.splice(i, 1);
        dirtyEntities = true;
        continue;
      }

      const dx = Math.abs(LANES[pu.lane] - p.x);
      const dy = Math.abs(pu.y - (p.y + 1.0));
      const dz = Math.abs(pu.z);
      if (dx < 1.05 && dy < 1.3 && dz < 1.05) {
        const meta = POWERUP_TYPES[pu.type];
        if (meta) {
          store.activatePowerUp(pu.type, meta.duration);
        }
        w.score += 50 * scoreMult;
        w.powerUps.splice(i, 1);
        dirtyEntities = true;
      }
    }

    // 8. Infinite procedural wave spawning
    w.lastSpawnZ += speed * dt;
    const spacing = getWaveSpacing(speed);
    if (w.lastSpawnZ > WORLD_CONFIG.spawnZ + spacing) {
      const spawnZ = WORLD_CONFIG.spawnZ;
      const difficulty = Math.min(1, w.distance / 1200);
      w.wavesSincePowerUp += 1;
      const shouldSpawnPower = w.wavesSincePowerUp >= 4 && Math.random() < 0.55;
      if (shouldSpawnPower) w.wavesSincePowerUp = 0;

      const wave = generateWave(spawnZ, difficulty, shouldSpawnPower);
      wave.coins.forEach((c) => {
        c.x = LANES[c.lane];
      });
      w.obstacles.push(...wave.obstacles);
      w.coins.push(...wave.coins);
      w.powerUps.push(...wave.powerUps);
      w.lastSpawnZ = spawnZ;
      dirtyEntities = true;
    }

    // Sync entity list to React tree when entities are added/removed
    const now = performance.now();
    if (dirtyEntities || now - w.lastEntitySync > 48) {
      w.lastEntitySync = now;
      setEntities({
        obstacles: [...w.obstacles],
        coins: [...w.coins],
        powerUps: [...w.powerUps],
      });
    }

    // Throttled HUD update (~12 Hz)
    if (now - w.lastHudSync > 85) {
      w.lastHudSync = now;
      store.syncRunStats({
        score: Math.floor(w.score),
        coins: w.coinsCollected,
        distance: Math.floor(w.distance),
        speed: Math.round(speed),
      });
    }
  });

  const isMenu =
    screen === 'menu' ||
    screen === 'camera-setup' ||
    screen === 'how-to-play' ||
    screen === 'settings';

  return (
    <>
      {/* Sky backdrop & atmospheric twilight fog */}
      <color attach="background" args={['#0d142c']} />
      <fog attach="fog" args={['#151f42', WORLD_CONFIG.fogNear, WORLD_CONFIG.fogFar]} />

      {/* Dynamic Stylized Horizon Sun */}
      <mesh position={[0, 18, -165]}>
        <circleGeometry args={[22, 40]} />
        <meshBasicMaterial color="#ff5e7e" fog={false} />
      </mesh>
      <mesh position={[0, 18, -166]}>
        <circleGeometry args={[30, 40]} />
        <meshBasicMaterial color="#ffb800" transparent opacity={0.22} fog={false} />
      </mesh>

      {/* Rich three-point twilight lighting */}
      <ambientLight intensity={0.62} color="#c7d2fe" />
      <hemisphereLight args={['#38bdf8', '#1e1b4b', 0.65]} />
      <directionalLight
        castShadow={quality !== 'low'}
        position={[12, 22, 16]}
        intensity={1.55}
        color="#fde68a"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={24}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-14, 10, -20]} intensity={0.85} color="#00f0ff" />

      <CameraController
        playerRef={playerRef}
        speedRef={speedRef}
        isPlaying={screen === 'playing'}
        isMenu={isMenu}
        shakeRef={shakeRef}
      />

      <Track speedRef={speedRef} isMoving={screen === 'playing' || isMenu} />

      <Player
        playerRef={playerRef}
        speedRef={speedRef}
        screen={screen}
        activePowerUps={activePowerUps}
      />

      {/* Dynamic Entities */}
      {!isMenu &&
        entities.obstacles.map((obs) =>
          obs.type === 'train' ? (
            <Train key={obs.id} data={obs} />
          ) : (
            <Obstacle key={obs.id} data={obs} />
          )
        )}

      {!isMenu && entities.coins.map((coin) => <Coin key={coin.id} data={coin} />)}

      {!isMenu && entities.powerUps.map((pu) => <PowerUp key={pu.id} data={pu} />)}
    </>
  );
}

export function GameScene({ playerRef, speedRef, shakeRef }) {
  const quality = useGameStore((s) => s.settings.quality);
  const dpr = quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.5] : [1, 2];

  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows={quality !== 'low'}
        dpr={dpr}
        camera={{ fov: 56, near: 0.1, far: 250, position: [0, 5.2, 8.8] }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      >
        <Physics paused gravity={[0, 0, 0]}>
          <WorldController
            playerRef={playerRef}
            speedRef={speedRef}
            shakeRef={shakeRef}
          />
        </Physics>
      </Canvas>
    </div>
  );
}
