import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { LANES, POWERUP_TYPES } from '../../utils/constants';

export function PowerUp({ data }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const meta = POWERUP_TYPES[data.type] ?? POWERUP_TYPES.shield;

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 2.1;
      groupRef.current.position.y = data.y + Math.sin(state.clock.elapsedTime * 3.5 + data.z) * 0.22;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += dt * 2.8;
      ringRef.current.rotation.z -= dt * 1.9;
    }
  });

  if (data.collected) return null;

  return (
    <group ref={groupRef} position={[LANES[data.lane], data.y, data.z]}>
      {/* Glowing core crystal */}
      <mesh>
        {data.type === 'shield' && <icosahedronGeometry args={[0.48, 0]} />}
        {data.type === 'magnet' && <torusGeometry args={[0.38, 0.14, 12, 24, Math.PI * 1.4]} />}
        {data.type === 'multiplier' && <octahedronGeometry args={[0.52, 0]} />}
        {data.type === 'superJump' && <coneGeometry args={[0.42, 0.82, 6]} />}
        {data.type === 'speedBoost' && <dodecahedronGeometry args={[0.48, 0]} />}
        <meshStandardMaterial
          color={meta.color}
          emissive={meta.color}
          emissiveIntensity={1.25}
          metalness={0.5}
          roughness={0.15}
        />
      </mesh>

      {/* Outer orbital halo ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.72, 0.045, 8, 28]} />
        <meshBasicMaterial color={meta.color} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
