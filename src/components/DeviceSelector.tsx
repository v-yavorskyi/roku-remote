import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useRoku } from '../context/RokuContext';
import { theme } from '../theme';

export function DeviceSelector() {
  const { status, devices, error, scan, connect } = useRoku();
  const scanning = status === 'scanning';
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!scanning) {
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      spin.setValue(0);
    };
  }, [scanning, spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.center}>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="tv-outline" size={56} color={theme.accent} />
        </Animated.View>

        {scanning ? (
          <>
            <ActivityIndicator
              style={styles.spinner}
              color={theme.accent}
              size="large"
            />
            <Text style={styles.title}>Searching for your Roku TV…</Text>
          </>
        ) : (
          <Text style={styles.title}>
            {error ?? 'Select a Roku TV to connect'}
          </Text>
        )}

        {devices.length > 0 ? (
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
            {devices.map((d) => (
              <Pressable
                key={d.ip}
                accessibilityLabel={`Connect to ${d.name}`}
                style={({ pressed }) => [styles.deviceRow, pressed && styles.deviceRowPressed]}
                onPress={() => void connect(d)}
              >
                <Ionicons name="tv" size={22} color={theme.text} />
                <View style={styles.deviceText}>
                  <Text style={styles.deviceName}>{d.name}</Text>
                  <Text style={styles.deviceMeta}>
                    {d.model} · {d.ip}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>

      <Pressable
        accessibilityLabel="Re-scan"
        disabled={scanning}
        style={({ pressed }) => [
          styles.rescan,
          pressed && styles.rescanPressed,
          scanning && styles.rescanDisabled,
        ]}
        onPress={() => void scan()}
      >
        <Ionicons name="refresh" size={20} color={theme.text} />
        <Text style={styles.rescanText}>Re-scan</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginTop: 24,
  },
  title: {
    marginTop: 20,
    color: theme.text,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  list: {
    marginTop: 28,
    alignSelf: 'stretch',
    maxHeight: 280,
  },
  listContent: {
    gap: 12,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: theme.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  deviceRowPressed: {
    backgroundColor: theme.surfaceRaised,
  },
  deviceText: {
    flex: 1,
  },
  deviceName: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  deviceMeta: {
    color: theme.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  rescan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.accent,
    borderRadius: 14,
    paddingVertical: 16,
  },
  rescanPressed: {
    backgroundColor: theme.accentPressed,
  },
  rescanDisabled: {
    opacity: 0.5,
  },
  rescanText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
