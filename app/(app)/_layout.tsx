import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/src/features/auth/AuthContext';
import { ProfileProvider } from '@/src/features/cabinet/ProfileContext';
import { colors } from '@/src/ui/theme';

export default function AppLayout() {
  const { status, isNewUserPendingProfile } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (status === 'signedOut') {
    return <Redirect href="/(auth)/phone" />;
  }

  if (isNewUserPendingProfile) {
    return <Redirect href="/(auth)/profile" />;
  }

  return (
    <ProfileProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.ink,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Мой юрист' }} />
        <Stack.Screen name="cabinet/index" options={{ title: 'Личный кабинет' }} />
        <Stack.Screen name="cabinet/documents" options={{ title: 'Мои документы' }} />
        <Stack.Screen name="cabinet/vehicle/new" options={{ title: 'Новый автомобиль' }} />
        <Stack.Screen name="cabinet/vehicle/[id]" options={{ title: 'Автомобиль' }} />
      </Stack>
    </ProfileProvider>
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
