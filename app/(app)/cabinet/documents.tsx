import { StyleSheet, Text, View } from 'react-native';

import { personalDocLabels } from '@/src/features/cabinet/labels';
import { personalDocumentsStatus } from '@/src/features/cabinet/status';
import { useProfile } from '@/src/features/cabinet/ProfileContext';
import type { PersonalDocKey } from '@/src/features/cabinet/types';
import { DocSlot } from '@/src/ui/DocSlot';
import { Screen } from '@/src/ui/Screen';
import { StatusBadge } from '@/src/ui/StatusBadge';
import { colors, spacing } from '@/src/ui/theme';

const ORDER: PersonalDocKey[] = [
  'driverLicenseFront',
  'driverLicenseBack',
  'passportData',
  'passportRegistration',
];

export default function PersonalDocumentsScreen() {
  const { cabinet, setPersonalDoc, markPersonalDocUnreadable } = useProfile();

  if (!cabinet) {
    return null;
  }

  return (
    <Screen scroll>
      <View style={styles.summary}>
        <Text style={styles.lead}>
          Паспорт хранится в профиле, но для старта ДТП (этап 1) не обязателен. ВУ желательно.
        </Text>
        <StatusBadge status={personalDocumentsStatus(cabinet.documents)} />
      </View>

      <View style={styles.list}>
        {ORDER.map((key) => (
          <DocSlot
            key={key}
            label={personalDocLabels[key]}
            file={cabinet.documents[key]}
            onChange={(file) => setPersonalDoc(key, file)}
            onToggleUnreadable={(unreadable) =>
              markPersonalDocUnreadable(key, unreadable)
            }
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  lead: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  list: {
    gap: spacing.md,
  },
});
