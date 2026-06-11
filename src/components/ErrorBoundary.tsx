import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getLastError, subscribeToErrors } from '../errorReporting';
import { theme } from '../theme';

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Catches render/lifecycle errors AND globally-reported errors (via
 * errorReporting) and shows the message + stack on screen instead of letting
 * the app crash silently. Invaluable for diagnosing release-only failures.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  private unsubscribe?: () => void;

  constructor(props: Props) {
    super(props);
    this.state = { error: getLastError() };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidMount(): void {
    this.unsubscribe = subscribeToErrors((error) => {
      this.setState((prev) => (prev.error ? prev : { error }));
    });
  }

  componentWillUnmount(): void {
    this.unsubscribe?.();
  }

  private reset = (): void => {
    this.setState({ error: null });
  };

  render(): React.ReactNode {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>{error.message || 'Unknown error'}</Text>
        <ScrollView style={styles.stackBox} contentContainerStyle={styles.stackContent}>
          <Text style={styles.stack}>{error.stack || '(no stack trace available)'}</Text>
        </ScrollView>
        <Pressable style={styles.button} onPress={this.reset}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingTop: 72,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  title: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    color: theme.offline,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 16,
  },
  stackBox: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 12,
  },
  stackContent: {
    paddingBottom: 8,
  },
  stack: {
    color: theme.textMuted,
    fontSize: 12,
    fontFamily: 'Courier',
  },
  button: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: theme.accent,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
