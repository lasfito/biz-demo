import { getAuthToken, getCurrentUser } from '@/actions/auth-client';
import { getCurrentUserWithMiddleware } from '@/actions/auth';
import renderPokemon, { renderPokemonWithMiddleware } from '@/actions/render-pokemon';
import Layout from '@/components/Layout';
import base64 from 'react-native-base64';
import { Suspense, useEffect, useState } from 'react';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export default function ViewSame() {
  const [jwt, setJwt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [jwtPayload, setJwtPayload] = useState<JWTPayload | null>(null);
  const [jwtValid, setJwtValid] = useState<boolean>(false);
  const [useMiddleware, setUseMiddleware] = useState(false);
  const [userFromServer, setUserFromServer] = useState<any>(null);
  const [serverCallLoading, setServerCallLoading] = useState(false);

  // Simple client-side JWT decoding (NOT middleware - just for UI display)
  const decodeJWTForDisplay = (token: string) => {
    try {
      const [encodedPayload] = token.split('.');
      const payloadString = base64.decode(encodedPayload);
      const payload: JWTPayload = JSON.parse(payloadString);
      return payload;
    } catch (error) {
      return null;
    }
  };

  // Call server-side middleware function
  const testServerMiddleware = async () => {
    if (!jwt) return;
    
    setServerCallLoading(true);
    
    try {
      // This will trigger all the server-side middleware logging
      const userWithMiddleware = await getCurrentUserWithMiddleware(jwt);
      
      if (userWithMiddleware) {
        setUserFromServer(userWithMiddleware);
      } else {
        setUserFromServer(null);
      }
    } catch (error) {
      // Silent error handling
    } finally {
      setServerCallLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = await getAuthToken();
        if (mounted && token) {
          setJwt(token);
          
          // Decode JWT for display purposes only
          const payload = decodeJWTForDisplay(token);
          if (payload) {
            setJwtPayload(payload);
            setJwtValid(true);
          }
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
    <View style={styles.container}>
      <Text style={styles.title}>
        🏗️ Server-Side Middleware Demo
      </Text>

      {/* JWT Display Section */}
      {jwtPayload && (
        <View style={styles.jwtSection}>
          <Text style={styles.sectionTitle}>🔐 JWT Info (Client Display)</Text>
          <Text style={styles.note}>
            ⚠️ This is just client-side display, NOT middleware
          </Text>
          <View style={styles.statusRow}>
            <Text style={styles.label}>User:</Text>
            <Text style={styles.value}>{jwtPayload.email}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Role:</Text>
            <Text style={[styles.value, jwtPayload.role === 'admin' ? styles.admin : styles.user]}>
              {jwtPayload.role}
            </Text>
          </View>
        </View>
      )}

      {/* Server Middleware Test Section */}
      {!loading && jwt && (
        <View style={styles.middlewareSection}>
          <Text style={styles.sectionTitle}>🖥️ Server-Side Middleware</Text>
          <Text style={styles.description}>
            Click the button below to call a server function with middleware.
            Check the console to see server-side middleware logs!
          </Text>
          
          <TouchableOpacity
            style={[styles.serverButton, serverCallLoading && styles.buttonDisabled]}
            onPress={testServerMiddleware}
            disabled={serverCallLoading}
          >
            <Text style={styles.buttonText}>
              {serverCallLoading ? '⏳ Calling Server...' : '🖥️ Test Server Middleware'}
            </Text>
          </TouchableOpacity>

          {userFromServer && (
            <View style={styles.serverResult}>
              <Text style={styles.resultTitle}>✅ Server Response:</Text>
              <Text style={styles.resultText}>Email: {userFromServer.email}</Text>
              <Text style={styles.resultText}>Role: {userFromServer.role}</Text>
              <Text style={styles.resultText}>Full Name: {userFromServer.fullName}</Text>
            </View>
          )}
        </View>
      )}

      {/* Pokemon Rendering Section */}
      {!loading && jwt && jwtValid && (
        <View style={styles.pokemonSection}>
          <Text style={styles.sectionTitle}>🎮 Pokemon Rendering</Text>
          <Text style={styles.description}>
            Toggle to see server middleware in action. Watch console logs!
          </Text>
          
          <View style={styles.toggleSection}>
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
          </View>

          <Suspense fallback={<Text style={styles.loadingText}>🐾 Loading Pokemon...</Text>}>
            {useMiddleware 
              ? renderPokemonWithMiddleware({ jwt })
              : renderPokemon({ jwt })
            }
          </Suspense>
        </View>
      )}

      {/* Server Console Instructions */}
      <View style={styles.instructionsSection}>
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
      </View>
    </View>
   </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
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

