import type { DocFillStatus, PersonalDocKey, VehicleDocKey } from './types';

export const personalDocLabels: Record<PersonalDocKey, string> = {
  driverLicenseFront: 'ВУ — лицевая сторона',
  driverLicenseBack: 'ВУ — оборотная сторона',
  passportData: 'Паспорт — страница с данными',
  passportRegistration: 'Паспорт — прописка',
};

export const vehicleDocLabels: Record<VehicleDocKey, string> = {
  stsFront: 'СТС — лицевая сторона',
  stsBack: 'СТС — оборотная сторона',
  osago: 'Полис ОСАГО',
  kasko: 'Полис КАСКО (если есть)',
  ptsFront: 'ПТС — лицевая сторона',
  ptsBack: 'ПТС — оборотная сторона',
  dkp: 'ДКП (договор купли-продажи)',
};

export const statusLabels: Record<DocFillStatus, string> = {
  empty: 'Пусто',
  uploaded: 'Загружено',
  unreadable: 'Нечитаемо',
};
