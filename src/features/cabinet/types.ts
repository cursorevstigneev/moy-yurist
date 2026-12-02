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
  policy: DocumentFile | null;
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
    policy: null,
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
