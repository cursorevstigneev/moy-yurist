import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthApiError } from '@/src/features/auth/types';
import { useAuth } from '@/src/features/auth/AuthContext';
import { formatRuPhoneMask, isValidRuPhone, normalizeRuPhone } from '@/src/features/auth/phone';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { TextField } from '@/src/ui/TextField';
import { colors, spacing } from '@/src/ui/theme';

export default function PhoneScreen() {
  const { requestOtp } = useAuth();
  const [phoneDisplay, setPhoneDisplay] = useState('+7');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onChangePhone = (text: string) => {
    setError(null);
    setPhoneDisplay(formatRuPhoneMask(text));
  };

  const onSubmit = async () => {
    setError(null);
    if (!isValidRuPhone(phoneDisplay)) {
      setError('Введите номер в формате +7 (999) 123-45-67');
      return;
    }

    const phone = normalizeRuPhone(phoneDisplay)!;
    setLoading(true);
    try {
      await requestOtp(phone);
      router.push({ pathname: '/(auth)/otp', params: { phone } });
    } catch (e) {
      if (e instanceof AuthApiError) {
        setError(e.message);
      } else {
        setError('Не удалось отправить код. Проверьте соединение');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.brand}>Мой юрист</Text>
        <Text style={styles.title}>Вход по телефону</Text>
        <Text style={styles.subtitle}>
          Укажите номер — пришлём SMS с кодом для входа или регистрации
        </Text>
      </View>

      <TextField
        label="Номер телефона"
        value={phoneDisplay}
        onChangeText={onChangePhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={18}
        error={error}
        hint="Российский номер, маска +7"
      />

      <View style={styles.footer}>
        <Button
          title="Получить код"
          onPress={onSubmit}
          loading={loading}
          disabled={!isValidRuPhone(phoneDisplay)}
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
  brand: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.ink,
    marginTop: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
