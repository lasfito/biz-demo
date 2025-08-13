import React, { useState, useEffect, useCallback } from 'react';
import { Platform, Alert, View, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

import { ThemedView } from '@/components/themed/ThemedView';
import { ThemedText } from '@/components/themed/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

interface BiometricSetupProps {
  onSetupComplete?: (enabled: boolean) => void;
  showOnMount?: boolean;
  style?: any;
}

export default function BiometricSetup({ 
  onSetupComplete, 
  showOnMount = true,
  style 
}: BiometricSetupProps) {
  const [showSetup, setShowSetup] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  
  const tintColor = useThemeColor({}, 'tint');

  const checkAndShowSetup = useCallback(async () => {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      // Check if user has already set up or dismissed biometric setup
      const biometricSetupDone = await AsyncStorage.getItem('biometric_setup_completed');
      if (biometricSetupDone) {
        return;
      }

      await checkBiometricSupport();
    } catch (error) {
      console.error('Error checking biometric setup:', error);
    }
  }, [onSetupComplete]);

  useEffect(() => {
    if (showOnMount) {
      checkAndShowSetup();
    }
  }, [showOnMount, checkAndShowSetup]);

  const checkBiometricSupport = async () => {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      // Check if device supports biometrics
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      
      console.log('Biometric support check:', { compatible, enrolled });
      
      if (compatible && enrolled) {
        // Get the available biometric types
        const availableTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        console.log('Available biometric types:', availableTypes);
        
        let typeText = 'biometric';
        
        if (availableTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          typeText = 'Face ID';
        } else if (availableTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          typeText = 'fingerprint';
        } else if (availableTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
          typeText = 'iris';
        }
        
        console.log('Detected biometric type:', typeText);
        setBiometricType(typeText);
        setIsBiometricSupported(true);
        setShowSetup(true);
      } else {
        console.log('Biometric not supported or not enrolled, marking as completed');
        // Mark as completed if no biometric hardware or not enrolled
        await AsyncStorage.setItem('biometric_setup_completed', 'true');
        onSetupComplete?.(false);
      }
    } catch (error) {
      console.error('Error checking biometric support:', error);
      setIsBiometricSupported(false);
    }
  };

  const handleEnableBiometric = async () => {
    try {
      console.log('Starting biometric authentication...');
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Enable ${biometricType} login for future access`,
        disableDeviceFallback: false, // Allow passcode fallback in simulator
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode' // Add fallback option
      });

      console.log('Biometric authentication result:', result);

      if (result.success) {
        console.log('Biometric authentication successful, saving to storage...');
        await AsyncStorage.setItem('biometric_setup_completed', 'true');
        await AsyncStorage.setItem('biometric_enabled', 'true');
        setShowSetup(false);
        Alert.alert('Success', `${biometricType} login has been enabled!`);
        onSetupComplete?.(true);
      } else if (result.error === 'UserCancel' || result.error === 'user_cancel') {
        console.log('User cancelled biometric authentication');
        // User cancelled, don't show error
      } else {
        console.log('Biometric authentication failed:', result.error);
        Alert.alert('Error', `Failed to enable ${biometricType} login. Reason: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Biometric setup error:', error);
      Alert.alert('Error', `Failed to enable ${biometricType} login. Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSkipBiometric = async () => {
    await AsyncStorage.setItem('biometric_setup_completed', 'true');
    await AsyncStorage.setItem('biometric_enabled', 'false');
    // Clear stored user data when biometric is disabled
    await AsyncStorage.removeItem('biometric_user_data');
    setShowSetup(false);
    onSetupComplete?.(false);
  };

  const handleResetAndShow = async () => {
    // Clear the setup completion flag to show setup again
    await AsyncStorage.removeItem('biometric_setup_completed');
    await AsyncStorage.removeItem('biometric_enabled');
    await checkAndShowSetup();
  };

  // Public method to manually trigger setup
  const triggerSetup = async () => {
    await checkBiometricSupport();
  };

  // Expose methods for parent components
  React.useImperativeHandle(React.useRef(), () => ({
    triggerSetup,
    resetAndShow: handleResetAndShow
  }));

  if (!showSetup || !isBiometricSupported || Platform.OS === 'web') {
    return null;
  }

  return (
    <ThemedView style={[styles.biometricSetupCard, style]}>
      <ThemedText type="subtitle" style={styles.setupTitle}>
        Enable {biometricType} Login
      </ThemedText>
      
      <ThemedText style={styles.setupDescription}>
        Use {biometricType} to login quickly and securely without entering your password.
      </ThemedText>
      
      <View style={styles.setupButtons}>
        <TouchableOpacity
          style={[styles.enableButton, { backgroundColor: tintColor }]}
          onPress={handleEnableBiometric}
        >
          <ThemedText style={styles.enableButtonText}>
            Enable
          </ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleSkipBiometric}
        >
          <ThemedText style={styles.skipButtonText}>
            Skip
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  biometricSetupCard: {
    padding: 20,
    marginBottom: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  setupTitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  setupDescription: {
    textAlign: 'center',
    marginBottom: 20,
    opacity: 0.7,
    lineHeight: 20,
  },
  setupButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  enableButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enableButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});