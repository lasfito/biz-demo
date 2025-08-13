import Layout from '@/components/Layout';
import { ThemedText } from '@/components/themed/ThemedText';
import { ThemedView } from '@/components/themed/ThemedView';
import { useAuth } from '@/contexts/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('biometric');

  const { login } = useAuth();
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    if (Platform.OS === 'web') {
      setIsBiometricSupported(false);
      return;
    }

    try {
      // Check if device supports biometrics and user has enrolled
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      
      // Check if user has enabled biometric login in the app
      const biometricEnabled = await AsyncStorage.getItem('biometric_enabled');
      
      console.log('Login screen biometric check:', { compatible, enrolled, biometricEnabled });
      
      if (compatible && enrolled && biometricEnabled === 'true') {
        // Get the available biometric types for better UX
        const availableTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        let typeText = 'biometric';
        
        if (availableTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          typeText = 'Face ID';
        } else if (availableTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          typeText = 'fingerprint';
        } else if (availableTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
          typeText = 'iris';
        }
        
        console.log('Login screen: Biometric login enabled with type:', typeText);
        setBiometricType(typeText);
        setIsBiometricSupported(true);
      } else {
        console.log('Login screen: Biometric login not supported or not enabled');
        setIsBiometricSupported(false);
      }
    } catch (error) {
      console.error('Login screen: Error checking biometric support:', error);
      setIsBiometricSupported(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      console.log('Starting biometric login authentication...');
      setIsLoading(true);
      
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Login with ${biometricType}`,
        disableDeviceFallback: false, // Allow passcode fallback
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode'
      });

      console.log('Biometric login result:', result);

      if (result.success) {
        try {
          console.log('Biometric authentication successful, calling login...');
          const loginResult = await login('', '', true);
          console.log('Login result:', loginResult);
          
          if (!loginResult.success) {
            Alert.alert('Error', loginResult.error || 'Biometric login failed');
          }
          // If successful, navigation is handled automatically by auth context
        } catch (error) {
          console.error('Login error:', error);
          Alert.alert('Error', 'Biometric login failed. Please try again.');
        }
      } else {
        // Handle different types of biometric failures
        if (result.error === 'user_cancel' || result.error === 'system_cancel' || result.error === 'app_cancel') {
          console.log('User cancelled biometric login');
          // User cancelled, don't show error
        } else {
          console.log('Biometric authentication failed:', result.error);
          Alert.alert('Error', `Biometric authentication failed. ${result.error || ''}`);
        }
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      Alert.alert('Error', 'Biometric authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(email, password);
      
      if (!result.success) {
        Alert.alert('Error', result.error || 'Login failed');
      }
      // Navigation is handled automatically by the auth context on success
    } catch (error) {
      Alert.alert('Error', 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToSignup = () => {
    router.push('/(logged-out)/signup');
  };

  return (
    <Layout>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedView style={styles.formContainer}>
            <ThemedText type="title" style={styles.title}>
              Welcome Back
            </ThemedText>
            
            <ThemedText type="subtitle" style={styles.subtitle}>
              Sign in to your account
            </ThemedText>

            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Email</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { 
                    color: textColor,
                    borderColor: textColor,
                    backgroundColor: backgroundColor
                  }
                ]}
                placeholder="Enter your email"
                placeholderTextColor={textColor + '80'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { 
                    color: textColor,
                    borderColor: textColor,
                    backgroundColor: backgroundColor
                  }
                ]}
                placeholder="Enter your password"
                placeholderTextColor={textColor + '80'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity style={styles.forgotPassword}>
              <ThemedText type="link">Forgot Password?</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.loginButton,
                { backgroundColor: tintColor },
                isLoading && styles.loginButtonDisabled
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <ThemedText style={styles.loginButtonText}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </ThemedText>
            </TouchableOpacity>

            {isBiometricSupported && Platform.OS !== 'web' && (
              <>
                <View style={styles.divider}>
                  <View style={[styles.dividerLine, { backgroundColor: textColor + '30' }]} />
                  <ThemedText style={styles.dividerText}>or</ThemedText>
                  <View style={[styles.dividerLine, { backgroundColor: textColor + '30' }]} />
                </View>

                <TouchableOpacity
                  style={[
                    styles.biometricButton,
                    { borderColor: tintColor },
                    isLoading && styles.loginButtonDisabled
                  ]}
                  onPress={handleBiometricLogin}
                  disabled={isLoading}
                >
                  <ThemedText style={[styles.biometricButtonText, { color: tintColor }]}>
                    {isLoading ? 'Authenticating...' : `Login with ${biometricType}`}
                  </ThemedText>
                </TouchableOpacity>
              </>
            )}

            <View style={styles.signupContainer}>
              <ThemedText>Don't have an account? </ThemedText>
              <TouchableOpacity onPress={navigateToSignup}>
                <ThemedText type="link">Sign Up</ThemedText>
              </TouchableOpacity>
            </View>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  formContainer: {
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.7,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  loginButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    opacity: 0.6,
  },
  biometricButton: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  biometricButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

