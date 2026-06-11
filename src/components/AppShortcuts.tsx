import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRoku } from '../context/RokuContext';
import { theme } from '../theme';

export function AppShortcuts() {
  const { apps, launchApp, iconUrl } = useRoku();

  if (apps.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {apps.map((app) => {
        const uri = iconUrl(app.id);
        return (
          <Pressable
            key={app.id}
            accessibilityLabel={`Launch ${app.name}`}
            style={styles.tile}
            onPress={() => void launchApp(app.id)}
          >
            <View style={styles.iconWrap}>
              {uri ? (
                <Image source={{ uri }} style={styles.icon} resizeMode="cover" />
              ) : (
                <View style={[styles.icon, styles.iconFallback]} />
              )}
            </View>
            <Text numberOfLines={1} style={styles.label}>
              {app.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 12,
  },
  tile: {
    width: 72,
    alignItems: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: theme.surfaceRaised,
  },
  icon: {
    width: '100%',
    height: '100%',
  },
  iconFallback: {
    backgroundColor: theme.surface,
  },
  label: {
    marginTop: 6,
    color: theme.textMuted,
    fontSize: 11,
    textAlign: 'center',
  },
});
