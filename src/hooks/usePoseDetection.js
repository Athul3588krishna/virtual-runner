import { useCallback, useEffect, useRef } from 'react';
import { poseDetector } from '../components/Vision/PoseDetector';
import { GestureRecognizer } from '../components/Vision/GestureRecognizer';
import { useGameStore } from '../store/gameStore';
import { GESTURES } from '../utils/constants';

/**
 * Decoupled Computer Vision hook.
 * Manages webcam getUserMedia lifecycle, MediaPipe Pose Landmarker inference,
 * and emits discrete gesture actions without causing unnecessary React re-renders.
 */
export function usePoseDetection({ onGestureTrigger }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognizerRef = useRef(new GestureRecognizer());
  const landmarksRef = useRef(null);
  const gestureRef = useRef(GESTURES.IDLE);
  const rafRef = useRef(null);
  const lastUiSyncRef = useRef(0);
  const activeRef = useRef(false);
  const onGestureRef = useRef(onGestureTrigger);

  useEffect(() => {
    onGestureRef.current = onGestureTrigger;
  }, [onGestureTrigger]);

  const stopCamera = useCallback(() => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    landmarksRef.current = null;
    gestureRef.current = GESTURES.IDLE;
  }, []);

  const runLoop = useCallback(() => {
    let lastInferenceMs = 0;
    const minIntervalMs = 30; // ~33 Hz CV inference keeps 60 FPS WebGL silky smooth

    const tick = (now) => {
      if (!activeRef.current) return;

      const video = videoRef.current;
      if (video && video.readyState >= 2 && now - lastInferenceMs >= minIntervalMs) {
        lastInferenceMs = now;
        const detection = poseDetector.detect(video, now);
        const settings = useGameStore.getState().settings;

        const result = recognizerRef.current.process(detection, settings, now);
        landmarksRef.current = result.landmarks;
        gestureRef.current = result.gesture;

        // Pass direct hand lane target + discrete action trigger (jump / slide)
        if (onGestureRef.current && (result.triggered || result.targetLane !== null)) {
          onGestureRef.current(result.triggered, result.targetLane);
        }

        if (result.triggered) {
          useGameStore.getState().recordGestureTrigger(result.triggered);
        }

        // Throttle React UI state updates to ~10 Hz to avoid render overhead
        if (now - lastUiSyncRef.current > 95) {
          lastUiSyncRef.current = now;
          useGameStore.getState().setVisionMetrics({
            bodyDetected: result.bodyDetected,
            fullBodyVisible: result.fullBodyVisible,
            trackingConfidence: result.confidence,
            currentGesture: result.gesture,
            gestureDebug: result.debug,
          });
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startCamera = useCallback(async () => {
    const store = useGameStore.getState();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      store.setCameraState(
        'error',
        'Webcam API is not supported in this browser. Please use a modern browser over HTTPS or localhost.'
      );
      return false;
    }

    if (streamRef.current && activeRef.current) {
      return true;
    }

    store.setCameraState('requesting', null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      store.setCameraState('ready', null);
      activeRef.current = true;

      // Load MediaPipe Pose Landmarker in background
      store.setModelState('loading', null);
      try {
        await poseDetector.init();
        store.setModelState('ready', null);
      } catch (modelErr) {
        console.error('[usePoseDetection] Model load failed:', modelErr);
        store.setModelState(
          'error',
          'Could not load MediaPipe Pose model. Check your internet connection and retry.'
        );
        return false;
      }

      runLoop();
      return true;
    } catch (err) {
      let msg = 'Unable to access webcam. Please check camera permissions and try again.';
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        msg = 'Camera permission was denied. Allow webcam access in your browser address bar and retry.';
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        msg = 'No webcam detected. Connect a camera and try again.';
      } else if (err?.name === 'NotReadableError') {
        msg = 'Webcam is currently in use by another application. Close it and retry.';
      }
      store.setCameraState('error', msg);
      return false;
    }
  }, [runLoop]);

  const recalibrate = useCallback(() => {
    recognizerRef.current.calibrateNeutral();
  }, []);

  // Re-attach active stream if video element remounts (e.g. toggling preview visibility)
  const attachVideoElement = useCallback((el) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
      el.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    streamRef,
    attachVideoElement,
    landmarksRef,
    gestureRef,
    startCamera,
    stopCamera,
    recalibrate,
  };
}
