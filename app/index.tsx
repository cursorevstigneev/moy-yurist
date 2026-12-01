import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/src/features/auth/AuthContext';
import { colors } from '@/src/ui/theme';

export default function Index() {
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

  return <Redirect href="/(app)" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
