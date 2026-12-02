import { StyleSheet, Text, View } from 'react-native';

import { statusLabels } from '@/src/features/cabinet/labels';
import type { DocFillStatus } from '@/src/features/cabinet/types';
import { colors } from './theme';

type Props = {
  status: DocFillStatus;
  compact?: boolean;
};

export function StatusBadge({ status, compact }: Props) {
  return (
    <View
      style={[
        styles.badge,
        status === 'empty' && styles.empty,
        status === 'uploaded' && styles.uploaded,
        status === 'unreadable' && styles.unreadable,
        compact && styles.compact,
      ]}
    >
      <Text
        style={[
          styles.label,
          status === 'empty' && styles.labelEmpty,
          status === 'uploaded' && styles.labelUploaded,
          status === 'unreadable' && styles.labelUnreadable,
          compact && styles.labelCompact,
        ]}
      >
        {statusLabels[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  empty: {
    backgroundColor: colors.bg,
    borderColor: colors.border,
  },
  uploaded: {
    backgroundColor: '#E8F6EE',
    borderColor: '#B7E0C6',
  },
  unreadable: {
    backgroundColor: colors.dangerSoft,
    borderColor: '#F0B4B4',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 11,
  },
  labelEmpty: {
    color: colors.inkMuted,
  },
  labelUploaded: {
    color: colors.success,
  },
  labelUnreadable: {
    color: colors.danger,
  },
});
