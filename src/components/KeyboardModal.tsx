import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useRoku } from '../context/RokuContext';
import { theme } from '../theme';

export type KeyboardModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function KeyboardModal({ visible, onClose }: KeyboardModalProps) {
  const { search } = useRoku();
  const [text, setText] = useState('');

  const submit = () => {
    const term = text.trim();
    if (term.length === 0) {
      return;
    }
    void search(term);
    setText('');
    onClose();
  };

  const handleClose = () => {
    setText('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Search your TV</Text>
            <Pressable accessibilityLabel="Close search" onPress={handleClose}>
              <Ionicons name="close" size={24} color={theme.textMuted} />
            </Pressable>
          </View>
          <Text style={styles.hint}>
            Searches movies, shows, and channels across your Roku TV.
          </Text>
          <TextInput
            autoFocus
            value={text}
            onChangeText={setText}
            onSubmitEditing={submit}
            placeholder="e.g. Stranger Things"
            placeholderTextColor={theme.textMuted}
            style={styles.input}
            autoCorrect={false}
            returnKeyType="search"
          />
          <Pressable
            accessibilityLabel="Search"
            style={[styles.button, text.trim().length === 0 && styles.buttonDisabled]}
            disabled={text.trim().length === 0}
            onPress={submit}
          >
            <Ionicons name="search" size={18} color={theme.text} />
            <Text style={styles.buttonText}>Search</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '700',
  },
  hint: {
    color: theme.textMuted,
    fontSize: 13,
    marginBottom: 16,
  },
  input: {
    backgroundColor: theme.surfaceRaised,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: theme.text,
    fontSize: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: theme.accent,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
