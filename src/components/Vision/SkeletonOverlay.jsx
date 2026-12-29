import React, { useEffect, useRef } from 'react';
import { HAND, SKELETON_CONNECTIONS } from '../../utils/gestureUtils';
import { GESTURES } from '../../utils/constants';
import { useGameStore } from '../../store/gameStore';

const GESTURE_COLORS = {
  [GESTURES.IDLE]: '#00f0ff',
  [GESTURES.LEAN_LEFT]: '#ff2e93',
  [GESTURES.LEAN_RIGHT]: '#ff2e93',
  [GESTURES.JUMP]: '#00e676',
  [GESTURES.SLIDE]: '#ffb800',
};

export function SkeletonOverlay({ landmarksRef, gestureRef, width, height, mirror = true, visible = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const zoneMargin = useGameStore.getState().settings.leanThreshold ?? 0.14;
        const leftX = (0.5 - zoneMargin) * canvas.width;
        const rightX = (0.5 + zoneMargin) * canvas.width;

        // Draw subtle 3-lane guide lines (L | C | R)
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(leftX, 0);
        ctx.lineTo(leftX, canvas.height);
        ctx.moveTo(rightX, 0);
        ctx.lineTo(rightX, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        // Lane letters
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('L', leftX * 0.5, canvas.height - 10);
        ctx.fillText('C', canvas.width * 0.5, canvas.height - 10);
        ctx.fillText('R', rightX + (canvas.width - rightX) * 0.5, canvas.height - 10);
        ctx.restore();

        const lm = landmarksRef?.current;
        if (visible && lm && lm.length >= 21) {
          const gesture = gestureRef?.current ?? GESTURES.IDLE;
          const color = GESTURE_COLORS[gesture] ?? '#00f0ff';

          ctx.save();
          if (mirror) {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }

          // Draw hand bones
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;

          for (const [startIdx, endIdx] of SKELETON_CONNECTIONS) {
            const a = lm[startIdx];
            const b = lm[endIdx];
            if (!a || !b) continue;
            ctx.beginPath();
            ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
            ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
            ctx.stroke();
          }

          // Draw 21 joints
          const tips = new Set([
            HAND.THUMB_TIP,
            HAND.INDEX_TIP,
            HAND.MIDDLE_TIP,
            HAND.RING_TIP,
            HAND.PINKY_TIP,
          ]);

          ctx.shadowBlur = 8;
          for (let idx = 0; idx < lm.length; idx += 1) {
            const p = lm[idx];
            if (!p) continue;
            const isTip = tips.has(idx);
            ctx.beginPath();
            ctx.fillStyle = isTip ? '#ffffff' : color;
            ctx.arc(p.x * canvas.width, p.y * canvas.height, isTip ? 4.8 : 3.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [landmarksRef, gestureRef, mirror, visible]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
