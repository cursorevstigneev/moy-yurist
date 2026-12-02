import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { vehicleDocLabels } from '@/src/features/cabinet/labels';
import {
  dtpReadinessHint,
  isVehicleDtpReady,
  vehicleFillStatus,
  vehicleSlotKeys,
} from '@/src/features/cabinet/status';
import { useProfile } from '@/src/features/cabinet/ProfileContext';
import type { VehicleDocKey } from '@/src/features/cabinet/types';
import { Button } from '@/src/ui/Button';
import { DocSlot } from '@/src/ui/DocSlot';
import { Screen } from '@/src/ui/Screen';
import { StatusBadge } from '@/src/ui/StatusBadge';
import { TextField } from '@/src/ui/TextField';
import { colors, spacing } from '@/src/ui/theme';

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    getVehicle,
    updateVehicle,
    removeVehicle,
    setVehicleDoc,
    markVehicleDocUnreadable,
  } = useProfile();

  const vehicleId = typeof id === 'string' ? id : '';
  const vehicle = getVehicle(vehicleId);
  const [title, setTitle] = useState('');
  const [plate, setPlate] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  useEffect(() => {
    if (!vehicle) return;
    setTitle(vehicle.title);
    setPlate(vehicle.plate ?? '');
  }, [vehicle?.id, vehicle?.title, vehicle?.plate]);

  const slotKeys = useMemo(
    () => (vehicle ? vehicleSlotKeys(vehicle) : []),
    [vehicle],
  );

  if (!vehicle) {
    return (
      <Screen>
        <Text style={styles.missing}>Автомобиль не найден</Text>
        <Button title="К списку" onPress={() => router.replace('/(app)/cabinet')} />
      </Screen>
    );
  }

  const dtpReady = isVehicleDtpReady(vehicle);

  const onSaveMeta = async () => {
    setSavingMeta(true);
    try {
      await updateVehicle(vehicle.id, {
        title,
        plate,
      });
    } finally {
      setSavingMeta(false);
    }
  };

  const onToggleRegistered = async (registered: boolean) => {
    await updateVehicle(vehicle.id, { registered });
  };

  const onDelete = () => {
    Alert.alert('Удалить автомобиль?', 'Документы этого ТС будут удалены из профиля.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await removeVehicle(vehicle.id);
            router.replace('/(app)/cabinet');
          })();
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <StatusBadge status={vehicleFillStatus(vehicle)} />
          <View
            style={[styles.dtpChip, dtpReady ? styles.dtpReady : styles.dtpPending]}
          >
            <Text
              style={[
                styles.dtpChipText,
                dtpReady ? styles.dtpReadyText : styles.dtpPendingText,
              ]}
            >
              {dtpReady ? 'Готово к ДТП' : 'Не готово к ДТП'}
            </Text>
          </View>
        </View>
        <Text style={styles.hint}>{dtpReadinessHint(vehicle)}</Text>
      </View>

      <View style={styles.form}>
        <TextField label="Название" value={title} onChangeText={setTitle} />
        <TextField
          label="Госномер"
          value={plate}
          onChangeText={setPlate}
          autoCapitalize="characters"
          hint="Необязательно"
        />
        <Button
          title="Сохранить данные"
          onPress={onSaveMeta}
          loading={savingMeta}
          variant="secondary"
        />
      </View>

      <View style={styles.toggleBlock}>
        <Text style={styles.toggleLabel}>Статус учёта</Text>
        <View style={styles.toggleRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => void onToggleRegistered(true)}
            style={[styles.toggle, vehicle.registered && styles.toggleActive]}
          >
            <Text
              style={[
                styles.toggleText,
                vehicle.registered && styles.toggleTextActive,
              ]}
            >
              На учёте
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void onToggleRegistered(false)}
            style={[styles.toggle, !vehicle.registered && styles.toggleActive]}
          >
            <Text
              style={[
                styles.toggleText,
                !vehicle.registered && styles.toggleTextActive,
              ]}
            >
              Не на учёте
            </Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.docsTitle}>Документы автомобиля</Text>
      <View style={styles.list}>
        {slotKeys.map((key) => (
          <DocSlot
            key={key}
            label={vehicleDocLabels[key as VehicleDocKey]}
            file={vehicle[key as VehicleDocKey]}
            allowFilePick={key === 'osago' || key === 'kasko'}
            onChange={(file) => setVehicleDoc(vehicle.id, key as VehicleDocKey, file)}
            onToggleUnreadable={(unreadable) =>
              markVehicleDocUnreadable(vehicle.id, key as VehicleDocKey, unreadable)
            }
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Button title="Удалить автомобиль" onPress={onDelete} variant="ghost" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  missing: {
    fontSize: 16,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
  },
  summary: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
  },
  dtpChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dtpReady: {
    backgroundColor: '#E8F6EE',
  },
  dtpPending: {
    backgroundColor: colors.banner,
  },
  dtpChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dtpReadyText: {
    color: colors.success,
  },
  dtpPendingText: {
    color: '#7A5C00',
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkMuted,
  },
  form: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  toggleBlock: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  toggle: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  toggleActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.inkMuted,
  },
  toggleTextActive: {
    color: colors.accent,
  },
  docsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  list: {
    gap: spacing.md,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
