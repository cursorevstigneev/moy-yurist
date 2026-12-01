import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthApiError } from '@/src/features/auth/types';
import { useAuth } from '@/src/features/auth/AuthContext';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { TextField } from '@/src/ui/TextField';
import { colors, spacing } from '@/src/ui/theme';

export default function ProfileScreen() {
  const { status, isNewUserPendingProfile, completeProfile, user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (status === 'signedOut') {
    return <Redirect href="/(auth)/phone" />;
  }

  if (status === 'signedIn' && !isNewUserPendingProfile) {
    return <Redirect href="/(app)" />;
  }

  const onSubmit = async () => {
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Укажите, как к вам обращаться');
      return;
    }

    setLoading(true);
    try {
      await completeProfile({
        name: trimmed,
        email: email.trim() || undefined,
      });
      router.replace('/(app)');
    } catch (e) {
      if (e instanceof AuthApiError) {
        setError(e.message);
      } else {
        setError('Не удалось сохранить профиль');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>Как к вам обращаться?</Text>
        <Text style={styles.subtitle}>
          Коротко заполните профиль — дальше откроется приложение
        </Text>
      </View>

      <View style={styles.fields}>
        <TextField
          label="Имя"
          value={name}
          onChangeText={(t) => {
            setError(null);
            setName(t);
          }}
          autoComplete="name"
          textContentType="name"
          placeholder="Иван"
          error={error}
        />
        <TextField
          label="Email (необязательно)"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          placeholder="name@example.com"
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Продолжить"
          onPress={onSubmit}
          loading={loading}
          disabled={!name.trim()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.ink,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
  },
  fields: {
    gap: spacing.lg,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
