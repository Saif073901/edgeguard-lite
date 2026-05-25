// src/screens/VerificationScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, typography, spacing, borderRadius } from '../theme';
import { ScanOverlay } from '../components/ScanOverlay';
import { AIBrackets } from '../components/AIBrackets';
import { ConfidenceMeter } from '../components/ConfidenceMeter';
import { ChallengePrompt } from '../components/ChallengePrompt';
import { DatabaseManager } from '../database/DatabaseManager';
import { getDeviceId } from '../security/SecureStorage';
import * as Haptics from 'expo-haptics';
import { CameraView, useCameraPermissions } from 'expo-camera';

type Props = NativeStackScreenProps<RootStackParamList, 'Verification'>;

type ScanStatus = 'IDLE' | 'SCANNING' | 'PROCESSING' | 'LIVENESS_CHECK' | 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED';

export const VerificationScreen: React.FC<Props> = ({ navigation, route }) => {
  const [status, setStatus] = useState<ScanStatus>('IDLE');
  const [detected, setDetected] = useState(false);
  const [challenge, setChallenge] = useState<'blink' | 'turn_left' | 'turn_right' | 'nod' | 'smile'>('blink');
  const [confidence, setConfidence] = useState(0);
  const [livenessScore, setLivenessScore] = useState(0);
  const [processingTime, setProcessingTime] = useState('0.00s');
  const [employeeInfo, setEmployeeInfo] = useState({
    name: 'Rajesh Kumar',
    empId: 'NHAI-2024-0847',
    dept: 'Highway Operations',
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const dbManager = DatabaseManager.getInstance();
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => {
    // Start automated demo progression when entering the screen
    startDemoPipeline();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startDemoPipeline = () => {
    setStatus('IDLE');
    setDetected(false);
    setConfidence(0);
    setLivenessScore(0);
    setProcessingTime('0.00s');

    // 1. Initial State (1s): Position face in frame
    timerRef.current = setTimeout(() => {
      setStatus('SCANNING');
      setDetected(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // 2. Scanning (2s): Scan line sweeping
      timerRef.current = setTimeout(() => {
        setStatus('PROCESSING');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        // 3. Processing (1.2s): AI Inference simulation
        timerRef.current = setTimeout(() => {
          setStatus('LIVENESS_CHECK');
          setChallenge('blink');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

          // 4. Liveness Challenge (2s): Blink eyes
          timerRef.current = setTimeout(() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            
            // Randomly succeed or fail/spoof for demonstration purposes
            const demoRandomizer = Math.random();
            
            if (demoRandomizer < 0.7) {
              // 70% Match Success
              saveLog('SUCCESS', 97.3, 0.95, 'LOW');
            } else if (demoRandomizer < 0.85) {
              // 15% Spoof Attack Detected
              saveLog('SPOOF_DETECTED', 0, 0.12, 'HIGH');
            } else {
              // 15% Face Match Failed
              saveLog('FAILED', 23.4, 0.88, 'LOW');
            }
          }, 2000);
        }, 1200);
      }, 2000);
    }, 1000);
  };

  const saveLog = async (
    resultState: 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED',
    confScore: number,
    liveScore: number,
    spRisk: 'LOW' | 'MEDIUM' | 'HIGH'
  ) => {
    setStatus(resultState);
    setConfidence(confScore);
    setLivenessScore(liveScore * 100);
    setProcessingTime((0.28 + Math.random() * 0.15).toFixed(2) + 's');

    const devId = await getDeviceId();

    if (resultState === 'SUCCESS') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Save local verification log into SQLite
      await dbManager.insertVerificationLog({
        id: `VL-${Date.now()}`,
        user_id: 'USR-2024-001',
        employee_id: employeeInfo.empId,
        match_confidence: confScore,
        liveness_passed: 1,
        spoof_risk: spRisk,
        result: 'SUCCESS',
        device_id: devId,
        synced: 0
      });
    } else if (resultState === 'SPOOF_DETECTED') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      await dbManager.insertVerificationLog({
        id: `VL-${Date.now()}`,
        user_id: null,
        employee_id: 'UNKNOWN',
        match_confidence: 0,
        liveness_passed: 0,
        spoof_risk: 'HIGH',
        result: 'SPOOF_DETECTED',
        device_id: devId,
        synced: 0
      });

      await dbManager.insertSpoofAttempt({
        id: `SA-${Date.now()}`,
        spoof_type: 'PHOTO_ATTACK',
        confidence: 94.2,
        device_id: devId,
        image_hash: 'h87ash23a9shd',
        synced: 0
      });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      await dbManager.insertVerificationLog({
        id: `VL-${Date.now()}`,
        user_id: null,
        employee_id: 'UNKNOWN',
        match_confidence: confScore,
        liveness_passed: 1,
        spoof_risk: spRisk,
        result: 'FAILED',
        device_id: devId,
        synced: 0
      });
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'IDLE':
        return 'POSITION FACE IN VIEWPORT';
      case 'SCANNING':
        return 'SCANNING FACE FRAME...';
      case 'PROCESSING':
        return 'EXTRACTING EMBEDDING VECTOR...';
      case 'LIVENESS_CHECK':
        return 'LIVENESS VERIFICATION';
      case 'SUCCESS':
        return 'ACCESS GRANTED';
      case 'FAILED':
        return 'FACE VERIFICATION FAILED';
      case 'SPOOF_DETECTED':
        return 'SPOOF ATTACK BLOCKED';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'SUCCESS':
        return colors.success;
      case 'FAILED':
      case 'SPOOF_DETECTED':
        return colors.danger;
      default:
        return colors.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigator Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.goBack();
          }}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>◀ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edge AI Viewport</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Main Viewport */}
      <View style={styles.viewportContainer}>
        {/* Camera Viewfinder Mock */}
        <View style={styles.cameraMock}>
          {permission && permission.granted ? (
            <CameraView 
              style={StyleSheet.absoluteFillObject} 
              facing="front"
            />
          ) : (
            <View style={[styles.cameraBackground, { justifyContent: 'center', alignItems: 'center' }]}>
              <TouchableOpacity 
                style={styles.permissionBtn} 
                onPress={requestPermission}
              >
                <Text style={styles.permissionBtnText}>Enable Camera</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* AI Tracking Bracket overlay */}
          <AIBrackets detected={detected} size={220} />

          {/* Viewport scan overlay line */}
          <ScanOverlay isActive={status === 'SCANNING'} />

          {status === 'PROCESSING' && (
            <View style={styles.spinnerWrapper}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.spinnerLabel}>MobileFaceNet Inference...</Text>
            </View>
          )}

          {status === 'SUCCESS' && (
            <View style={[styles.statusOverlay, { borderColor: colors.success }]}>
              <Text style={styles.statusOverlayIcon}>✅</Text>
              <Text style={[styles.statusOverlayText, { color: colors.success }]}>PASSED</Text>
            </View>
          )}

          {(status === 'FAILED' || status === 'SPOOF_DETECTED') && (
            <View style={[styles.statusOverlay, { borderColor: colors.danger }]}>
              <Text style={styles.statusOverlayIcon}>🚫</Text>
              <Text style={[styles.statusOverlayText, { color: colors.danger }]}>
                {status === 'SPOOF_DETECTED' ? 'SPOOF' : 'REJECTED'}
              </Text>
            </View>
          )}
        </View>

        {/* Info Feedback Panel */}
        <View style={styles.infoPanel}>
          <Text style={[styles.pipelineStatus, { color: getStatusColor() }]}>
            {getStatusMessage()}
          </Text>

          {status === 'LIVENESS_CHECK' && (
            <ChallengePrompt challenge={challenge} active={true} />
          )}

          {status === 'SUCCESS' && (
            <View style={styles.resultCard}>
              <ConfidenceMeter value={confidence} size={90} strokeWidth={8} label="" />
              <View style={styles.resultDetails}>
                <Text style={styles.employeeName}>{employeeInfo.name}</Text>
                <Text style={styles.resultText}>ID: {employeeInfo.empId}</Text>
                <Text style={styles.resultText}>Dept: {employeeInfo.dept}</Text>
                <Text style={styles.resultText}>Time: {processingTime} (94GFLOPS)</Text>
              </View>
            </View>
          )}

          {status === 'FAILED' && (
            <View style={styles.resultCardFailed}>
              <ConfidenceMeter value={confidence} size={90} strokeWidth={8} label="" />
              <View style={styles.resultDetails}>
                <Text style={styles.failedTitle}>VERIFICATION REJECTED</Text>
                <Text style={styles.resultText}>Similarity below threshold (0.65)</Text>
                <Text style={styles.resultText}>Confidence: {confidence.toFixed(1)}%</Text>
                <Text style={styles.resultText}>Liveness: Passed</Text>
              </View>
            </View>
          )}

          {status === 'SPOOF_DETECTED' && (
            <View style={styles.resultCardSpoof}>
              <View style={styles.spoofAlertHeader}>
                <Text style={styles.spoofAlertIcon}>⚠️</Text>
                <Text style={styles.spoofAlertTitle}>ANTI-SPOOF TRIGGERED</Text>
              </View>
              <Text style={styles.spoofText}>
                The AI model detected a photo/screen print presentation attack. Eye aspect ratio and head depth geometry failed liveness criteria.
              </Text>
              <Text style={styles.resultText}>Spoof Confidence: 94.2%</Text>
              <Text style={styles.resultText}>Action: Security log committed locally.</Text>
            </View>
          )}

          {(status === 'SUCCESS' || status === 'FAILED' || status === 'SPOOF_DETECTED') && (
            <TouchableOpacity
              style={styles.retryBtn}
              activeOpacity={0.8}
              onPress={startDemoPipeline}
            >
              <Text style={styles.retryBtnText}>🔄 TRIGGER NEXT DEMO CYCLE</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const { width } = Dimensions.get('window');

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
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
  },
  backBtnText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.sm,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
    fontFamily: typography.fontFamily,
  },
  viewportContainer: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  cameraMock: {
    width: '100%',
    height: width * 0.95,
    backgroundColor: '#050508',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cameraBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#08080C',
    opacity: 0.8,
  },
  spinnerWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinnerLabel: {
    color: colors.primary,
    marginTop: spacing.sm,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.sm,
    letterSpacing: 1,
  },
  statusOverlay: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(10, 10, 15, 0.9)',
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusOverlayIcon: {
    fontSize: 48,
  },
  statusOverlayText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.5,
    marginTop: 6,
  },
  infoPanel: {
    flex: 1,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  pipelineStatus: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: spacing.md,
    fontFamily: typography.fontFamily,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultCardFailed: {
    backgroundColor: 'rgba(231, 76, 60, 0.05)',
    borderColor: 'rgba(231, 76, 60, 0.2)',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultCardSpoof: {
    backgroundColor: 'rgba(243, 156, 18, 0.05)',
    borderColor: 'rgba(243, 156, 18, 0.2)',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  resultDetails: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  employeeName: {
    fontSize: typography.sizes.lg,
    color: '#FFFFFF',
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    marginBottom: 4,
  },
  failedTitle: {
    fontSize: typography.sizes.base,
    color: colors.danger,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    marginBottom: 4,
  },
  spoofAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  spoofAlertIcon: {
    fontSize: 22,
    marginRight: 8,
  },
  spoofAlertTitle: {
    fontSize: typography.sizes.base,
    color: colors.warning,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
  },
  spoofText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    lineHeight: 18,
    marginBottom: 8,
  },
  resultText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    marginTop: 2,
  },
  retryBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1,
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryBtnText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.sm,
    letterSpacing: 0.5,
  },
  permissionBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: borderRadius.md,
  },
  permissionBtnText: {
    color: '#0A0A0F',
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.sm,
  },
});
