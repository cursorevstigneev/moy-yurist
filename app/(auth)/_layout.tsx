import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/src/features/auth/AuthContext';
import { colors } from '@/src/ui/theme';

export default function AuthLayout() {
  const { status, isNewUserPendingProfile } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (status === 'signedIn' && !isNewUserPendingProfile) {
    return <Redirect href="/(app)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
        headerBackTitle: 'Назад',
      }}
    >
      <Stack.Screen name="phone" options={{ title: 'Вход' }} />
      <Stack.Screen name="otp" options={{ title: 'Код из SMS' }} />
      <Stack.Screen name="profile" options={{ title: 'Профиль', headerBackVisible: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
