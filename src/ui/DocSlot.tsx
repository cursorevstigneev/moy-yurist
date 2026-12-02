import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { fileStatus } from '@/src/features/cabinet/status';
import {
  captureDocumentPhoto,
  explainMediaError,
  MediaError,
  pickPolicyFile,
} from '@/src/features/cabinet/media';
import type { DocumentFile } from '@/src/features/cabinet/types';
import { StatusBadge } from './StatusBadge';
import { colors, spacing } from './theme';

type Props = {
  label: string;
  file: DocumentFile | null;
  /** When true, show camera + file picker actions (insurance policy). */
  allowFilePick?: boolean;
  onChange: (file: DocumentFile | null) => Promise<void> | void;
  onToggleUnreadable?: (unreadable: boolean) => Promise<void> | void;
};

export function DocSlot({
  label,
  file,
  allowFilePick,
  onChange,
  onToggleUnreadable,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = fileStatus(file);

  const run = async (action: () => Promise<DocumentFile>) => {
    setError(null);
    setBusy(true);
    try {
      const next = await action();
      await onChange(next);
    } catch (e) {
      if (e instanceof MediaError && e.code === 'canceled') {
        return;
      }
      const message = explainMediaError(e);
      if (message) setError(message);
    } finally {
      setBusy(false);
    }
  };

  const onCamera = () => {
    void run(captureDocumentPhoto);
  };

  const onPickFile = () => {
    void run(pickPolicyFile);
  };

  const onReplaceConfirm = (action: () => void) => {
    if (!file) {
      action();
      return;
    }
    Alert.alert('Заменить документ?', 'Текущий файл будет перезаписан.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Заменить', style: 'destructive', onPress: action },
    ]);
  };

  const onClear = () => {
    Alert.alert('Удалить файл?', 'Слот станет пустым.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusy(true);
            try {
              await onChange(null);
            } finally {
              setBusy(false);
            }
          })();
        },
      },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <StatusBadge status={status} compact />
      </View>

      {file ? (
        <View style={styles.previewWrap}>
          {file.kind === 'photo' ? (
            <Image source={{ uri: file.uri }} style={styles.preview} contentFit="cover" />
          ) : (
            <View style={styles.pdfBox}>
              <Text style={styles.pdfTitle}>PDF</Text>
              <Text style={styles.pdfName} numberOfLines={2}>
                {file.name ?? 'Документ.pdf'}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Файл ещё не загружен</Text>
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => onReplaceConfirm(onCamera)}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.primaryAction,
            pressed && styles.pressed,
            busy && styles.disabled,
          ]}
        >
          <Text style={styles.primaryActionLabel}>
            {file ? 'Переснять' : 'Сфотографировать'}
          </Text>
        </Pressable>

        {allowFilePick ? (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => onReplaceConfirm(onPickFile)}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.secondaryAction,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}
          >
            <Text style={styles.secondaryActionLabel}>
              {file ? 'Заменить файлом' : 'Выбрать PDF / файл'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {file ? (
        <View style={styles.secondaryRow}>
          {onToggleUnreadable ? (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void onToggleUnreadable(!file.unreadable)}
            >
              <Text style={styles.link}>
                {file.unreadable ? 'Считать читаемым' : 'Отметить как нечитаемое'}
              </Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" disabled={busy} onPress={onClear}>
            <Text style={styles.dangerLink}>Удалить</Text>
          </Pressable>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  previewWrap: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  preview: {
    width: '100%',
    height: 160,
  },
  pdfBox: {
    minHeight: 96,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 4,
  },
  pdfTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.4,
  },
  pdfName: {
    fontSize: 14,
    color: colors.ink,
  },
  emptyBox: {
    minHeight: 72,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  emptyText: {
    fontSize: 13,
    color: colors.inkFaint,
  },
  actions: {
    gap: spacing.sm,
  },
  actionBtn: {
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primaryAction: {
    backgroundColor: colors.accent,
  },
  primaryActionLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryAction: {
    backgroundColor: colors.accentSoft,
  },
  secondaryActionLabel: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.5,
  },
  secondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  link: {
    fontSize: 13,
    color: colors.inkMuted,
    fontWeight: '500',
  },
  dangerLink: {
    fontSize: 13,
    color: colors.danger,
    fontWeight: '500',
  },
  error: {
    fontSize: 13,
    color: colors.danger,
  },
});
