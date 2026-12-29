import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { LANES, WORLD_CONFIG } from '../../utils/constants';

const CHUNK_LEN = WORLD_CONFIG.chunkLength;
const NUM_CHUNKS = 7; // 280m of continuous track covering far past horizon fog
const TOTAL_LEN = NUM_CHUNKS * CHUNK_LEN;

function Building({ position, size, color, windowColor }) {
  const [w, h, d] = size;
  return (
    <group position={[position[0], h * 0.5, position[2]]}>
      <mesh receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.65} metalness={0.2} />
      </mesh>
      {/* Glowing window strips */}
      <mesh position={[position[0] < 0 ? w * 0.5 + 0.04 : -w * 0.5 - 0.04, h * 0.08, 0]}>
        <boxGeometry args={[0.06, h * 0.68, d * 0.72]} />
        <meshStandardMaterial
          color={windowColor}
          emissive={windowColor}
          emissiveIntensity={0.42}
          roughness={0.2}
        />
      </mesh>
      {/* Rooftop neon crown */}
      <mesh position={[0, h * 0.5 + 0.14, 0]}>
        <boxGeometry args={[w * 0.92, 0.24, d * 0.92]} />
        <meshStandardMaterial color={windowColor} emissive={windowColor} emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
}

function StylizedTree({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 2.2, 7]} />
        <meshStandardMaterial color="#5c4033" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.9, 0]}>
        <coneGeometry args={[1.35, 2.4, 7]} />
        <meshStandardMaterial color="#10b981" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.1, 0]}>
        <coneGeometry args={[0.98, 2.0, 7]} />
        <meshStandardMaterial color="#34d399" roughness={0.7} />
      </mesh>
    </group>
  );
}

function StreetLamp({ x, z }) {
  const inward = x < 0 ? 1 : -1;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3.0, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 6.0, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[inward * 0.65, 5.85, 0]}>
        <boxGeometry args={[1.4, 0.12, 0.14]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[inward * 1.18, 5.72, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}

function RailwaySignal({ x, z, isGreen }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.3, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 4.6, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.2, 0]}>
        <boxGeometry args={[0.38, 1.05, 0.28]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 4.46, 0.15]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshBasicMaterial color={isGreen ? '#334155' : '#ff3b5c'} />
      </mesh>
      <mesh position={[0, 3.94, 0.15]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshBasicMaterial color={isGreen ? '#00e676' : '#334155'} />
      </mesh>
    </group>
  );
}

