// src/screens/RegistrationScreen.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, typography, spacing, borderRadius } from '../theme';
import { ActionButton } from '../components/ActionButton';
import { DatabaseManager } from '../database/DatabaseManager';
import { getDeviceId } from '../security/SecureStorage';
import * as Haptics from 'expo-haptics';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

const DEPARTMENTS = [
  'Highway Operations',
  'Toll Management',
  'Bridge Maintenance',
  'Administration',
  'Security'
];

export const RegistrationScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [empId, setEmpId] = useState('');
  const [dept, setDept] = useState(DEPARTMENTS[0]);
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [captures, setCaptures] = useState<boolean[]>([false, false, false]); // Front, Left, Right
  const [registering, setRegistering] = useState(false);
  const [embeddingProgress, setEmbeddingProgress] = useState(0);

  const dbManager = DatabaseManager.getInstance();

  const handleCapture = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newCaptures = [...captures];
    newCaptures[index] = true;
    setCaptures(newCaptures);
  };

  const allCapturesDone = captures.every(c => c);

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter employee full name');
      return;
    }
    if (!empId.trim()) {
      Alert.alert('Required', 'Please enter employee ID');
      return;
    }
    if (!allCapturesDone) {
      Alert.alert('Incomplete Scan', 'Please scan all 3 facial angles (Front, Left, Right)');
      return;
    }

    setRegistering(true);
    setEmbeddingProgress(0);

    // Simulate AI Embedding Generation Progress (1.5s total)
    const interval = setInterval(() => {
      setEmbeddingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 120);

    await new Promise(resolve => setTimeout(resolve, 1600));

    try {
      const devId = await getDeviceId();
      
      // Generate a mock 128-D embedding vector
      const mockVector = Array.from({ length: 128 }, () => Math.random() * 2 - 1);
      const magnitude = Math.sqrt(mockVector.reduce((sum, v) => sum + v * v, 0));
      const normalizedVector = mockVector.map(v => v / magnitude);

      await dbManager.insertUser({
        id: `USR-${Date.now()}`,
        employee_id: empId.toUpperCase(),
        full_name: name,
        department: dept,
        embedding: JSON.stringify(normalizedVector), // In secure local db, AES would encrypt this
        face_images_count: 3,
        synced: 0,
        device_id: devId
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Registration Successful',
        `${name} is registered locally.\nSync queue enqueued to push credentials when online.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Registration Failed', 'Failed to store user locally in database.');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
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
        <Text style={styles.headerTitle}>New Registration</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Registration Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>EMPLOYEE DETAILS</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>FULL NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="E.g., Rajesh Kumar"
              placeholderTextColor={colors.textTertiary}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>EMPLOYEE ID</Text>
            <TextInput
              style={styles.input}
              placeholder="E.g., NHAI-2024-0847"
              placeholderTextColor={colors.textTertiary}
              value={empId}
              onChangeText={setEmpId}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>DEPARTMENT</Text>
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => setShowDeptDropdown(!showDeptDropdown)}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownValue}>{dept}</Text>
              <Text style={styles.dropdownArrow}>{showDeptDropdown ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showDeptDropdown && (
              <View style={styles.dropdownList}>
                {DEPARTMENTS.map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setDept(d);
                      setShowDeptDropdown(false);
                    }}
                  >
                    <Text style={[styles.dropdownItemText, d === dept && { color: colors.primary }]}>
                      {d}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Face Scanners */}
        <View style={styles.scanCard}>
          <Text style={styles.formTitle}>BIOMETRIC PROFILE CAPTURE</Text>
          <Text style={styles.scanSubtitle}>
            Scan 3 distinct facial angles to build secure 3D offline vector geometry.
          </Text>

          <View style={styles.scanGrid}>
            {/* Front Slot */}
            <TouchableOpacity
              style={[styles.scanSlot, captures[0] && styles.scanSlotCompleted]}
              onPress={() => handleCapture(0)}
              activeOpacity={0.7}
            >
              <Text style={styles.scanSlotIcon}>{captures[0] ? '👤' : '📸'}</Text>
              <Text style={[styles.scanSlotLabel, captures[0] && { color: colors.primary }]}>
                Front Profile
              </Text>
              {captures[0] && <Text style={styles.checkmarkBadge}>✓</Text>}
            </TouchableOpacity>

            {/* Left Slot */}
            <TouchableOpacity
              style={[styles.scanSlot, captures[1] && styles.scanSlotCompleted]}
              onPress={() => handleCapture(1)}
              activeOpacity={0.7}
            >
              <Text style={styles.scanSlotIcon}>{captures[1] ? '👤' : '📸'}</Text>
              <Text style={[styles.scanSlotLabel, captures[1] && { color: colors.primary }]}>
                Left Profile
              </Text>
              {captures[1] && <Text style={styles.checkmarkBadge}>✓</Text>}
            </TouchableOpacity>

            {/* Right Slot */}
            <TouchableOpacity
              style={[styles.scanSlot, captures[2] && styles.scanSlotCompleted]}
              onPress={() => handleCapture(2)}
              activeOpacity={0.7}
            >
              <Text style={styles.scanSlotIcon}>{captures[2] ? '👤' : '📸'}</Text>
              <Text style={[styles.scanSlotLabel, captures[2] && { color: colors.primary }]}>
                Right Profile
              </Text>
              {captures[2] && <Text style={styles.checkmarkBadge}>✓</Text>}
            </TouchableOpacity>
          </View>
        </View>

        {/* Process Indicators */}
        {registering ? (
          <View style={styles.registeringCard}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.registeringText}>Generating 128-D Neural Embeddings: {embeddingProgress}%</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${embeddingProgress}%` }]} />
            </View>
          </View>
        ) : (
          <ActionButton
            title="REGISTER NEW EMPLOYEE"
            onPress={handleRegister}
            variant="primary"
            icon="💾"
            style={styles.registerBtn}
          />
        )}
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
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  formTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    fontFamily: typography.fontFamily,
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.xs - 1,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    height: 48,
    backgroundColor: colors.surfaceLight,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.base,
  },
  dropdownTrigger: {
    height: 48,
    backgroundColor: colors.surfaceLight,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownValue: {
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.base,
  },
  dropdownArrow: {
    color: colors.primary,
    fontSize: 10,
  },
  dropdownList: {
    backgroundColor: colors.surfaceLight,
    borderColor: colors.border,
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: borderRadius.sm,
    borderBottomRightRadius: borderRadius.sm,
  },
  dropdownItem: {
    padding: spacing.md,
    borderBottomColor: 'rgba(255,255,255,0.03)',
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.base,
  },
  scanCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  scanSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    lineHeight: 18,
    marginBottom: spacing.md,
    fontFamily: typography.fontFamily,
  },
  scanGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scanSlot: {
    width: '31%',
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    position: 'relative',
  },
  scanSlotCompleted: {
    borderColor: colors.primary,
    borderStyle: 'solid',
    backgroundColor: 'rgba(201,168,76,0.05)',
  },
  scanSlotIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  scanSlotLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily,
    fontWeight: typography.weights.bold,
  },
  checkmarkBadge: {
    position: 'absolute',
    top: 6,
    right: 8,
    color: colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
  registeringCard: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  registeringText: {
    color: colors.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    marginTop: spacing.sm,
    marginBottom: 8,
  },
  progressBarBg: {
    height: 6,
    width: '100%',
    backgroundColor: colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  registerBtn: {
    marginTop: spacing.sm,
  },
});
