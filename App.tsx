import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { DeviceSelector } from './src/components/DeviceSelector';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { RemoteScreen } from './src/components/RemoteScreen';
import { RokuProvider, useRoku } from './src/context/RokuContext';
import { theme } from './src/theme';

// DSN is read from app config (app.json -> expo.extra.sentryDsn). It is safe to
// embed in the client. Crash reporting only runs in release builds.
const sentryDsn = Constants.expoConfig?.extra?.sentryDsn as string | undefined;

if (sentryDsn && sentryDsn.startsWith('http') && !__DEV__) {
  Sentry.init({
    dsn: sentryDsn,
    // Capture a fraction of performance traces; crashes/errors are always sent.
    tracesSampleRate: 0.2,
  });
}

function Root() {
  const { status } = useRoku();
  return status === 'connected' ? <RemoteScreen /> : <DeviceSelector />;
}

function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <RokuProvider>
          <SafeAreaView style={styles.safe}>
            <StatusBar style="light" />
            <Root />
          </SafeAreaView>
        </RokuProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

export default Sentry.wrap(App);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.background,
  },
});
