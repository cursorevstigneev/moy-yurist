import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useProfile } from '@/src/features/cabinet/ProfileContext';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { TextField } from '@/src/ui/TextField';
import { colors, spacing } from '@/src/ui/theme';

export default function NewVehicleScreen() {
  const { addVehicle } = useProfile();
  const [title, setTitle] = useState('');
  const [plate, setPlate] = useState('');
  const [registered, setRegistered] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null);
    if (!title.trim()) {
      setError('Укажите название автомобиля');
      return;
    }

    setLoading(true);
    try {
      const vehicle = await addVehicle({
        title,
        plate,
        registered,
      });
      router.replace({
        pathname: '/(app)/cabinet/vehicle/[id]',
        params: { id: vehicle.id },
      });
    } catch {
      setError('Не удалось сохранить автомобиль');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Добавьте автомобиль. Документы можно загрузить сразу или позже.
      </Text>

      <View style={styles.form}>
        <TextField
          label="Название"
          value={title}
          onChangeText={(text) => {
            setError(null);
            setTitle(text);
          }}
          placeholder="Например, Toyota Camry"
          autoCapitalize="words"
          error={error}
        />

        <TextField
          label="Госномер"
          value={plate}
          onChangeText={setPlate}
          placeholder="А123ВС777"
          autoCapitalize="characters"
          hint="Необязательно"
        />

        <View style={styles.toggleBlock}>
          <Text style={styles.toggleLabel}>Статус учёта</Text>
          <View style={styles.toggleRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setRegistered(true)}
              style={[styles.toggle, registered && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, registered && styles.toggleTextActive]}>
                На учёте
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setRegistered(false)}
              style={[styles.toggle, !registered && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, !registered && styles.toggleTextActive]}>
                Не на учёте
              </Text>
            </Pressable>
          </View>
          <Text style={styles.hint}>
            Если ТС не на учёте, понадобятся ПТС (2 стороны) и ДКП вместо или в дополнение к
            СТС.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Сохранить" onPress={onSubmit} loading={loading} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
  },
  form: {
    gap: spacing.lg,
  },
  toggleBlock: {
    gap: spacing.sm,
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
  hint: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkMuted,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
