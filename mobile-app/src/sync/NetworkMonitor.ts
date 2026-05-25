// src/sync/NetworkMonitor.ts

import * as Network from 'expo-network';

export type ConnectionCallback = (isConnected: boolean) => void;

/**
 * Singleton service that monitors device network connectivity status
 * to trigger automatic sync queues on reconnection.
 */
export class NetworkMonitor {
  private static instance: NetworkMonitor | null = null;
  private listeners: Set<ConnectionCallback> = new Set();
  private lastKnownState = false;
  private intervalId: NodeJS.Timeout | null = null;

  private constructor() {
    this.startMonitoring();
  }

  public static getInstance(): NetworkMonitor {
    if (!NetworkMonitor.instance) {
      NetworkMonitor.instance = new NetworkMonitor();
    }
    return NetworkMonitor.instance;
  }

  /**
   * Directly queries the network adapter connectivity state.
   */
  public async isConnected(): Promise<boolean> {
    try {
      const state = await Network.getNetworkStateAsync();
      return !!state.isConnected && !!state.isInternetReachable;
    } catch (e) {
      console.warn('NetworkMonitor: failed to check network state:', e);
      return false;
    }
  }

  /**
   * Gets the details of the network adapter interface.
   */
  public async getConnectionType(): Promise<string> {
    try {
      const state = await Network.getNetworkStateAsync();
      return state.type || 'UNKNOWN';
    } catch (e) {
      return 'UNKNOWN';
    }
  }

  public addListener(callback: ConnectionCallback): void {
    this.listeners.add(callback);
    // Immediately emit current state to new listener
    callback(this.lastKnownState);
  }

  public removeListener(callback: ConnectionCallback): void {
    this.listeners.delete(callback);
  }

  private startMonitoring(): void {
    // Check network status every 5 seconds to provide highly responsive reconnect logs
    this.checkStatus();
    this.intervalId = setInterval(() => {
      this.checkStatus();
    }, 5000);
  }

  private async checkStatus(): Promise<void> {
    const state = await this.isConnected();
    if (state !== this.lastKnownState) {
      this.lastKnownState = state;
      console.log(`Network status changed: ${state ? 'ONLINE' : 'OFFLINE'}`);
      this.listeners.forEach(callback => {
        try {
          callback(state);
        } catch (err) {
          console.error('Error executing connection callback:', err);
        }
      });
    }
  }

  public destroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.listeners.clear();
  }
}

export default NetworkMonitor;
