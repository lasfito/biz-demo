import { ThemedText } from '@/components/themed/ThemedText';
import { ThemedView } from '@/components/themed/ThemedView';
import { useAuth } from '@/contexts/AuthContext';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function AuthStatus() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Checking authentication...</ThemedText>
      </ThemedView>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle">Not Authenticated</ThemedText>
        <ThemedText>Please login to access the app</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Authentication Status</ThemedText>
      <View style={styles.statusInfo}>
        <ThemedText>✅ Authenticated</ThemedText>
        <ThemedText>👤 User: {user.fullName}</ThemedText>
        <ThemedText>📧 Email: {user.email}</ThemedText>
        <ThemedText>🔑 Role: {user.role}</ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  statusInfo: {
    marginTop: 8,
    gap: 4,
  },
});
