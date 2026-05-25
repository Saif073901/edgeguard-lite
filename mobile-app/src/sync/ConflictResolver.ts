// src/sync/ConflictResolver.ts

export interface ConflictRecord {
  id: string;
  updated_at?: string;
  [key: string]: any;
}

export interface ResolveResult {
  resolvedRecord: any;
  resolution: 'LOCAL_WINS' | 'REMOTE_WINS' | 'MERGED';
}

/**
 * Enterprise sync conflict resolution engine.
 * Implements a strict offline-resilient conflict resolution strategy.
 */
export class ConflictResolver {
  
  /**
   * Resolves conflicts using a strict "Last-Write-Wins" (LWW) strategy based on `updated_at`.
   */
  public static resolve(local: ConflictRecord, remote: ConflictRecord): ResolveResult {
    const localTime = local.updated_at ? new Date(local.updated_at).getTime() : 0;
    const remoteTime = remote.updated_at ? new Date(remote.updated_at).getTime() : 0;

    console.log(`Resolving conflict. Local updated: ${local.updated_at} vs Remote updated: ${remote.updated_at}`);

    if (localTime >= remoteTime) {
      console.log(`Conflict Resolution: LOCAL_WINS for record ${local.id}`);
      return {
        resolvedRecord: local,
        resolution: 'LOCAL_WINS'
      };
    } else {
      console.log(`Conflict Resolution: REMOTE_WINS for record ${remote.id}`);
      return {
        resolvedRecord: remote,
        resolution: 'REMOTE_WINS'
      };
    }
  }

  /**
   * Merge strategies where specific fields can be combined if necessary.
   */
  public static merge(local: ConflictRecord, remote: ConflictRecord): ResolveResult {
    // If we merge, we combine properties but default to the latest timestamp
    const localTime = local.updated_at ? new Date(local.updated_at).getTime() : 0;
    const remoteTime = remote.updated_at ? new Date(remote.updated_at).getTime() : 0;
    
    const merged = {
      ...remote,
      ...local,
      // Retain whichever was modified last
      updated_at: localTime >= remoteTime ? local.updated_at : remote.updated_at
    };

    console.log(`Conflict Resolution: MERGED for record ${local.id}`);
    return {
      resolvedRecord: merged,
      resolution: 'MERGED'
    };
  }
}

export default ConflictResolver;
