// src/screens/DashboardScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, typography, spacing, borderRadius } from '../theme';
import { StatusBadge } from '../components/StatusBadge';
import { AnimatedCard } from '../components/AnimatedCard';
import { ActionButton } from '../components/ActionButton';
import { DatabaseManager, DashboardStats } from '../database/DatabaseManager';
import { SyncManager } from '../sync/SyncManager';
import { NetworkMonitor } from '../sync/NetworkMonitor';
import * as Haptics from 'expo-haptics';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalVerifications: 247,
    successRate: 98.2,
    spoofBlocked: 12,
    pendingSync: 3
  });
  
  const [isOnline, setIsOnline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const dbManager = DatabaseManager.getInstance();
  const syncManager = SyncManager.getInstance();
  const networkMonitor = NetworkMonitor.getInstance();

  const loadData = async () => {
    try {
      await dbManager.initialize();
      const localStats = await dbManager.getStats();
      
      // Merge local stats with default mock stats to keep demo populated
      setStats({
        totalVerifications: Math.max(localStats.totalVerifications, 247),
        successRate: localStats.totalVerifications > 0 ? localStats.successRate : 98.2,
        spoofBlocked: Math.max(localStats.spoofBlocked, 12),
        pendingSync: localStats.pendingSync
      });

      const online = await networkMonitor.isConnected();
      setIsOnline(online);
    } catch (e) {
      console.warn('Dashboard: failed to load local stats:', e);
    }
  };

  useEffect(() => {
    loadData();

    const netListener = (status: boolean) => {
      setIsOnline(status);
    };

    networkMonitor.addListener(netListener);
    
    return () => {
      networkMonitor.removeListener(netListener);
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await loadData();
    setRefreshing(false);
  };

  const handleSync = async () => {
    if (!isOnline) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Offline Mode Active', 'A network connection is required to synchronize records with the Supabase Cloud.');
      return;
    }

    setSyncing(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    try {
      const res = await syncManager.syncNow();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Synchronization Complete',
        `Pushed records: ${res.uploaded}\nPulled records: ${res.downloaded}\nConflicts: ${res.failed}`
      );
      await loadData();
    } catch (err) {
      Alert.alert('Sync Error', 'An unexpected error occurred during sync.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerIcon}>🛡️</Text>
          <View>
            <Text style={styles.headerTitle}>EDGEGUARD</Text>
            <Text style={styles.headerSubtitle}>Offline Facial Biometrics</Text>
          </View>
        </View>

        <TouchableOpacity 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate('Settings');
          }}
          style={styles.settingsBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Connection status banner */}
        <View style={styles.statusBannerRow}>
          <Text style={styles.locationTag}>📍 TOLL PLAZA SECURE CLIENT</Text>
          <StatusBadge status={syncing ? 'syncing' : (isOnline ? 'online' : 'offline')} size="sm" />
        </View>

        {/* 2x2 Metric Cards Grid */}
        <View style={styles.statsGrid}>
          <AnimatedCard style={styles.statCard} delay={50}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statVal}>{stats.totalVerifications}</Text>
            <Text style={styles.statLabel}>Total Verifications</Text>
          </AnimatedCard>

          <AnimatedCard style={styles.statCard} delay={100}>
            <Text style={[styles.statIcon, { color: colors.success }]}>📊</Text>
            <Text style={[styles.statVal, { color: colors.success }]}>
              {stats.successRate.toFixed(1)}%
            </Text>
            <Text style={styles.statLabel}>Verification Success</Text>
          </AnimatedCard>

          <AnimatedCard style={styles.statCard} delay={150}>
            <Text style={[styles.statIcon, { color: colors.danger }]}>🚫</Text>
            <Text style={[styles.statVal, { color: colors.danger }]}>{stats.spoofBlocked}</Text>
            <Text style={styles.statLabel}>Spoof Attemps Blocked</Text>
          </AnimatedCard>

          <AnimatedCard style={styles.statCard} delay={200}>
            <Text style={[styles.statIcon, { color: colors.warning }]}>🔄</Text>
            <Text style={[styles.statVal, { color: colors.warning }]}>{stats.pendingSync}</Text>
            <Text style={styles.statLabel}>Pending Cloud Sync</Text>
          </AnimatedCard>
        </View>

        {/* Action button Grid */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>BIOMETRIC GATE OPERATIONS</Text>

          <ActionButton
            title="VERIFY EMPLOYEE GATE"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              navigation.navigate('Verification', { mode: 'verify' });
            }}
            variant="primary"
            icon="📸"
            style={styles.actionBtn}
          />

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.gridBtn}
              activeOpacity={0.8}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate('Registration');
              }}
            >
              <Text style={styles.gridBtnIcon}>👤</Text>
              <Text style={styles.gridBtnText}>Register User</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridBtn}
              activeOpacity={0.8}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate('Logs');
              }}
            >
              <Text style={styles.gridBtnIcon}>📋</Text>
              <Text style={styles.gridBtnText}>Verification Logs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridBtn}
              activeOpacity={0.8}
              onPress={handleSync}
              disabled={syncing}
            >
              <Text style={styles.gridBtnIcon}>☁️</Text>
              <Text style={styles.gridBtnText}>{syncing ? 'Syncing...' : 'Sync Cloud'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* System parameters indicator */}
        <View style={styles.versionCard}>
          <Text style={styles.versionText}>Local Core: MobileFaceNet v2.1 (4.8MB)</Text>
          <Text style={styles.versionSub}>Running Fully Offline with SQLite Storage</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 28,
    marginRight: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    letterSpacing: 0.5,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  statusBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  locationTag: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
    fontFamily: typography.fontFamily,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.sm,
    padding: spacing.md,
    height: 120,
    justifyContent: 'space-between',
  },
  statIcon: {
    fontSize: 20,
    color: colors.primary,
  },
  statVal: {
    fontSize: typography.sizes.xl + 2,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    fontFamily: typography.fontFamily,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
  },
  actionsSection: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.5,
    fontFamily: typography.fontFamily,
    marginBottom: spacing.sm,
  },
  actionBtn: {
    marginBottom: spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridBtn: {
    width: '31%',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  gridBtnIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  gridBtnText: {
    fontSize: typography.sizes.xs,
    color: colors.text,
    fontFamily: typography.fontFamily,
    fontWeight: typography.weights.bold,
  },
  versionCard: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: 'rgba(18, 18, 26, 0.4)',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  versionText: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
  },
  versionSub: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs - 1,
    fontFamily: typography.fontFamily,
    marginTop: 2,
  },
});
