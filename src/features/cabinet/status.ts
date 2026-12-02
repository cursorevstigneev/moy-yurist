import type {
  ClientCabinet,
  DocFillStatus,
  DocumentFile,
  PersonalDocuments,
  Vehicle,
  VehicleDocuments,
} from './types';

export function fileStatus(file: DocumentFile | null | undefined): DocFillStatus {
  if (!file) return 'empty';
  if (file.unreadable) return 'unreadable';
  return 'uploaded';
}

export function isUploaded(file: DocumentFile | null | undefined): boolean {
  return fileStatus(file) === 'uploaded';
}

/** Aggregate fill for a set of slots (worst wins: empty > unreadable > uploaded). */
export function aggregateStatus(
  files: Array<DocumentFile | null | undefined>,
): DocFillStatus {
  if (files.length === 0) return 'empty';
  const statuses = files.map(fileStatus);
  if (statuses.every((s) => s === 'uploaded')) return 'uploaded';
  if (statuses.every((s) => s === 'empty')) return 'empty';
  if (statuses.some((s) => s === 'unreadable')) return 'unreadable';
  return 'empty';
}

export function personalDocumentsStatus(docs: PersonalDocuments): DocFillStatus {
  return aggregateStatus([
    docs.driverLicenseFront,
    docs.driverLicenseBack,
    docs.passportData,
    docs.passportRegistration,
  ]);
}

export function vehicleDocumentsList(vehicle: Vehicle): Array<DocumentFile | null> {
  const base: Array<DocumentFile | null> = [
    vehicle.stsFront,
    vehicle.stsBack,
    vehicle.osago,
    vehicle.kasko,
  ];
  if (!vehicle.registered) {
    base.push(vehicle.ptsFront, vehicle.ptsBack, vehicle.dkp);
  }
  return base;
}

export function vehicleFillStatus(vehicle: Vehicle): DocFillStatus {
  return aggregateStatus(vehicleDocumentsList(vehicle));
}

/**
 * DTP stage-1 readiness for a vehicle (indicator only).
 * Needs STS both sides, or (if unregistered) PTS both sides + DKP.
 * Passport / VU / ОСАГО / КАСКО do not gate.
 */
export function isVehicleDtpReady(vehicle: Vehicle): boolean {
  const stsOk = isUploaded(vehicle.stsFront) && isUploaded(vehicle.stsBack);
  if (stsOk) return true;

  if (!vehicle.registered) {
    return (
      isUploaded(vehicle.ptsFront) &&
      isUploaded(vehicle.ptsBack) &&
      isUploaded(vehicle.dkp)
    );
  }

  return false;
}

export function dtpReadinessHint(vehicle: Vehicle): string {
  if (isVehicleDtpReady(vehicle)) {
    return 'Готово к старту ДТП (этап 1): есть СТС или ПТС+ДКП';
  }

  if (vehicle.registered) {
    return 'Для старта ДТП загрузите СТС с двух сторон';
  }

  const missing: string[] = [];
  if (!isUploaded(vehicle.ptsFront)) missing.push('ПТС (лицевая)');
  if (!isUploaded(vehicle.ptsBack)) missing.push('ПТС (оборот)');
  if (!isUploaded(vehicle.dkp)) missing.push('ДКП');

  const stsPartial =
    isUploaded(vehicle.stsFront) || isUploaded(vehicle.stsBack)
      ? 'либо дозагрузите СТС с двух сторон'
      : 'либо загрузите СТС с двух сторон';

  return `Для старта ДТП нужны ПТС+ДКП (${missing.join(', ')}) ${stsPartial}`;
}

export function cabinetSummary(cabinet: ClientCabinet): {
  docsStatus: DocFillStatus;
  vehicleCount: number;
  dtpReadyCount: number;
} {
  return {
    docsStatus: personalDocumentsStatus(cabinet.documents),
    vehicleCount: cabinet.vehicles.length,
    dtpReadyCount: cabinet.vehicles.filter(isVehicleDtpReady).length,
  };
}

export function countFilledSlots(files: Array<DocumentFile | null | undefined>): {
  filled: number;
  total: number;
} {
  const total = files.length;
  const filled = files.filter((f) => fileStatus(f) !== 'empty').length;
  return { filled, total };
}

export function vehicleSlotKeys(vehicle: Pick<Vehicle, 'registered'>): Array<keyof VehicleDocuments> {
  const keys: Array<keyof VehicleDocuments> = [
    'stsFront',
    'stsBack',
    'osago',
    'kasko',
  ];
  if (!vehicle.registered) {
    keys.push('ptsFront', 'ptsBack', 'dkp');
  }
  return keys;
}
