// src/navigation/types.ts

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Dashboard: undefined;
  Verification: { employeeId?: string; mode?: 'verify' | 'register' } | undefined;
  Registration: undefined;
  Logs: undefined;
  Settings: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export type VerificationResult = {
  success: boolean;
  confidence: number;
  employeeId: string;
  employeeName: string;
  timestamp: number;
  livenessScore: number;
  spoofScore: number;
};
