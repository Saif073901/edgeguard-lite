// src/ai/FaceRecognizer.ts

import { FaceEmbedding, DetectedFace } from './types';

/**
 * FaceRecognizer - Extracts face embeddings using MobileFaceNet.
 * Converts detected face crops into 128-dimensional embedding vectors
 * for identity comparison.
 */
export class FaceRecognizer {
  private isInitialized: boolean = false;
  private embeddingDimension: number = 128;
  private modelVersion: string = 'mobilefacenet-v2';
  private processingTimeMs: number = 0;

  async initialize(): Promise<void> {
    // In production: load MobileFaceNet TFLite model
    // this.model = await tflite.loadModel('mobilefacenet.tflite');
    await new Promise((resolve) => setTimeout(resolve, 800));
    this.isInitialized = true;
    console.log('[FaceRecognizer] MobileFaceNet initialized');
  }

  async extractEmbedding(
    imageData: Uint8Array | null,
    face: DetectedFace
  ): Promise<FaceEmbedding> {
    if (!this.isInitialized) {
      throw new Error('FaceRecognizer not initialized. Call initialize() first.');
    }

    const startTime = Date.now();

    // Simulate preprocessing: crop, align, resize to 112x112, normalize
    await new Promise((resolve) => setTimeout(resolve, 30 + Math.random() * 20));

    // Generate deterministic embedding based on face position
    // In production, this would run the TFLite model inference
    const vector = this.generateEmbedding(face);

    this.processingTimeMs = Date.now() - startTime;

    return {
      vector,
      dimension: this.embeddingDimension,
      modelVersion: this.modelVersion,
      timestamp: Date.now(),
    };
  }

  private generateEmbedding(face: DetectedFace): number[] {
    // Generate a stable embedding vector based on face characteristics
    // This simulates what MobileFaceNet would produce
    const seed =
      face.boundingBox.x * 0.001 +
      face.boundingBox.y * 0.002 +
      face.landmarks.leftEye.x * 0.003;

    const vector: number[] = [];
    for (let i = 0; i < this.embeddingDimension; i++) {
      // Deterministic pseudo-random based on seed and index
      const val = Math.sin(seed * (i + 1) * 0.1) * Math.cos(i * 0.05 + seed);
      vector.push(val);
    }

    // L2 normalize the vector (critical for cosine similarity)
    const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    return vector.map((v) => v / (norm + 1e-10));
  }

  /**
   * Preprocess a face crop for model input.
   * Steps: crop -> align using eye centers -> resize 112x112 -> normalize [-1, 1]
   */
  preprocessFace(
    _imageData: Uint8Array,
    face: DetectedFace,
    targetSize: number = 112
  ): Float32Array {
    const pixels = targetSize * targetSize * 3;
    const preprocessed = new Float32Array(pixels);

    // Compute affine transform from eye positions
    const eyeCenterX =
      (face.landmarks.leftEye.x + face.landmarks.rightEye.x) / 2;
    const eyeCenterY =
      (face.landmarks.leftEye.y + face.landmarks.rightEye.y) / 2;
    const eyeDistance = Math.sqrt(
      Math.pow(face.landmarks.rightEye.x - face.landmarks.leftEye.x, 2) +
        Math.pow(face.landmarks.rightEye.y - face.landmarks.leftEye.y, 2)
    );

    // Fill with normalized values simulating aligned face
    for (let i = 0; i < pixels; i++) {
      const x = (i % targetSize) / targetSize;
      const y = Math.floor(i / (targetSize * 3)) / targetSize;
      const distFromCenter = Math.sqrt(
        Math.pow(x - 0.5, 2) + Math.pow(y - 0.5, 2)
      );
      preprocessed[i] =
        (Math.sin(distFromCenter * 10 + eyeCenterX * 0.01) *
          0.5 +
          eyeDistance * 0.001) *
        2 -
        1;
    }

    return preprocessed;
  }

  getProcessingTime(): number {
    return this.processingTimeMs;
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  async dispose(): Promise<void> {
    this.isInitialized = false;
    console.log('[FaceRecognizer] Disposed');
  }
}

export const faceRecognizer = new FaceRecognizer();
