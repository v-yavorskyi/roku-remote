import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useRoku } from '../context/RokuContext';
import { RokuKey } from '../roku/keys';
import { theme } from '../theme';

function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function DPad() {
  const { send } = useRoku();

  const press = (key: RokuKey) => {
    tap();
    void send(key);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.ring}>
        <Pressable
          accessibilityLabel="Up"
          style={[styles.arrow, styles.up]}
          onPress={() => press('Up')}
        >
          <Ionicons name="chevron-up" size={28} color={theme.text} />
        </Pressable>
        <Pressable
          accessibilityLabel="Left"
          style={[styles.arrow, styles.left]}
          onPress={() => press('Left')}
        >
          <Ionicons name="chevron-back" size={28} color={theme.text} />
        </Pressable>
        <Pressable
          accessibilityLabel="OK"
          style={({ pressed }) => [styles.ok, pressed && styles.okPressed]}
          onPress={() => press('Select')}
        >
          <Text style={styles.okText}>OK</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Right"
          style={[styles.arrow, styles.right]}
          onPress={() => press('Right')}
        >
          <Ionicons name="chevron-forward" size={28} color={theme.text} />
        </Pressable>
        <Pressable
          accessibilityLabel="Down"
          style={[styles.arrow, styles.down]}
          onPress={() => press('Down')}
        >
          <Ionicons name="chevron-down" size={28} color={theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

const RING = 240;
const OK = 96;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    backgroundColor: theme.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    position: 'absolute',
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  up: { top: 8, left: RING / 2 - 32 },
  down: { bottom: 8, left: RING / 2 - 32 },
  left: { left: 8, top: RING / 2 - 32 },
  right: { right: 8, top: RING / 2 - 32 },
  ok: {
    width: OK,
    height: OK,
    borderRadius: OK / 2,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okPressed: {
    backgroundColor: theme.accentPressed,
  },
  okText: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
  },
});
