// App.tsx

import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { DatabaseManager } from './src/database/DatabaseManager';
import { SyncManager } from './src/sync/SyncManager';

export default function App() {
  
  useEffect(() => {
    // Initialize secure SQLite schemas and sync managers on startup
    async function initServices() {
      try {
        const db = DatabaseManager.getInstance();
        await db.initialize();
        
        // Start background synchronization loops (interval: every 15 minutes)
        const sync = SyncManager.getInstance();
        sync.startAutoSync(15);
        
        console.log('EdgeGuard Lite: Startup services successfully initialized.');
      } catch (err) {
        console.error('EdgeGuard Lite: Error during engine startup initialization:', err);
      }
    }
    
    initServices();
    
    return () => {
      // Clean up auto sync timing loop when app closes
      const sync = SyncManager.getInstance();
      sync.stopAutoSync();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
