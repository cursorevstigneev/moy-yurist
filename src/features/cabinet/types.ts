export type DocFillStatus = 'empty' | 'uploaded' | 'unreadable';

export type DocumentFile = {
  uri: string;
  mimeType: string | null;
  name: string | null;
  kind: 'photo' | 'pdf';
  uploadedAt: number;
  /** Mock/manual flag until OCR exists */
  unreadable: boolean;
};

export type PersonalDocuments = {
  driverLicenseFront: DocumentFile | null;
  driverLicenseBack: DocumentFile | null;
  passportData: DocumentFile | null;
  passportRegistration: DocumentFile | null;
};

export type PersonalDocKey = keyof PersonalDocuments;

export type VehicleDocuments = {
  stsFront: DocumentFile | null;
  stsBack: DocumentFile | null;
  /** ОСАГО — желательно, не блокирует старт ДТП */
  osago: DocumentFile | null;
  /** КАСКО — опционально, если есть */
  kasko: DocumentFile | null;
  ptsFront: DocumentFile | null;
  ptsBack: DocumentFile | null;
  dkp: DocumentFile | null;
};

export type VehicleDocKey = keyof VehicleDocuments;

export type Vehicle = VehicleDocuments & {
  id: string;
  title: string;
  plate: string | null;
  /** false = ТС не на учёте → нужны ПТС + ДКП */
  registered: boolean;
  createdAt: number;
  updatedAt: number;
};

export type ClientCabinet = {
  userId: string;
  documents: PersonalDocuments;
  vehicles: Vehicle[];
};

export function emptyPersonalDocuments(): PersonalDocuments {
  return {
    driverLicenseFront: null,
    driverLicenseBack: null,
    passportData: null,
    passportRegistration: null,
  };
}

export function emptyVehicleDocuments(): VehicleDocuments {
  return {
    stsFront: null,
    stsBack: null,
    osago: null,
    kasko: null,
    ptsFront: null,
    ptsBack: null,
    dkp: null,
  };
}

export function createEmptyCabinet(userId: string): ClientCabinet {
  return {
    userId,
    documents: emptyPersonalDocuments(),
    vehicles: [],
  };
}

type LegacyVehicle = Partial<VehicleDocuments> & {
  policy?: DocumentFile | null;
  id: string;
  title: string;
  plate: string | null;
  registered: boolean;
  createdAt: number;
  updatedAt: number;
};

/** Normalize persisted vehicles: legacy `policy` → `osago`. */
export function normalizeCabinet(raw: ClientCabinet): ClientCabinet {
  return {
    ...raw,
    documents: {
      ...emptyPersonalDocuments(),
      ...raw.documents,
    },
    vehicles: (raw.vehicles ?? []).map((vehicle) => {
      const legacy = vehicle as LegacyVehicle;
      const docs = emptyVehicleDocuments();
      return {
        ...vehicle,
        ...docs,
        stsFront: legacy.stsFront ?? null,
        stsBack: legacy.stsBack ?? null,
        osago: legacy.osago ?? legacy.policy ?? null,
        kasko: legacy.kasko ?? null,
        ptsFront: legacy.ptsFront ?? null,
        ptsBack: legacy.ptsBack ?? null,
        dkp: legacy.dkp ?? null,
      };
    }),
  };
}
