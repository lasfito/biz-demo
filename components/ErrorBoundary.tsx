import React, { Component, ErrorInfo, ReactNode } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from './themed/ThemedText';
import { ThemedView } from './themed/ThemedView';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ThemedView style={styles.container}>
          <ThemedText type="title" style={styles.title}>
            Something went wrong
          </ThemedText>
          
          <ThemedText style={styles.message}>
            The app encountered an error and couldn&apos;t continue.
          </ThemedText>

          {__DEV__ && this.state.error && (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorTitle}>Error Details:</ThemedText>
              <ThemedText style={styles.errorText}>
                {this.state.error.toString()}
              </ThemedText>
              
              {this.state.errorInfo && (
                <>
                  <ThemedText style={styles.errorTitle}>Component Stack:</ThemedText>
                  <ThemedText style={styles.errorText}>
                    {this.state.errorInfo.componentStack}
                  </ThemedText>
                </>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.resetButton} onPress={this.handleReset}>
            <ThemedText style={styles.resetButtonText}>Try Again</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.7,
  },
  errorContainer: {
    width: '100%',
    marginBottom: 24,
    padding: 16,
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderRadius: 8,
  },
  errorTitle: {
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
    color: '#d32f2f',
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 8,
    color: '#d32f2f',
  },
  resetButton: {
    backgroundColor: '#1976d2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});
