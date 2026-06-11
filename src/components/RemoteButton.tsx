import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  GestureResponderEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { theme } from '../theme';

export type RemoteButtonVariant = 'default' | 'accent' | 'circle';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export type RemoteButtonProps = {
  label?: string;
  icon?: IoniconName;
  iconSize?: number;
  variant?: RemoteButtonVariant;
  onPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function RemoteButton({
  label,
  icon,
  iconSize = 24,
  variant = 'default',
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  style,
  accessibilityLabel,
}: RemoteButtonProps) {
  const tap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handlePressIn = (_e: GestureResponderEvent) => {
    tap();
    onPressIn?.();
  };

  const handlePress = () => {
    onPress?.();
  };

  const isAccent = variant === 'accent';
  const isCircle = variant === 'circle';
  const contentColor = theme.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [
        styles.base,
        isCircle ? styles.circle : styles.rounded,
        isAccent ? styles.accent : styles.surface,
        pressed && (isAccent ? styles.accentPressed : styles.pressed),
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon ? <Ionicons name={icon} size={iconSize} color={contentColor} /> : null}
        {label ? (
          <Text style={[styles.label, icon ? styles.labelWithIcon : null]}>{label}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rounded: {
    borderRadius: 16,
    minWidth: 64,
  },
  circle: {
    borderRadius: 999,
    width: 64,
    height: 64,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  surface: {
    backgroundColor: theme.surfaceRaised,
  },
  accent: {
    backgroundColor: theme.accent,
  },
  pressed: {
    backgroundColor: theme.surface,
    opacity: 0.85,
  },
  accentPressed: {
    backgroundColor: theme.accentPressed,
  },
  disabled: {
    opacity: 0.4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
  labelWithIcon: {
    marginLeft: 8,
  },
});
