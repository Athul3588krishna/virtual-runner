import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Original stylized 3D cyber-runner character ("NOVA").
 * Uses articulated procedural limbs for smooth 60 FPS animations:
 * idle, run, jump, slide, lane-switch bank, collision, and game-over.
 */
export function Player({ playerRef, speedRef, screen, activePowerUps }) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const shieldRef = useRef(null);
  const magnetRingRef = useRef(null);
  const strideRef = useRef(0);

  const hasShield = Boolean(activePowerUps?.shield);
  const hasMagnet = Boolean(activePowerUps?.magnet);
  const hasBoost = Boolean(activePowerUps?.speedBoost);
  const hasSuperJump = Boolean(activePowerUps?.superJump);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const root = rootRef.current;
    const body = bodyRef.current;
    if (!root || !body) return;

    const p = playerRef.current;
    const spd = speedRef.current ?? 18;

    root.position.set(p.x, p.y, 0);

    // Subtle banking tilt when switching lanes
    const bank = THREE.MathUtils.clamp(-p.vx * 0.032, -0.34, 0.34);
    const isMenu = screen === 'menu' || screen === 'camera-setup' || screen === 'how-to-play' || screen === 'settings';
    const isGameOver = screen === 'gameover';
    const isPaused = screen === 'paused';

    if (isPaused) {
      return;
    }

    if (isGameOver) {
      // Dramatic stumble/knockback posture
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0.42, 1 - Math.exp(-8 * dt));
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, -1.25, 1 - Math.exp(-7 * dt));
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0.38, 1 - Math.exp(-7 * dt));
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -1.8, 1 - Math.exp(-8 * dt));
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -1.6, 1 - Math.exp(-8 * dt));
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.4, 1 - Math.exp(-8 * dt));
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.35, 1 - Math.exp(-8 * dt));
      return;
    }

    const animFreq = isMenu ? 7.5 : 8.5 + (spd - 18) * 0.25;
    strideRef.current += dt * animFreq;
    const s = strideRef.current;

    if (p.isSliding) {
      // Low parkour slide
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0.38, 1 - Math.exp(-16 * dt));
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, -1.12, 1 - Math.exp(-16 * dt));
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, bank * 0.5, 1 - Math.exp(-14 * dt));
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 1.15, 1 - Math.exp(-16 * dt));
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0.95, 1 - Math.exp(-16 * dt));
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.8, 1 - Math.exp(-16 * dt));
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.6, 1 - Math.exp(-16 * dt));
    } else if (p.y > 0.08) {
      // Athletic airborne jump pose
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0.96, 1 - Math.exp(-12 * dt));
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0.22, 1 - Math.exp(-12 * dt));
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, bank, 1 - Math.exp(-12 * dt));
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.65, 1 - Math.exp(-12 * dt));
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.55, 1 - Math.exp(-12 * dt));
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -1.9, 1 - Math.exp(-12 * dt));
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -1.9, 1 - Math.exp(-12 * dt));
    } else {
      // Energetic running cycle
      const bob = Math.abs(Math.sin(s)) * 0.14;
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0.92 + bob, 1 - Math.exp(-18 * dt));
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, isMenu ? 0.1 : 0.18, 1 - Math.exp(-12 * dt));
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, bank, 1 - Math.exp(-14 * dt));

      const swing = Math.sin(s) * 0.95;
      leftLegRef.current.rotation.x = swing;
      rightLegRef.current.rotation.x = -swing;
      leftArmRef.current.rotation.x = -swing * 0.88;
      rightArmRef.current.rotation.x = swing * 0.88;

      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, bank * 0.45, 1 - Math.exp(-10 * dt));
      }
    }

    // Power-up aura animations
    if (shieldRef.current) {
      shieldRef.current.rotation.y += dt * 1.4;
      shieldRef.current.rotation.x = Math.sin(s * 0.2) * 0.15;
    }
    if (magnetRingRef.current) {
      magnetRingRef.current.rotation.z += dt * 3.2;
      const pulse = 1 + Math.sin(s * 0.5) * 0.08;
      magnetRingRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  const accentColor = hasBoost ? '#00e676' : hasSuperJump ? '#a855f7' : '#00f0ff';

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Grounded contact shadow blob */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.62, 24]} />
        <meshBasicMaterial color="#050812" transparent opacity={0.48} />
      </mesh>

      {/* Main articulated body */}
      <group ref={bodyRef} position={[0, 0.92, 0]}>
        {/* Torso jacket */}
        <mesh castShadow position={[0, 0.26, 0]}>
          <boxGeometry args={[0.56, 0.68, 0.34]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.35} />
        </mesh>

        {/* Bright cyan chest vest stripe */}
        <mesh position={[0, 0.3, -0.175]}>
          <boxGeometry args={[0.38, 0.46, 0.03]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} roughness={0.2} />
        </mesh>

        {/* Glowing jetpack / tech backpack (facing camera!) */}
        <group position={[0, 0.28, 0.24]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.46, 0.18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.04, 0.1]}>
            <boxGeometry args={[0.26, 0.12, 0.04]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.9} />
          </mesh>
          {/* Dual thruster vents */}
          <mesh position={[-0.11, -0.18, 0.02]}>
            <cylinderGeometry args={[0.06, 0.08, 0.14, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.11, -0.18, 0.02]}>
            <cylinderGeometry args={[0.06, 0.08, 0.14, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
          </mesh>
          {(hasBoost || hasSuperJump) && (
            <>
              <mesh position={[-0.11, -0.34, 0.02]}>
                <coneGeometry args={[0.065, 0.28, 10]} />
                <meshBasicMaterial color={accentColor} transparent opacity={0.85} />
              </mesh>
              <mesh position={[0.11, -0.34, 0.02]}>
                <coneGeometry args={[0.065, 0.28, 10]} />
                <meshBasicMaterial color={accentColor} transparent opacity={0.85} />
              </mesh>
            </>
          )}
        </group>

        {/* Pelvis */}
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[0.48, 0.2, 0.3]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>

        {/* Head with stylized visor helmet */}
        <group ref={headRef} position={[0, 0.84, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.25, 20, 20]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.25} metalness={0.25} />
          </mesh>
          {/* Neon visor strip */}
          <mesh position={[0, 0.02, -0.2]}>
            <boxGeometry args={[0.32, 0.11, 0.14]} />
            <meshStandardMaterial color="#ff2e93" emissive="#ff2e93" emissiveIntensity={1.6} roughness={0.15} />
          </mesh>
          {/* Helmet stripe visible from behind */}
          <mesh position={[0, 0.11, 0.12]}>
            <boxGeometry args={[0.09, 0.22, 0.24]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.37, 0.48, 0]}>
          <mesh castShadow position={[0, -0.24, 0]}>
            <boxGeometry args={[0.16, 0.52, 0.16]} />
            <meshStandardMaterial color="#ff2e93" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.37, 0.48, 0]}>
          <mesh castShadow position={[0, -0.24, 0]}>
            <boxGeometry args={[0.16, 0.52, 0.16]} />
            <meshStandardMaterial color="#ff2e93" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.16, -0.18, 0]}>
          <mesh castShadow position={[0, -0.32, 0]}>
            <boxGeometry args={[0.18, 0.62, 0.18]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
          </mesh>
          {/* Glowing sneaker */}
          <mesh castShadow position={[0, -0.66, -0.05]}>
            <boxGeometry args={[0.2, 0.15, 0.34]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.16, -0.18, 0]}>
          <mesh castShadow position={[0, -0.32, 0]}>
            <boxGeometry args={[0.18, 0.62, 0.18]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, -0.66, -0.05]}>
            <boxGeometry args={[0.2, 0.15, 0.34]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.7} roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Active Energy Shield Sphere */}
      {hasShield && (
        <mesh ref={shieldRef} position={[0, 1.0, 0]}>
          <icosahedronGeometry args={[1.28, 1]} />
          <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.48} />
        </mesh>
      )}

      {/* Active Magnet Halo */}
      {hasMagnet && (
        <mesh ref={magnetRingRef} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.05, 8, 32]} />
          <meshBasicMaterial color="#ff2e93" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  );
}
