// src/ai/EmbeddingMatcher.ts

import { FaceEmbedding, MatchResult } from './types';

/**
 * EmbeddingMatcher - Cosine similarity engine for face embedding comparison.
 * Compares a probe embedding against a gallery of enrolled embeddings
 * to find the best match.
 */
export class EmbeddingMatcher {
  private gallery: Map<
    string,
    { embedding: FaceEmbedding; employeeName: string }
  > = new Map();
  private similarityThreshold: number;

  constructor(similarityThreshold: number = 0.65) {
    this.similarityThreshold = similarityThreshold;
  }

  /**
   * Compute cosine similarity between two embedding vectors.
   * Both vectors should be L2-normalized for this to equal the dot product.
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error(
        `Embedding dimension mismatch: ${a.length} vs ${b.length}`
      );
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (normA * normB);
  }

  /**
   * Compute Euclidean distance between two embeddings.
   */
  euclideanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error(
        `Embedding dimension mismatch: ${a.length} vs ${b.length}`
      );
    }

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += Math.pow(a[i] - b[i], 2);
    }
    return Math.sqrt(sum);
  }

  /**
   * Enroll an employee's face embedding into the gallery.
   */
  enroll(
    employeeId: string,
    employeeName: string,
    embedding: FaceEmbedding
  ): void {
    this.gallery.set(employeeId, { embedding, employeeName });
    console.log(
      `[EmbeddingMatcher] Enrolled: ${employeeName} (${employeeId}), gallery size: ${this.gallery.size}`
    );
  }

  /**
   * Remove an employee from the gallery.
   */
  unenroll(employeeId: string): boolean {
    return this.gallery.delete(employeeId);
  }

  /**
   * Match a probe embedding against the entire gallery.
   * Returns the best match result.
   */
  match(probeEmbedding: FaceEmbedding): MatchResult {
    if (this.gallery.size === 0) {
      return {
        isMatch: false,
        similarity: 0,
        distance: Infinity,
        threshold: this.similarityThreshold,
        matchedEmployeeId: null,
        matchedEmployeeName: null,
      };
    }

    let bestSimilarity = -1;
    let bestDistance = Infinity;
    let bestEmployeeId: string | null = null;
    let bestEmployeeName: string | null = null;

    for (const [employeeId, entry] of this.gallery) {
      const similarity = this.cosineSimilarity(
        probeEmbedding.vector,
        entry.embedding.vector
      );
      const distance = this.euclideanDistance(
        probeEmbedding.vector,
        entry.embedding.vector
      );

      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestDistance = distance;
        bestEmployeeId = employeeId;
        bestEmployeeName = entry.employeeName;
      }
    }

    return {
      isMatch: bestSimilarity >= this.similarityThreshold,
      similarity: bestSimilarity,
      distance: bestDistance,
      threshold: this.similarityThreshold,
      matchedEmployeeId: bestEmployeeId,
      matchedEmployeeName: bestEmployeeName,
    };
  }

  /**
   * Match against a specific employee (1:1 verification).
   */
  verify(
    probeEmbedding: FaceEmbedding,
    employeeId: string
  ): MatchResult {
    const entry = this.gallery.get(employeeId);

    if (!entry) {
      return {
        isMatch: false,
        similarity: 0,
        distance: Infinity,
        threshold: this.similarityThreshold,
        matchedEmployeeId: employeeId,
        matchedEmployeeName: null,
      };
    }

    const similarity = this.cosineSimilarity(
      probeEmbedding.vector,
      entry.embedding.vector
    );
    const distance = this.euclideanDistance(
      probeEmbedding.vector,
      entry.embedding.vector
    );

    return {
      isMatch: similarity >= this.similarityThreshold,
      similarity,
      distance,
      threshold: this.similarityThreshold,
      matchedEmployeeId: employeeId,
      matchedEmployeeName: entry.employeeName,
    };
  }

  /**
   * Get top-N matches sorted by similarity.
   */
  findTopMatches(
    probeEmbedding: FaceEmbedding,
    topN: number = 5
  ): MatchResult[] {
    const results: MatchResult[] = [];

    for (const [employeeId, entry] of this.gallery) {
      const similarity = this.cosineSimilarity(
        probeEmbedding.vector,
        entry.embedding.vector
      );
      const distance = this.euclideanDistance(
        probeEmbedding.vector,
        entry.embedding.vector
      );

      results.push({
        isMatch: similarity >= this.similarityThreshold,
        similarity,
        distance,
        threshold: this.similarityThreshold,
        matchedEmployeeId: employeeId,
        matchedEmployeeName: entry.employeeName,
      });
    }

    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topN);
  }

  setThreshold(threshold: number): void {
    this.similarityThreshold = Math.max(0.1, Math.min(1.0, threshold));
  }

  getGallerySize(): number {
    return this.gallery.size;
  }

  clearGallery(): void {
    this.gallery.clear();
  }
}

export const embeddingMatcher = new EmbeddingMatcher();
