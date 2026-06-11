import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRoku } from '../context/RokuContext';
import { theme } from '../theme';
import { AppShortcuts } from './AppShortcuts';
import { DPad } from './DPad';
import { KeyboardModal } from './KeyboardModal';
import { RemoteButton } from './RemoteButton';

export function RemoteScreen() {
  const { device, status, send, holdStart, holdEnd, scan, controlBlocked, dismissControlHint } =
    useRoku();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const connected = status === 'connected';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <View
            style={[styles.dot, { backgroundColor: connected ? theme.online : theme.offline }]}
          />
          <Text numberOfLines={1} style={styles.deviceName}>
            {device?.name ?? 'Roku TV'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <RemoteButton
            variant="circle"
            icon="power"
            iconSize={22}
            accessibilityLabel="Power"
            style={styles.headerButton}
            onPress={() => void send('Power')}
          />
          <RemoteButton
            variant="circle"
            icon="refresh"
            iconSize={22}
            accessibilityLabel="Re-scan"
            style={styles.headerButton}
            onPress={() => void scan()}
          />
        </View>
      </View>

      {controlBlocked ? (
        <View style={styles.hint}>
          <Ionicons name="warning-outline" size={20} color={theme.text} style={styles.hintIcon} />
          <View style={styles.hintTextWrap}>
            <Text style={styles.hintTitle}>TV is blocking the remote</Text>
            <Text style={styles.hintBody}>
              On the TV, open Settings → System → Advanced system settings → Control by mobile
              apps → Network access, and set it to “Permissive”. Volume keeps working until then.
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Dismiss hint"
            hitSlop={8}
            onPress={dismissControlHint}
            style={styles.hintClose}
          >
            <Ionicons name="close" size={18} color={theme.text} />
          </Pressable>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Back | Home */}
        <View style={styles.row}>
          <RemoteButton
            icon="arrow-undo"
            label="Back"
            style={styles.flex}
            onPress={() => void send('Back')}
          />
          <RemoteButton
            icon="home"
            label="Home"
            variant="accent"
            style={styles.flex}
            onPress={() => void send('Home')}
          />
        </View>

        {/* D-pad */}
        <DPad />

        {/* Replay | Info | Search */}
        <View style={styles.row}>
          <RemoteButton
            icon="play-back"
            accessibilityLabel="Instant replay"
            style={styles.flex}
            onPress={() => void send('InstantReplay')}
          />
          <RemoteButton
            icon="star"
            accessibilityLabel="Info"
            style={styles.flex}
            onPress={() => void send('Info')}
          />
          <RemoteButton
            icon="search"
            accessibilityLabel="Keyboard search"
            style={styles.flex}
            onPress={() => setKeyboardVisible(true)}
          />
        </View>

        {/* Rewind | Play/Pause | Fast-forward */}
        <View style={styles.row}>
          <RemoteButton
            icon="play-skip-back"
            accessibilityLabel="Rewind"
            style={styles.flex}
            onPressIn={() => void holdStart('Rev')}
            onPressOut={() => void holdEnd('Rev')}
          />
          <RemoteButton
            icon="play"
            accessibilityLabel="Play or pause"
            variant="accent"
            style={styles.flex}
            onPress={() => void send('Play')}
          />
          <RemoteButton
            icon="play-skip-forward"
            accessibilityLabel="Fast forward"
            style={styles.flex}
            onPressIn={() => void holdStart('Fwd')}
            onPressOut={() => void holdEnd('Fwd')}
          />
        </View>

        {/* Volume - | Mute | Volume + */}
        <View style={styles.row}>
          <RemoteButton
            icon="remove"
            accessibilityLabel="Volume down"
            style={styles.flex}
            onPressIn={() => void holdStart('VolumeDown')}
            onPressOut={() => void holdEnd('VolumeDown')}
          />
          <RemoteButton
            icon="volume-mute"
            accessibilityLabel="Mute"
            style={styles.flex}
            onPress={() => void send('VolumeMute')}
          />
          <RemoteButton
            icon="add"
            accessibilityLabel="Volume up"
            style={styles.flex}
            onPressIn={() => void holdStart('VolumeUp')}
            onPressOut={() => void holdEnd('VolumeUp')}
          />
        </View>

        {/* App shortcuts */}
        <View style={styles.appsSection}>
          <Text style={styles.sectionLabel}>Apps</Text>
          <AppShortcuts />
        </View>
      </ScrollView>

      <KeyboardModal visible={keyboardVisible} onClose={() => setKeyboardVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  deviceName: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '700',
    flexShrink: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    width: 48,
    height: 48,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: theme.accent,
  },
  hintIcon: {
    marginTop: 1,
  },
  hintTextWrap: {
    flex: 1,
  },
  hintTitle: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  hintBody: {
    color: theme.text,
    fontSize: 12,
    lineHeight: 17,
    opacity: 0.95,
  },
  hintClose: {
    padding: 2,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  flex: {
    flex: 1,
  },
  appsSection: {
    marginTop: 8,
    gap: 8,
  },
  sectionLabel: {
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
