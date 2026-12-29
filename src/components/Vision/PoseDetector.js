import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

class HandDetectorService {
  constructor() {
    this.landmarker = null;
    this.initializing = null;
    this.lastTimestamp = -1;
  }

  async init() {
    if (this.landmarker) return this.landmarker;
    if (this.initializing) return this.initializing;

    this.initializing = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

      try {
        this.landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch (gpuError) {
        console.warn('[HandDetector] GPU delegate unavailable, falling back to CPU:', gpuError);
        this.landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }

      return this.landmarker;
    })();

    try {
      return await this.initializing;
    } catch (err) {
      this.initializing = null;
      throw err;
    }
  }

  detect(videoEl, timestampMs) {
    if (!this.landmarker || !videoEl || videoEl.readyState < 2) return null;

    const ts = Math.max(timestampMs, this.lastTimestamp + 1);
    this.lastTimestamp = ts;

    try {
      const result = this.landmarker.detectForVideo(videoEl, ts);
      if (result && result.landmarks && result.landmarks.length > 0) {
        const score = result.handednesses?.[0]?.[0]?.score ?? 0.92;
        return { landmarks: result.landmarks[0], score };
      }
      return null;
    } catch (err) {
      console.warn('[HandDetector] Frame detection error:', err);
      return null;
    }
  }

  dispose() {
    if (this.landmarker) {
      this.landmarker.close();
      this.landmarker = null;
    }
    this.initializing = null;
  }
}

export const poseDetector = new HandDetectorService();
