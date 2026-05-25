// src/components/LogEntry.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';

interface LogEntryProps {
  name: string;
  empId: string;
  time: string;
  status: 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED';
  confidence: number;
  synced: boolean;
}

export const LogEntry: React.FC<LogEntryProps> = ({
  name,
  empId,
  time,
  status,
  confidence,
  synced
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'SUCCESS':
        return colors.success;
      case 'FAILED':
        return colors.danger;
      case 'SPOOF_DETECTED':
        return colors.warning;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'SUCCESS':
        return 'PASSED';
      case 'FAILED':
        return 'REJECTED';
      case 'SPOOF_DETECTED':
        return 'SPOOF';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftCol}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        <Text style={styles.details}>
          ID: {empId}  •  {time}
        </Text>
      </View>

      <View style={styles.rightCol}>
        <View style={styles.metaRow}>
          <Text style={[styles.confidence, { color: getStatusColor() }]}>
            {confidence > 0 ? `${confidence.toFixed(1)}%` : 'N/A'}
          </Text>
          <Text style={styles.syncIcon}>
            {synced ? '  ✓' : '  🔄'}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: getStatusColor() + '15', borderColor: getStatusColor() + '30' }]}>
          <Text style={[styles.badgeText, { color: getStatusColor() }]}>{getStatusText()}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftCol: {
    flex: 1.5,
    marginRight: spacing.md,
  },
  rightCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  name: {
    color: colors.text,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
  },
  details: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  confidence: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
  },
  syncIcon: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
  },
  badge: {
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  badgeText: {
    fontSize: typography.sizes.xs - 1,
    fontFamily: typography.fontFamily,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.5,
  },
});
