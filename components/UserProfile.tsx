import { getAuthToken } from '@/actions/auth-client';
import { ThemedText } from '@/components/themed/ThemedText';
import { ThemedView } from '@/components/themed/ThemedView';
import { useAuth } from '@/contexts/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import base64 from 'react-native-base64';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export default function UserProfile() {
  const { user, isLoading, logout } = useAuth();
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [isTokenVisible, setIsTokenVisible] = useState(false);
  const [jwtPayload, setJwtPayload] = useState<JWTPayload | null>(null);
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  useEffect(() => {
    loadJWTToken();
  }, [user]);

  const loadJWTToken = async () => {
    if (user) {
      try {
        const token = await getAuthToken();
        setJwtToken(token);
        if (token) {
          decodeJWT(token);
        }
      } catch (error) {
        console.error('Error loading JWT token:', error);
      }
    }
  };

  const decodeJWT = (token: string) => {
    try {
      const [encodedPayload] = token.split('.');
      if (encodedPayload) {
        const payloadString = base64.decode(encodedPayload);
        const payload: JWTPayload = JSON.parse(payloadString);
        setJwtPayload(payload);
      }
    } catch (error) {
      console.error('Error decoding JWT:', error);
    }
  };

  const handleLogout = () => {
    logout();
    // Navigation is handled automatically by the auth context
  };

  const copyTokenToClipboard = async () => {
    if (jwtToken) {
      try {
        await Clipboard.setStringAsync(jwtToken);
        Alert.alert('Success', 'JWT token copied to clipboard!');
      } catch (error) {
        Alert.alert('Error', 'Failed to copy token to clipboard');
      }
    }
  };

  const toggleTokenVisibility = () => {
    setIsTokenVisible(!isTokenVisible);
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Loading...</ThemedText>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle">Not logged in</ThemedText>
        <ThemedText>Please login to view your profile</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          User Profile
        </ThemedText>
        
        <View style={styles.profileInfo}>
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Name:</ThemedText>
            <ThemedText style={styles.value}>{user.fullName}</ThemedText>
          </View>
          
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Email:</ThemedText>
            <ThemedText style={styles.value}>{user.email}</ThemedText>
          </View>
          
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Role:</ThemedText>
            <ThemedText style={styles.value}>{user.role}</ThemedText>
          </View>
          
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>User ID:</ThemedText>
            <ThemedText style={styles.value}>{user.id}</ThemedText>
          </View>
        </View>

        {/* JWT Token Section */}
        <View style={styles.tokenSection}>
          <View style={styles.tokenHeader}>
            <ThemedText type="subtitle" style={styles.tokenTitle}>
              JWT Token
            </ThemedText>
            <View style={styles.tokenActions}>
              <TouchableOpacity
                style={[styles.tokenButton, { backgroundColor: tintColor }]}
                onPress={toggleTokenVisibility}
              >
                <ThemedText style={styles.tokenButtonText}>
                  {isTokenVisible ? 'Hide' : 'Show'} Token
                </ThemedText>
              </TouchableOpacity>
              
              {jwtToken && (
                <TouchableOpacity
                  style={[styles.tokenButton, { backgroundColor: '#28a745' }]}
                  onPress={copyTokenToClipboard}
                >
                  <ThemedText style={styles.tokenButtonText}>
                    Copy
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {jwtToken && isTokenVisible && (
            <View style={styles.tokenContainer}>
              <ThemedText style={styles.tokenLabel}>Current JWT Token:</ThemedText>
              <View style={[styles.tokenDisplay, { backgroundColor: backgroundColor, borderColor: textColor }]}>
                <ThemedText style={[styles.tokenText, { color: textColor }]}>
                  {jwtToken}
                </ThemedText>
              </View>
              
              {/* JWT Payload Information */}
              {jwtPayload && (
                <View style={styles.payloadContainer}>
                  <ThemedText style={styles.payloadTitle}>Token Information:</ThemedText>
                  <View style={[styles.payloadDisplay, { backgroundColor: backgroundColor, borderColor: textColor }]}>
                    <View style={styles.payloadRow}>
                      <ThemedText style={styles.payloadLabel}>User ID:</ThemedText>
                      <ThemedText style={[styles.payloadValue, { color: textColor }]}>{jwtPayload.userId}</ThemedText>
                    </View>
                    <View style={styles.payloadRow}>
                      <ThemedText style={styles.payloadLabel}>Email:</ThemedText>
                      <ThemedText style={[styles.payloadValue, { color: textColor }]}>{jwtPayload.email}</ThemedText>
                    </View>
                    <View style={styles.payloadRow}>
                      <ThemedText style={styles.payloadLabel}>Role:</ThemedText>
                      <ThemedText style={[styles.payloadValue, { color: textColor }]}>{jwtPayload.role}</ThemedText>
                    </View>
                    <View style={styles.payloadRow}>
                      <ThemedText style={styles.payloadLabel}>Issued At:</ThemedText>
                      <ThemedText style={[styles.payloadValue, { color: textColor }]}>{formatTimestamp(jwtPayload.iat)}</ThemedText>
                    </View>
                    <View style={styles.payloadRow}>
                      <ThemedText style={styles.payloadLabel}>Expires At:</ThemedText>
                      <ThemedText style={[styles.payloadValue, { color: textColor }]}>{formatTimestamp(jwtPayload.exp)}</ThemedText>
                    </View>
                  </View>
                </View>
              )}
              
              <ThemedText style={styles.tokenInfo}>
                Token expires in 24 hours from creation
              </ThemedText>
            </View>
          )}

          {!jwtToken && (
            <View style={styles.noTokenContainer}>
              <ThemedText style={styles.noTokenText}>
                No JWT token available
              </ThemedText>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: tintColor }]}
          onPress={handleLogout}
        >
          <ThemedText style={styles.logoutButtonText}>Logout</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  title: {
    marginBottom: 30,
    textAlign: 'center',
  },
  profileInfo: {
    width: '100%',
    marginBottom: 40,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  label: {
    fontWeight: '600',
    fontSize: 16,
  },
  value: {
    fontSize: 16,
    opacity: 0.8,
  },
  tokenSection: {
    width: '100%',
    marginBottom: 40,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  tokenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tokenTitle: {
    fontSize: 18,
  },
  tokenActions: {
    flexDirection: 'row',
    gap: 8,
  },
  tokenButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  tokenButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  tokenContainer: {
    width: '100%',
  },
  tokenLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  tokenDisplay: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  tokenText: {
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  payloadContainer: {
    marginBottom: 16,
  },
  payloadTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  payloadDisplay: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  payloadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  payloadLabel: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.8,
  },
  payloadValue: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  tokenInfo: {
    fontSize: 12,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  noTokenContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noTokenText: {
    fontSize: 16,
    opacity: 0.6,
  },
  logoutButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
