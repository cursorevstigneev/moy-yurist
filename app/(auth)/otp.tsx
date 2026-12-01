import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MOCK_OTP_CODE, OTP_RESEND_SEC } from '@/src/features/auth/api';
import { AuthApiError } from '@/src/features/auth/types';
import { useAuth } from '@/src/features/auth/AuthContext';
import { formatRuPhoneMask } from '@/src/features/auth/phone';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { TextField } from '@/src/ui/TextField';
import { colors, spacing } from '@/src/ui/theme';

export default function OtpScreen() {
  const { phone: phoneParam } = useLocalSearchParams<{ phone?: string }>();
  const phone = typeof phoneParam === 'string' ? phoneParam : '';
  const { requestOtp, verifyOtp } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(OTP_RESEND_SEC);

  const phoneLabel = useMemo(
    () => (phone ? formatRuPhoneMask(phone) : '—'),
    [phone],
  );

  useEffect(() => {
    if (!phone) {
      router.replace('/(auth)/phone');
    }
  }, [phone]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const onVerify = async () => {
    setError(null);
    const digits = code.replace(/\D/g, '');
    if (digits.length < 4) {
      setError('Введите код из SMS');
      return;
    }

    setLoading(true);
    try {
      const { isNewUser } = await verifyOtp(phone, digits);
      if (isNewUser) {
        router.replace('/(auth)/profile');
      } else {
        router.replace('/(app)');
      }
    } catch (e) {
      if (e instanceof AuthApiError) {
        setError(e.message);
      } else {
        setError('Не удалось проверить код. Попробуйте ещё раз');
      }
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (cooldown > 0) return;
    setError(null);
    setResendLoading(true);
    try {
      await requestOtp(phone);
      setCooldown(OTP_RESEND_SEC);
      setCode('');
    } catch (e) {
      if (e instanceof AuthApiError) {
        setError(e.message);
      } else {
        setError('Не удалось отправить код повторно');
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>Код из SMS</Text>
        <Text style={styles.subtitle}>
          Отправили сообщение на {phoneLabel}. Введите код, чтобы продолжить.
        </Text>
      </View>

      {__DEV__ ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Dev: код {MOCK_OTP_CODE}</Text>
        </View>
      ) : null}

      <TextField
        label="Код подтверждения"
        value={code}
        onChangeText={(t) => {
          setError(null);
          setCode(t.replace(/\D/g, '').slice(0, 6));
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={6}
        error={error}
        placeholder="0000"
      />

      <View style={styles.footer}>
        <Button
          title="Подтвердить"
          onPress={onVerify}
          loading={loading}
          disabled={code.replace(/\D/g, '').length < 4}
        />
        <Button
          title={
            cooldown > 0
              ? `Отправить снова через ${cooldown} с`
              : 'Отправить код снова'
          }
          onPress={onResend}
          loading={resendLoading}
          disabled={cooldown > 0}
          variant="ghost"
          style={styles.resend}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.lg,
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
  banner: {
    backgroundColor: colors.banner,
    borderColor: colors.bannerBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: spacing.lg,
  },
  bannerText: {
    color: colors.ink,
    fontWeight: '600',
    fontSize: 14,
  },
  footer: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  resend: {
    marginTop: spacing.xs,
  },
});
