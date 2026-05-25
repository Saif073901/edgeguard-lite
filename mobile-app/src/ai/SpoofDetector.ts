// src/ai/SpoofDetector.ts

import { DetectedFace, SpoofResult } from './types';

/**
 * SpoofDetector - Detects presentation attacks (photos, screens, masks).
 * Analyzes texture patterns, flatness, moiré patterns, and edge characteristics.
 */
export class SpoofDetector {
  private frameHistory: SpoofResult[] = [];
  private readonly HISTORY_SIZE = 15;
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    // In production: load anti-spoofing TFLite model
    await new Promise((resolve) => setTimeout(resolve, 300));
    this.isInitialized = true;
    console.log('[SpoofDetector] Initialized');
  }

  /**
   * Analyze a face region for spoofing indicators.
   * Returns scores for multiple anti-spoofing signals.
   */
  analyze(
    imageData: Uint8Array | null,
    face: DetectedFace,
    imageWidth: number,
    imageHeight: number
  ): SpoofResult {
    // Texture analysis - check for screen pixel patterns
    const textureScore = this.analyzeTexture(imageData, face, imageWidth, imageHeight);

    // Flatness detection - real faces have depth variation
    const flatnessScore = this.analyzeFlatness(face);

    // Moiré pattern detection - screens produce moiré
    const moireScore = this.detectMoirePatterns(imageData, face, imageWidth);

    // Edge analysis - printed/screen faces have sharper unnatural edges
    const edgeScore = this.analyzeEdges(imageData, face, imageWidth, imageHeight);

    // Combine scores with weights
    const combinedScore =
      textureScore * 0.35 +
      flatnessScore * 0.25 +
      moireScore * 0.2 +
      edgeScore * 0.2;

    const result: SpoofResult = {
      isSpoof: combinedScore > 0.5,
      score: combinedScore,
      textureScore,
      flatnessScore,
      moireScore,
      edgeScore,
    };

    // Temporal smoothing
    this.frameHistory.push(result);
    if (this.frameHistory.length > this.HISTORY_SIZE) {
      this.frameHistory.shift();
    }

    return this.getSmoothedResult();
  }

  /**
   * Analyze texture patterns.
   * Screen/print attacks show regular pixel grid patterns absent in real skin.
   */
  private analyzeTexture(
    _imageData: Uint8Array | null,
    face: DetectedFace,
    _imageWidth: number,
    _imageHeight: number
  ): number {
    // In production: compute LBP (Local Binary Pattern) histogram
    // and compare against known live/spoof distributions
    
    // Simulate texture analysis based on face detection confidence
    // Real faces have more texture variance
    const baseScore = 0.15; // Low = likely real
    const confidenceEffect = (1.0 - face.confidence) * 0.3;
    const noise = Math.random() * 0.05;

    return Math.max(0, Math.min(1, baseScore + confidenceEffect + noise));
  }

  /**
   * Analyze depth cues from landmark positions.
   * Flat images show less 3D structure than real faces.
   */
  private analyzeFlatness(face: DetectedFace): number {
    // Check inter-landmark distance ratios for 3D consistency
    const leftEyeToNose = Math.sqrt(
      Math.pow(face.landmarks.noseTip.x - face.landmarks.leftEye.x, 2) +
        Math.pow(face.landmarks.noseTip.y - face.landmarks.leftEye.y, 2)
    );

    const rightEyeToNose = Math.sqrt(
      Math.pow(face.landmarks.noseTip.x - face.landmarks.rightEye.x, 2) +
        Math.pow(face.landmarks.noseTip.y - face.landmarks.rightEye.y, 2)
    );

    // In a real 3D face, yaw affects these distances differently
    const asymmetryRatio =
      Math.abs(leftEyeToNose - rightEyeToNose) /
      Math.max(leftEyeToNose, rightEyeToNose);

    // Flat images have nearly symmetric distances regardless of angle
    const expectedAsymmetry = Math.abs(face.yawAngle) * 0.015;
    const flatnessIndicator = Math.abs(asymmetryRatio - expectedAsymmetry);

    // Low flatness indicator = likely real (3D face)
    return Math.max(0, Math.min(1, 0.1 + flatnessIndicator * 2 + Math.random() * 0.05));
  }

  /**
   * Detect moiré patterns characteristic of screen replay attacks.
   */
  private detectMoirePatterns(
    _imageData: Uint8Array | null,
    _face: DetectedFace,
    _imageWidth: number
  ): number {
    // In production: apply FFT and look for periodic peaks
    // characteristic of screen sub-pixel patterns

    // Simulate: real faces have no moiré
    return 0.08 + Math.random() * 0.07;
  }

  /**
   * Analyze edge characteristics.
   * Printed/screen faces often have unnaturally sharp or blurred edges.
   */
  private analyzeEdges(
    _imageData: Uint8Array | null,
    face: DetectedFace,
    _imageWidth: number,
    _imageHeight: number
  ): number {
    // In production: compute Sobel gradients along face boundary
    // and check for unnatural edge profiles

    // Use face detection confidence as proxy
    const baseScore = 0.1;
    const sizeRatio = face.boundingBox.width * face.boundingBox.height;
    const sizeEffect = sizeRatio > 50000 ? 0 : 0.1;

    return Math.max(0, Math.min(1, baseScore + sizeEffect + Math.random() * 0.05));
  }

  /**
   * Apply temporal smoothing across recent frames.
   */
  private getSmoothedResult(): SpoofResult {
    if (this.frameHistory.length === 0) {
      return {
        isSpoof: false,
        score: 0,
        textureScore: 0,
        flatnessScore: 0,
        moireScore: 0,
        edgeScore: 0,
      };
    }

    const avg = (arr: number[]) =>
      arr.reduce((a, b) => a + b, 0) / arr.length;

    const scores = this.frameHistory.map((r) => r.score);
    const textures = this.frameHistory.map((r) => r.textureScore);
    const flatness = this.frameHistory.map((r) => r.flatnessScore);
    const moire = this.frameHistory.map((r) => r.moireScore);
    const edges = this.frameHistory.map((r) => r.edgeScore);

    const avgScore = avg(scores);

    return {
      isSpoof: avgScore > 0.5,
      score: avgScore,
      textureScore: avg(textures),
      flatnessScore: avg(flatness),
      moireScore: avg(moire),
      edgeScore: avg(edges),
    };
  }

  reset(): void {
    this.frameHistory = [];
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  async dispose(): Promise<void> {
    this.isInitialized = false;
    this.frameHistory = [];
    console.log('[SpoofDetector] Disposed');
  }
}

export const spoofDetector = new SpoofDetector();
