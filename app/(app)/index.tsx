import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/src/features/auth/AuthContext';
import { formatRuPhoneMask } from '@/src/features/auth/phone';
import { useProfile } from '@/src/features/cabinet/ProfileContext';
import { cabinetSummary } from '@/src/features/cabinet/status';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { StatusBadge } from '@/src/ui/StatusBadge';
import { colors, spacing } from '@/src/ui/theme';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { ready, cabinet } = useProfile();
  const summary = cabinet ? cabinetSummary(cabinet) : null;

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.brand}>Мой юрист</Text>
        <Text style={styles.title}>Главная</Text>
        <Text style={styles.body}>
          Разделы ДТП и услуг появятся позже. Сейчас можно заполнить личный кабинет:
          документы и автомобили.
        </Text>
      </View>

      <View style={styles.meta}>
        <Text style={styles.metaLabel}>Профиль</Text>
        <Text style={styles.metaValue}>{user?.name ?? '—'}</Text>
        <Text style={styles.metaPhone}>
          {user?.phone ? formatRuPhoneMask(user.phone) : '—'}
        </Text>
      </View>

      <View style={styles.cabinetCard}>
        <View style={styles.cabinetHeader}>
          <Text style={styles.cabinetTitle}>Личный кабинет</Text>
          {summary ? <StatusBadge status={summary.docsStatus} compact /> : null}
        </View>
        <Text style={styles.cabinetBody}>
          {ready && summary
            ? `Авто: ${summary.vehicleCount} · готовы к ДТП: ${summary.dtpReadyCount}`
            : 'Загрузка профиля…'}
        </Text>
        <Button
          title="Открыть личный кабинет"
          onPress={() => router.push('/(app)/cabinet')}
          style={styles.cabinetButton}
        />
      </View>

      <View style={styles.footer}>
        <Button title="Выйти" onPress={() => void signOut()} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.ink,
    marginTop: spacing.md,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    marginTop: spacing.xs,
  },
  meta: {
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  metaValue: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.ink,
  },
  metaPhone: {
    fontSize: 15,
    color: colors.inkMuted,
  },
  cabinetCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  cabinetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cabinetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  cabinetBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  cabinetButton: {
    marginTop: spacing.xs,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
