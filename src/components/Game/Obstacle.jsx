import React from 'react';
import { LANES } from '../../utils/constants';

export function Obstacle({ data }) {
  const { type, lane, z } = data;
  const x = LANES[lane];

  if (type === 'low') {
    // Low safety barricade — JUMP over!
    return (
      <group position={[x, 0, z]}>
        {/* Left & right support legs */}
        <mesh castShadow position={[-0.96, 0.55, 0]}>
          <boxGeometry args={[0.16, 1.1, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh castShadow position={[0.96, 0.55, 0]}>
          <boxGeometry args={[0.16, 1.1, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
        </mesh>

        {/* High-visibility orange/amber horizontal plank */}
        <mesh castShadow position={[0, 0.86, 0]}>
          <boxGeometry args={[2.22, 0.42, 0.18]} />
          <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>

        {/* Crisp white/yellow hazard stripes */}
        {[-0.72, 0, 0.72].map((sx) => (
          <mesh key={sx} position={[sx, 0.86, 0.1]}>
            <boxGeometry args={[0.28, 0.38, 0.02]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.65} />
          </mesh>
        ))}

        {/* Lower crossbar */}
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[2.05, 0.16, 0.12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.4} />
        </mesh>

        {/* Flashing beacon lights on top */}
        <mesh position={[-0.92, 1.18, 0]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color="#00e676" />
        </mesh>
        <mesh position={[0.92, 1.18, 0]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color="#00e676" />
        </mesh>
      </group>
    );
  }

  // High overhead gantry barrier — SLIDE under!
  return (
    <group position={[x, 0, z]}>
      {/* Tall side steel posts */}
      <mesh castShadow position={[-1.12, 1.75, 0]}>
        <boxGeometry args={[0.2, 3.5, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[1.12, 1.75, 0]}>
        <boxGeometry args={[0.2, 3.5, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Main hanging barrier board (bottom at y = 1.25m, ample clearance to slide under) */}
      <mesh castShadow position={[0, 2.02, 0]}>
        <boxGeometry args={[2.42, 1.48, 0.24]} />
        <meshStandardMaterial color="#be123c" emissive="#9f1239" emissiveIntensity={0.35} roughness={0.35} />
      </mesh>

      {/* Glowing amber warning stripe along the bottom edge */}
      <mesh position={[0, 1.32, 0.13]}>
        <boxGeometry args={[2.32, 0.18, 0.03]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.1} />
      </mesh>

      {/* Downward chevron hint bars (visual cue to crouch/slide) */}
      <mesh position={[-0.28, 2.05, 0.14]} rotation={[0, 0, -0.65]}>
        <boxGeometry args={[0.62, 0.12, 0.03]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[0.28, 2.05, 0.14]} rotation={[0, 0, 0.65]}>
        <boxGeometry args={[0.62, 0.12, 0.03]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}
