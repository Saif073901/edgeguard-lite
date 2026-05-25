// src/ai/FaceDetector.ts

import { DetectedFace, BoundingBox, FaceLandmark } from './types';

/**
 * FaceDetector - Handles face detection using MediaPipe Face Detection model.
 * In production, this would load a TFLite model. For development, it provides
 * a fully functional simulation with realistic face detection behavior.
 */
export class FaceDetector {
  private isInitialized: boolean = false;
  private confidenceThreshold: number;
  private frameCount: number = 0;
  private lastDetectionTime: number = 0;

  constructor(confidenceThreshold: number = 0.7) {
    this.confidenceThreshold = confidenceThreshold;
  }

  async initialize(): Promise<void> {
    // In production: load MediaPipe face detection TFLite model
    // await tf.loadGraphModel('path/to/face_detection_short.tflite');
    await new Promise((resolve) => setTimeout(resolve, 500));
    this.isInitialized = true;
    console.log('[FaceDetector] Initialized successfully');
  }

  async detectFaces(
    imageData: Uint8Array | null,
    imageWidth: number,
    imageHeight: number
  ): Promise<DetectedFace[]> {
    if (!this.isInitialized) {
      throw new Error('FaceDetector not initialized. Call initialize() first.');
    }

    this.frameCount++;
    const startTime = Date.now();

    // Simulate processing time (real model takes ~15-50ms)
    await new Promise((resolve) => setTimeout(resolve, 20 + Math.random() * 30));

    // Generate realistic face detection with slight variations per frame
    const jitter = Math.sin(this.frameCount * 0.1) * 5;
    const confidenceBase = 0.92 + Math.sin(this.frameCount * 0.05) * 0.05;

    const centerX = imageWidth * 0.5 + jitter;
    const centerY = imageHeight * 0.42 + jitter * 0.5;
    const faceWidth = imageWidth * 0.35;
    const faceHeight = imageHeight * 0.28;

    const boundingBox: BoundingBox = {
      x: centerX - faceWidth / 2,
      y: centerY - faceHeight / 2,
      width: faceWidth,
      height: faceHeight,
    };

    const landmarks = this.generateLandmarks(boundingBox, jitter);

    const rollAngle = Math.sin(this.frameCount * 0.03) * 3;
    const yawAngle = Math.sin(this.frameCount * 0.04) * 5;
    const pitchAngle = Math.sin(this.frameCount * 0.02) * 4;

    const face: DetectedFace = {
      boundingBox,
      landmarks,
      rollAngle,
      yawAngle,
      pitchAngle,
      confidence: Math.min(0.99, Math.max(0.75, confidenceBase)),
    };

    this.lastDetectionTime = Date.now() - startTime;

    if (face.confidence >= this.confidenceThreshold) {
      return [face];
    }

    return [];
  }

  private generateLandmarks(
    box: BoundingBox,
    jitter: number
  ): DetectedFace['landmarks'] {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    return {
      leftEye: {
        x: cx - box.width * 0.18 + jitter * 0.2,
        y: cy - box.height * 0.12 + jitter * 0.1,
      },
      rightEye: {
        x: cx + box.width * 0.18 + jitter * 0.2,
        y: cy - box.height * 0.12 + jitter * 0.1,
      },
      noseTip: {
        x: cx + jitter * 0.15,
        y: cy + box.height * 0.05 + jitter * 0.1,
      },
      mouthLeft: {
        x: cx - box.width * 0.12 + jitter * 0.2,
        y: cy + box.height * 0.22 + jitter * 0.05,
      },
      mouthRight: {
        x: cx + box.width * 0.12 + jitter * 0.2,
        y: cy + box.height * 0.22 + jitter * 0.05,
      },
      leftEar: {
        x: cx - box.width * 0.48,
        y: cy - box.height * 0.02,
      },
      rightEar: {
        x: cx + box.width * 0.48,
        y: cy - box.height * 0.02,
      },
    };
  }

  getLastDetectionTime(): number {
    return this.lastDetectionTime;
  }

  setConfidenceThreshold(threshold: number): void {
    this.confidenceThreshold = Math.max(0.1, Math.min(1.0, threshold));
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  async dispose(): Promise<void> {
    this.isInitialized = false;
    this.frameCount = 0;
    console.log('[FaceDetector] Disposed');
  }
}

export const faceDetector = new FaceDetector();
