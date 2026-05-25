// src/ai/types.ts

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FaceLandmark {
  x: number;
  y: number;
}

export interface DetectedFace {
  boundingBox: BoundingBox;
  landmarks: {
    leftEye: FaceLandmark;
    rightEye: FaceLandmark;
    noseTip: FaceLandmark;
    mouthLeft: FaceLandmark;
    mouthRight: FaceLandmark;
    leftEar?: FaceLandmark;
    rightEar?: FaceLandmark;
  };
  rollAngle: number;
  yawAngle: number;
  pitchAngle: number;
  confidence: number;
}

export interface FaceEmbedding {
  vector: number[];
  dimension: number;
  modelVersion: string;
  timestamp: number;
}

export type LivenessChallenge = 'blink' | 'turn_left' | 'turn_right' | 'nod' | 'smile';

export interface LivenessResult {
  isLive: boolean;
  score: number;
  challengesPassed: LivenessChallenge[];
  challengesFailed: LivenessChallenge[];
  blinkCount: number;
  eyeAspectRatio: number;
  headPoseVariance: number;
}

export interface SpoofResult {
  isSpoof: boolean;
  score: number;
  textureScore: number;
  flatnessScore: number;
  moireScore: number;
  edgeScore: number;
}

export interface MatchResult {
  isMatch: boolean;
  similarity: number;
  distance: number;
  threshold: number;
  matchedEmployeeId: string | null;
  matchedEmployeeName: string | null;
}

export interface VerificationPipelineResult {
  face: DetectedFace | null;
  embedding: FaceEmbedding | null;
  liveness: LivenessResult;
  spoof: SpoofResult;
  match: MatchResult;
  overallSuccess: boolean;
  overallConfidence: number;
  processingTimeMs: number;
  timestamp: number;
}

export interface AIEngineConfig {
  faceDetectionConfidenceThreshold: number;
  matchSimilarityThreshold: number;
  livenessScoreThreshold: number;
  spoofScoreThreshold: number;
  maxFaceDetectionTimeMs: number;
  embeddingDimension: number;
}

export const DEFAULT_AI_CONFIG: AIEngineConfig = {
  faceDetectionConfidenceThreshold: 0.7,
  matchSimilarityThreshold: 0.65,
  livenessScoreThreshold: 0.6,
  spoofScoreThreshold: 0.5,
  maxFaceDetectionTimeMs: 5000,
  embeddingDimension: 128,
};