function TrackChunk({ variant }) {
  const sleepers = useMemo(() => {
    const arr = [];
    for (let z = -CHUNK_LEN / 2 + 1; z < CHUNK_LEN / 2; z += 2.0) {
      arr.push(z);
    }
    return arr;
  }, []);

  const isTunnel = variant % 4 === 2;
  const isStation = variant % 4 === 1;

  return (
    <group>
      {/* Wide ground base extending to horizon */}
      <mesh receiveShadow position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[95, CHUNK_LEN]} />
        <meshStandardMaterial color="#111827" roughness={0.95} />
      </mesh>

      {/* Gravel ballast bed under all 3 tracks */}
      <mesh receiveShadow position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.2, CHUNK_LEN]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>

      {/* 3 Parallel Railway Tracks */}
      {LANES.map((lx, i) => (
        <group key={i} position={[lx, 0, 0]}>
          {/* Left & right steel rails */}
          <mesh position={[-0.78, 0.05, 0]}>
            <boxGeometry args={[0.12, 0.1, CHUNK_LEN]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.78, 0.05, 0]}>
            <boxGeometry args={[0.12, 0.1, CHUNK_LEN]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Wooden/concrete sleepers */}
          {sleepers.map((sz) => (
            <mesh key={sz} position={[0, 0.015, sz]}>
              <boxGeometry args={[2.18, 0.05, 0.28]} />
              <meshStandardMaterial color="#3b2f2f" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Left & Right raised concrete platforms */}
      <mesh receiveShadow position={[-7.6, 0.42, 0]}>
        <boxGeometry args={[4.2, 0.84, CHUNK_LEN]} />
        <meshStandardMaterial color="#27324a" roughness={0.85} />
      </mesh>
      <mesh receiveShadow position={[7.6, 0.42, 0]}>
        <boxGeometry args={[4.2, 0.84, CHUNK_LEN]} />
        <meshStandardMaterial color="#27324a" roughness={0.85} />
      </mesh>

      {/* Glowing yellow safety strips along platform edges */}
      <mesh position={[-5.62, 0.85, 0]}>
        <boxGeometry args={[0.22, 0.04, CHUNK_LEN]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[5.62, 0.85, 0]}>
        <boxGeometry args={[0.22, 0.04, CHUNK_LEN]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.45} />
      </mesh>

      {/* Overhead catenary gantry arch */}
      <group position={[0, 0, -10]}>
        <mesh position={[-6.0, 3.6, 0]}>
          <boxGeometry args={[0.28, 7.2, 0.28]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[6.0, 3.6, 0]}>
          <boxGeometry args={[0.28, 7.2, 0.28]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 7.1, 0]}>
          <boxGeometry args={[12.4, 0.28, 0.28]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* Street lights & railway signals */}
      <StreetLamp x={-6.4} z={-12} />
      <StreetLamp x={6.4} z={8} />
      <RailwaySignal x={-5.85} z={10} isGreen={variant % 2 === 0} />
      <RailwaySignal x={5.85} z={-14} isGreen={variant % 2 === 1} />

      {/* Station Canopy */}
      {isStation && (
        <group>
          <mesh position={[-8.0, 4.1, 0]}>
            <boxGeometry args={[4.4, 0.28, CHUNK_LEN * 0.72]} />
            <meshStandardMaterial color="#0f766e" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[-6.1, 4.1, 0]}>
            <boxGeometry args={[0.2, 0.3, CHUNK_LEN * 0.72]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[8.0, 4.1, 0]}>
            <boxGeometry args={[4.4, 0.28, CHUNK_LEN * 0.72]} />
            <meshStandardMaterial color="#0f766e" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[6.1, 4.1, 0]}>
            <boxGeometry args={[0.2, 0.3, CHUNK_LEN * 0.72]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={0.85} />
          </mesh>
          {/* Canopy pillars */}
          {[-10, 0, 10].map((pz) => (
            <React.Fragment key={pz}>
              <mesh position={[-8.4, 2.4, pz]}>
                <cylinderGeometry args={[0.16, 0.16, 3.4, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[8.4, 2.4, pz]}>
                <cylinderGeometry args={[0.16, 0.16, 3.4, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
              </mesh>
            </React.Fragment>
          ))}
        </group>
      )}

      {/* Tunnel Archway */}
      {isTunnel && (
        <group>
          <mesh position={[-6.8, 3.8, 0]}>
            <boxGeometry args={[1.4, 7.6, CHUNK_LEN * 0.58]} />
            <meshStandardMaterial color="#1f2937" roughness={0.85} />
          </mesh>
          <mesh position={[6.8, 3.8, 0]}>
            <boxGeometry args={[1.4, 7.6, CHUNK_LEN * 0.58]} />
            <meshStandardMaterial color="#1f2937" roughness={0.85} />
          </mesh>
          <mesh position={[0, 7.4, 0]}>
            <boxGeometry args={[15.0, 1.1, CHUNK_LEN * 0.58]} />
            <meshStandardMaterial color="#1f2937" roughness={0.85} />
          </mesh>
          {/* Neon tunnel guide strips */}
          <mesh position={[0, 6.82, 0]}>
            <boxGeometry args={[0.35, 0.1, CHUNK_LEN * 0.55]} />
            <meshBasicMaterial color="#00f0ff" />
          </mesh>
          <mesh position={[-5.95, 4.5, 0]}>
            <boxGeometry args={[0.1, 0.25, CHUNK_LEN * 0.55]} />
            <meshBasicMaterial color="#ff2e93" />
          </mesh>
          <mesh position={[5.95, 4.5, 0]}>
            <boxGeometry args={[0.1, 0.25, CHUNK_LEN * 0.55]} />
            <meshBasicMaterial color="#ff2e93" />
          </mesh>
        </group>
      )}

      {/* City buildings & stylized trees outside platforms */}
      {!isTunnel && (
        <>
          <Building
            position={[-15.5, 0, -9]}
            size={[7.5, 16 + (variant % 3) * 5, 14]}
            color="#1e293b"
            windowColor={variant % 2 === 0 ? '#38bdf8' : '#f472b6'}
          />
          <Building
            position={[-17, 0, 10]}
            size={[8.2, 13 + (variant % 2) * 6, 12]}
            color="#172554"
            windowColor="#fbbf24"
          />
          <Building
            position={[15.8, 0, -7]}
            size={[7.8, 18 + (variant % 3) * 4, 15]}
            color="#1e1b4b"
            windowColor={variant % 2 === 0 ? '#a78bfa' : '#2dd4bf'}
          />
          <Building
            position={[16.5, 0, 11]}
            size={[7.0, 12 + (variant % 3) * 5, 11]}
            color="#1e293b"
            windowColor="#38bdf8"
          />

          <StylizedTree position={[-10.6, 0, -14]} />
          <StylizedTree position={[-10.8, 0, 4]} />
          <StylizedTree position={[10.6, 0, -4]} />
          <StylizedTree position={[10.8, 0, 14]} />
        </>
      )}
    </group>
  );
}

export function Track({ speedRef, isMoving }) {
  const chunkRefs = useRef([]);
  const scrollRef = useRef(0);

  useFrame((_, rawDelta) => {
    if (isMoving) {
      const dt = Math.min(rawDelta, 0.05);
      scrollRef.current = (scrollRef.current + (speedRef.current ?? 18) * dt) % TOTAL_LEN;
    }

    // Mathematically exact modulo positioning guarantees zero seams or gaps
    for (let i = 0; i < NUM_CHUNKS; i += 1) {
      const mesh = chunkRefs.current[i];
      if (!mesh) continue;
      let z = (scrollRef.current + i * CHUNK_LEN) % TOTAL_LEN;
      if (z < 0) z += TOTAL_LEN;
      z -= TOTAL_LEN - CHUNK_LEN; // Range: [-240, +40]
      mesh.position.z = z;
    }
  });

  return (
    <group>
      {/* Permanent continuous base under all chunks so the path can never have a gap */}
      <mesh receiveShadow position={[0, -0.09, -90]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 340]} />
        <meshStandardMaterial color="#111827" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, -0.04, -90]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.4, 340]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>
      {/* Continuous steel rails spanning the entire visible distance */}
      {LANES.map((lx, i) => (
        <group key={`rail-${i}`} position={[lx, 0, -90]}>
          <mesh position={[-0.78, 0.05, 0]}>
            <boxGeometry args={[0.12, 0.1, 340]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.78, 0.05, 0]}>
            <boxGeometry args={[0.12, 0.1, 340]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Continuous left & right raised concrete platforms */}
      <mesh receiveShadow position={[-7.6, 0.41, -90]}>
        <boxGeometry args={[4.2, 0.82, 340]} />
        <meshStandardMaterial color="#27324a" roughness={0.85} />
      </mesh>
      <mesh receiveShadow position={[7.6, 0.41, -90]}>
        <boxGeometry args={[4.2, 0.82, 340]} />
        <meshStandardMaterial color="#27324a" roughness={0.85} />
      </mesh>

      {Array.from({ length: NUM_CHUNKS }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            chunkRefs.current[i] = el;
          }}
          position={[0, 0, i * CHUNK_LEN - (TOTAL_LEN - CHUNK_LEN)]}
        >
          <TrackChunk variant={i} />
        </group>
      ))}
    </group>
  );
}
