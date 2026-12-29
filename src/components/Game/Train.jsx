import React from 'react';
import { LANES } from '../../utils/constants';

export function Train({ data }) {
  const { lane, z, length = 14, theme } = data;
  const x = LANES[lane];
  const bodyColor = theme?.body ?? '#1e3a8a';
  const stripeColor = theme?.stripe ?? '#00f0ff';
  const accentColor = theme?.accent ?? '#facc15';
  const frontZ = length * 0.5;

  return (
    <group position={[x, 0, z]}>
      {/* Main carriage hull */}
      <mesh castShadow receiveShadow position={[0, 1.62, 0]}>
        <boxGeometry args={[2.32, 2.7, length]} />
        <meshStandardMaterial color={bodyColor} roughness={0.32} metalness={0.55} />
      </mesh>

      {/* Rounded roof cap */}
      <mesh castShadow position={[0, 3.04, 0]}>
        <boxGeometry args={[2.06, 0.24, length - 0.15]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* AC Roof Units */}
      <mesh position={[0, 3.22, -length * 0.22]}>
        <boxGeometry args={[1.2, 0.18, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.22, length * 0.22]}>
        <boxGeometry args={[1.2, 0.18, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>

      {/* Neon side racing stripes */}
      <mesh position={[-1.175, 1.05, 0]}>
        <boxGeometry args={[0.03, 0.24, length - 0.2]} />
        <meshStandardMaterial color={stripeColor} emissive={stripeColor} emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[1.175, 1.05, 0]}>
        <boxGeometry args={[0.03, 0.24, length - 0.2]} />
        <meshStandardMaterial color={stripeColor} emissive={stripeColor} emissiveIntensity={0.85} />
      </mesh>

      {/* Side illuminated window bands */}
      <mesh position={[-1.17, 1.95, 0]}>
        <boxGeometry args={[0.03, 0.68, length - 1.4]} />
        <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.65} roughness={0.1} />
      </mesh>
      <mesh position={[1.17, 1.95, 0]}>
        <boxGeometry args={[0.03, 0.68, length - 1.4]} />
        <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.65} roughness={0.1} />
      </mesh>

      {/* Undercarriage / wheels */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.95, 0.42, length - 0.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>

      {/* Front face facing player (+Z) */}
      <group position={[0, 0, frontZ]}>
        {/* Windshield */}
        <mesh position={[0, 2.08, 0.02]}>
          <boxGeometry args={[1.88, 0.88, 0.08]} />
          <meshStandardMaterial color="#0f172a" emissive="#0ea5e9" emissiveIntensity={0.35} roughness={0.1} />
        </mesh>
        {/* Front neon bumper stripe */}
        <mesh position={[0, 0.92, 0.03]}>
          <boxGeometry args={[2.1, 0.22, 0.08]} />
          <meshStandardMaterial color={stripeColor} emissive={stripeColor} emissiveIntensity={1.2} />
        </mesh>
        {/* Dual headlights */}
        <mesh position={[-0.72, 1.32, 0.04]}>
          <boxGeometry args={[0.36, 0.2, 0.08]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
        <mesh position={[0.72, 1.32, 0.04]}>
          <boxGeometry args={[0.36, 0.2, 0.08]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
        {/* Cowcatcher */}
        <mesh position={[0, 0.34, 0.14]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[1.98, 0.42, 0.25]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
