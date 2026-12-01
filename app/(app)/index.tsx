import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/src/features/auth/AuthContext';
import { formatRuPhoneMask } from '@/src/features/auth/phone';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { colors, spacing } from '@/src/ui/theme';

export default function HomeStubScreen() {
  const { user, signOut } = useAuth();

  return (
    <Screen>
      <View style={styles.card}>
        <Text style={styles.brand}>Мой юрист</Text>
        <Text style={styles.title}>Главная</Text>
        <Text style={styles.body}>
          Вы вошли. Дальше появятся разделы: ДТП, регистрация ТС, страховка и другие
          услуги.
        </Text>

        <View style={styles.meta}>
          <Text style={styles.metaLabel}>Профиль</Text>
          <Text style={styles.metaValue}>{user?.name ?? '—'}</Text>
          <Text style={styles.metaPhone}>
            {user?.phone ? formatRuPhoneMask(user.phone) : '—'}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Выйти" onPress={() => void signOut()} variant="secondary" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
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
  footer: {
    marginTop: spacing.lg,
  },
});
