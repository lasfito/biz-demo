import { getAuthToken } from '@/actions/auth-client';
import renderPokemon, { renderPokemonWithMiddleware } from '@/actions/render-pokemon';
import { testServerMiddlewareAction } from '@/actions/test-server-middleware';
import Layout from '@/components/Layout';
import BiometricSetup from '@/components/BiometricSetup';
import Button from '@/components/ui/Button/';
import { Suspense, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function ViewSame() {
  const [jwt, setJwt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [jwtValid, setJwtValid] = useState<boolean>(false);
  const [useMiddleware, setUseMiddleware] = useState(true);
  const [serverActionResult, setServerActionResult] = useState<any>(null);
  const [serverActionLoading, setServerActionLoading] = useState(false);
  const [biometricSetupKey, setBiometricSetupKey] = useState(0);



  // Test server middleware action
  const testServerMiddleware = async () => {
    if (!jwt) return;
    
    setServerActionLoading(true);
    setServerActionResult(null);
    
    try {
      const result = await testServerMiddlewareAction(jwt);
      setServerActionResult(result);
    } catch (error) {
      setServerActionResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setServerActionLoading(false);
    }
  };

  // Biometric testing functions
  const resetBiometricSetup = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Info', 'Biometric authentication is not available on web platform');
      return;
    }

    try {
      await AsyncStorage.removeItem('biometric_setup_completed');
      await AsyncStorage.removeItem('biometric_enabled');
      // Also clear stored user data when resetting
      await AsyncStorage.removeItem('biometric_user_data');
      setBiometricSetupKey(prev => prev + 1); // Force re-render of BiometricSetup component
      Alert.alert('Success', 'Biometric setup has been reset. The setup prompt should appear.');
    } catch (error) {
      Alert.alert('Error', 'Failed to reset biometric setup');
    }
  };

  const handleBiometricSetupComplete = (enabled: boolean) => {
    if (enabled) {
      Alert.alert('Success', 'Biometric authentication has been enabled!');
    } else {
      Alert.alert('Info', 'Biometric authentication was skipped or disabled');
    }
  };

  const checkStoredUserData = async () => {
    try {
      const storedUserData = await AsyncStorage.getItem('biometric_user_data');
      const biometricEnabled = await AsyncStorage.getItem('biometric_enabled');
      
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        Alert.alert('Debug', `Stored user: ${userData.email}\nBiometric enabled: ${biometricEnabled}`);
      } else {
        Alert.alert('Debug', `No stored user data\nBiometric enabled: ${biometricEnabled}`);
      }
    } catch (error) {
      Alert.alert('Debug', `Error: ${error}`);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = await getAuthToken();
        if (mounted && token) {
          setJwt(token);
          setJwtValid(true);
        }
      } catch (error) {
        // Silent error handling
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);
  
  return (
   <Layout>
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.title}>
        🏗️ Server-Side Middleware & Biometric Demo
      </Text>

      {/* Button Component Demo Section */}
      <View style={styles.buttonDemoSection}>
        <Text style={styles.sectionTitle}>🎨 Cross-Platform Button Demo</Text>
        <Text style={styles.description}>
          Button component with shadcn-inspired design that works on web and mobile.
        </Text>
        
        <View style={styles.buttonRow}>
          <Button 
            title="Primary" 
            onPress={() => Alert.alert('Button', 'Primary button pressed!')} 
            variant="primary"
            size="md"
          />
          <Button 
            title="Secondary" 
            onPress={() => Alert.alert('Button', 'Secondary button pressed!')} 
            variant="secondary"
            size="md"
          />
        </View>

        <View style={styles.buttonRow}>
          <Button 
            title="Outline" 
            onPress={() => Alert.alert('Button', 'Outline button pressed!')} 
            variant="outline"
            size="md"
          />
          <Button 
            title="Ghost" 
            onPress={() => Alert.alert('Button', 'Ghost button pressed!')} 
            variant="ghost"
            size="md"
          />
        </View>

        <View style={styles.buttonRow}>
          <Button 
            title="Small" 
            onPress={() => Alert.alert('Button', 'Small button pressed!')} 
            variant="primary"
            size="sm"
          />
          <Button 
            title="Large" 
            onPress={() => Alert.alert('Button', 'Large button pressed!')} 
            variant="primary"
            size="lg"
          />
        </View>

        <View style={styles.buttonRow}>
          <Button 
            title="Disabled" 
            onPress={() => Alert.alert('Button', 'Should not show')} 
            variant="primary"
            disabled={true}
          />
          <Button 
            title="Destructive" 
            onPress={() => Alert.alert('Warning', 'Destructive action!')} 
            variant="destructive"
          />
        </View>
      </View>

      {/* Biometric Testing Section */}
      {Platform.OS !== 'web' && (
        <View style={styles.biometricSection}>
          <Text style={styles.sectionTitle}>🔒 Biometric Authentication Testing</Text>
          <Text style={styles.description}>
            Test biometric setup prompt and authentication functionality.
          </Text>
          
          <Button 
            title="🔄 Reset & Trigger Biometric Setup"
            onPress={resetBiometricSetup}
            variant="outline"
            style={{ marginBottom: 12 }}
          />

          <Button 
            title="🔍 Check Stored User Data"
            onPress={checkStoredUserData}
            variant="ghost"
            style={{ marginBottom: 12 }}
          />

          <BiometricSetup 
            key={biometricSetupKey}
            onSetupComplete={handleBiometricSetupComplete}
            showOnMount={false}
            style={styles.biometricSetupDemo}
          />
        </View>
      )}


      {/* Server Middleware Test Section */}
      {!loading && jwt && (
        <View style={styles.middlewareSection}>
          <Text style={styles.sectionTitle}>🖥️ Server-Side Middleware Test</Text>
          <Text style={styles.description}>
            Test server middleware authentication. Check your terminal for server logs!
          </Text>
          
          <Button
            title={serverActionLoading ? '⏳ Calling Server...' : '🖥️ Test Server Middleware'}
            onPress={testServerMiddleware}
            disabled={serverActionLoading}
            loading={serverActionLoading}
            variant="primary"
            style={{ marginBottom: 12 }}
          />

          {serverActionResult && (
            <View style={styles.serverResult}>
              <Text style={styles.resultTitle}>
                {serverActionResult.success ? '✅ Server Response:' : '❌ Server Error:'}
              </Text>
              {serverActionResult.success && serverActionResult.user ? (
                <>
                  <Text style={styles.resultText}>Email: {serverActionResult.user.email}</Text>
                  <Text style={styles.resultText}>Role: {serverActionResult.user.role}</Text>
                  <Text style={styles.resultText}>Full Name: {serverActionResult.user.fullName}</Text>
                </>
              ) : (
                <Text style={styles.resultText}>Error: {serverActionResult.error || 'Unknown error'}</Text>
              )}
            </View>
          )}
        </View>
      )}

      {/* Pokemon Rendering Section */}
      {!loading && jwt && jwtValid && (
        <View style={styles.pokemonSection}>
          <Text style={styles.sectionTitle}>🎮 Pokemon Rendering</Text>
        {/*   <Text style={styles.description}>
            Toggle to see server middleware in action. Watch console logs!
          </Text> */}
          
       {/*    <View style={styles.toggleSection}>
            <TouchableOpacity
              style={[styles.toggleButton, !useMiddleware && styles.activeToggle]}
              onPress={() => setUseMiddleware(false)}
            >
              <Text style={[styles.toggleText, !useMiddleware && styles.activeToggleText]}>
                Regular Server Action
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, useMiddleware && styles.activeToggle]}
              onPress={() => setUseMiddleware(true)}
            >
              <Text style={[styles.toggleText, useMiddleware && styles.activeToggleText]}>
                Server Action + Middleware
              </Text>
            </TouchableOpacity>
          </View> */}

          <Suspense fallback={<Text style={styles.loadingText}>🐾 Loading Pokemon...</Text>}>
            {useMiddleware 
              ? renderPokemonWithMiddleware({ jwt })
              : renderPokemon({ jwt })
            }
          </Suspense>
        </View>
      )}

      {/* Server Console Instructions */}
  {/*     <View style={styles.instructionsSection}>
        <Text style={styles.sectionTitle}>📺 Server Middleware Logs</Text>
        <Text style={styles.instructionText}>
          🖥️ All middleware logs appear in your <Text style={styles.bold}>terminal/console</Text> where you're running the server.
        </Text>
        <Text style={styles.instructionText}>
          🚀 Click the buttons above to trigger server middleware and watch the beautiful emoji-filled logs!
        </Text>
        <View style={styles.logExample}>
          <Text style={styles.exampleTitle}>Example server logs:</Text>
          <Text style={styles.exampleLog}>🚀 [MIDDLEWARE] GETCURRENTUSER - Starting</Text>
          <Text style={styles.exampleLog}>✅ [MIDDLEWARE] GETCURRENTUSER - SUCCESS ⚡ Duration: 23ms</Text>
        </View>
      </View> */}
    </ScrollView>
   </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // Extra padding at bottom for tab bar
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#444',
  },
  jwtSection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  note: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  buttonDemoSection: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#2196f3',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  biometricSection: {
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#ff9800',
  },
  biometricButton: {
    backgroundColor: '#ff9800',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  biometricSetupDemo: {
    marginTop: 8,
  },
  middlewareSection: {
    backgroundColor: '#e8f5e8',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#28a745',
  },
  description: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
    lineHeight: 18,
  },
  serverButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  serverResult: {
    backgroundColor: '#d4edda',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#155724',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 13,
    color: '#155724',
    marginBottom: 2,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  value: {
    fontSize: 14,
    color: '#333',
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
  },
  valid: {
    color: '#28a745',
  },
  invalid: {
    color: '#dc3545',
  },
  admin: {
    color: '#dc3545',
    fontWeight: '700',
  },
  user: {
    color: '#007bff',
    fontWeight: '600',
  },
  loadingSection: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  noTokenSection: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#856404',
  },
  pokemonSection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  toggleSection: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    padding: 2,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignItems: 'center',
  },
  activeToggle: {
    backgroundColor: '#007bff',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeToggleText: {
    color: '#fff',
  },
  instructionsSection: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007bff',
  },
  instructionText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
    color: '#007bff',
  },
  logExample: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 6,
    marginTop: 12,
  },
  exampleTitle: {
    fontSize: 12,
    color: '#00ff00',
    marginBottom: 6,
    fontWeight: '600',
  },
  exampleLog: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#00ff00',
    marginBottom: 2,
  },
});

