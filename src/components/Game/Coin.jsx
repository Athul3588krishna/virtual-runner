import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function Coin({ data }) {
  const meshRef = useRef(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const m = meshRef.current;
    if (!m) return;
    m.rotation.y += dt * 3.4;
    m.position.y = data.y + Math.sin(state.clock.elapsedTime * 4.2 + data.z * 0.4) * 0.12;
  });

  if (data.collected) return null;

  return (
    <group ref={meshRef} position={[data.x, data.y, data.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.11, 18]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.65}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.31, 0.05, 8, 18]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}
