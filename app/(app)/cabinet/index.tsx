import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  countFilledSlots,
  isVehicleDtpReady,
  personalDocumentsStatus,
  vehicleFillStatus,
  vehicleSlotKeys,
} from '@/src/features/cabinet/status';
import { useProfile } from '@/src/features/cabinet/ProfileContext';
import { Button } from '@/src/ui/Button';
import { Screen } from '@/src/ui/Screen';
import { StatusBadge } from '@/src/ui/StatusBadge';
import { colors, spacing } from '@/src/ui/theme';

export default function CabinetHubScreen() {
  const { ready, cabinet } = useProfile();

  if (!ready || !cabinet) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const docsStatus = personalDocumentsStatus(cabinet.documents);
  const docsCount = countFilledSlots([
    cabinet.documents.driverLicenseFront,
    cabinet.documents.driverLicenseBack,
    cabinet.documents.passportData,
    cabinet.documents.passportRegistration,
  ]);

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Храните документы и автомобили здесь. Можно заполнять постепенно — полный комплект
        не обязателен.
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/(app)/cabinet/documents')}
        style={({ pressed }) => [styles.sectionCard, pressed && styles.pressed]}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Мои документы</Text>
          <StatusBadge status={docsStatus} compact />
        </View>
        <Text style={styles.sectionBody}>
          Водительское удостоверение (2 стороны) и паспорт (данные + прописка)
        </Text>
        <Text style={styles.sectionMeta}>
          Заполнено {docsCount.filled} из {docsCount.total}
        </Text>
      </Pressable>

      <View style={styles.vehiclesHeader}>
        <Text style={styles.sectionTitle}>Авто</Text>
        <Text style={styles.sectionMeta}>{cabinet.vehicles.length} шт.</Text>
      </View>

      {cabinet.vehicles.length === 0 ? (
        <View style={styles.emptyVehicles}>
          <Text style={styles.emptyTitle}>Пока нет автомобилей</Text>
          <Text style={styles.sectionBody}>
            Добавьте ТС, чтобы загрузить СТС, ОСАГО, при необходимости КАСКО и ПТС с ДКП.
          </Text>
        </View>
      ) : (
        <View style={styles.vehicleList}>
          {cabinet.vehicles.map((vehicle) => {
            const slots = vehicleSlotKeys(vehicle);
            const count = countFilledSlots(slots.map((key) => vehicle[key]));
            const dtpReady = isVehicleDtpReady(vehicle);

            return (
              <Pressable
                key={vehicle.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/(app)/cabinet/vehicle/[id]',
                    params: { id: vehicle.id },
                  })
                }
                style={({ pressed }) => [styles.vehicleCard, pressed && styles.pressed]}
              >
                <View style={styles.sectionHeader}>
                  <View style={styles.vehicleTitles}>
                    <Text style={styles.vehicleTitle}>{vehicle.title}</Text>
                    {vehicle.plate ? (
                      <Text style={styles.plate}>{vehicle.plate}</Text>
                    ) : null}
                  </View>
                  <StatusBadge status={vehicleFillStatus(vehicle)} compact />
                </View>
                <Text style={styles.sectionBody}>
                  {vehicle.registered ? 'На учёте' : 'Не на учёте'} · заполнено{' '}
                  {count.filled} из {count.total}
                </Text>
                <View
                  style={[
                    styles.dtpHint,
                    dtpReady ? styles.dtpReady : styles.dtpPending,
                  ]}
                >
                  <Text
                    style={[
                      styles.dtpHintText,
                      dtpReady ? styles.dtpReadyText : styles.dtpPendingText,
                    ]}
                  >
                    {dtpReady
                      ? 'Готово к старту ДТП (этап 1)'
                      : 'Не готово к старту ДТП'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.footer}>
        <Button
          title="Добавить автомобиль"
          onPress={() => router.push('/(app)/cabinet/vehicle/new')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  lead: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    marginBottom: spacing.lg,
  },
  sectionCard: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  sectionMeta: {
    fontSize: 13,
    color: colors.inkFaint,
    fontWeight: '500',
  },
  vehiclesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  emptyVehicles: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  vehicleList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  vehicleCard: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    gap: spacing.sm,
  },
  vehicleTitles: {
    flex: 1,
    gap: 2,
  },
  vehicleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  plate: {
    fontSize: 13,
    color: colors.inkMuted,
    letterSpacing: 0.4,
  },
  dtpHint: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  dtpReady: {
    backgroundColor: '#E8F6EE',
  },
  dtpPending: {
    backgroundColor: colors.banner,
  },
  dtpHintText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dtpReadyText: {
    color: colors.success,
  },
  dtpPendingText: {
    color: '#7A5C00',
  },
  pressed: {
    opacity: 0.92,
  },
  footer: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
