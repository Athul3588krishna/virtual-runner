import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function CameraController({ playerRef, speedRef, isPlaying, isMenu, shakeRef }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 5.2, 8.8));
  const lookTarget = useRef(new THREE.Vector3(0, 1.5, -10));
  const timeRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    timeRef.current += dt;

    if (isMenu) {
      // Dynamic heroic orbiting showcase angle for the Main Menu background
      const t = timeRef.current;
      const swayX = Math.sin(t * 0.38) * 3.4;
      const swayY = 4.6 + Math.sin(t * 0.6) * 0.4;
      targetPos.current.set(swayX, swayY, 8.2);
      lookTarget.current.set(0, 1.6, -18);
      camera.position.lerp(targetPos.current, 1 - Math.exp(-3.5 * dt));
      camera.lookAt(lookTarget.current);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 58, 1 - Math.exp(-3 * dt));
      camera.updateProjectionMatrix();
      return;
    }

    const px = playerRef.current?.x ?? 0;
    const py = playerRef.current?.y ?? 0;
    const spd = speedRef.current ?? 18;

    // Slight dynamic FOV expansion with speed for thrilling sense of velocity
    const desiredFov = THREE.MathUtils.clamp(56 + (spd - 18) * 0.42, 56, 70);
    if (Math.abs(camera.fov - desiredFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, 1 - Math.exp(-4 * dt));
      camera.updateProjectionMatrix();
    }

    // Smooth camera shake on collision or shield break
    let shakeX = 0;
    let shakeY = 0;
    if (shakeRef?.current > 0.001) {
      shakeX = (Math.random() - 0.5) * shakeRef.current * 0.85;
      shakeY = (Math.random() - 0.5) * shakeRef.current * 0.65;
      shakeRef.current = Math.max(0, shakeRef.current - dt * 3.2);
    }

    targetPos.current.set(px * 0.72 + shakeX, 5.15 + py * 0.38 + shakeY, 8.6);
    camera.position.lerp(targetPos.current, 1 - Math.exp(-9 * dt));

    lookTarget.current.set(px * 0.48, 1.5 + py * 0.25, -14);
    camera.lookAt(lookTarget.current);

    if (isPlaying) {
      // Subtle banking roll matching lane movement
      const vx = playerRef.current?.vx ?? 0;
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, -vx * 0.004, 1 - Math.exp(-8 * dt));
    }
  });

  return null;
}
