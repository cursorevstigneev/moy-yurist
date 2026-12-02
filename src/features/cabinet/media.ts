import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import type { DocumentFile } from './types';

export type MediaCaptureError = 'permission' | 'canceled' | 'unavailable' | 'unknown';

export class MediaError extends Error {
  code: MediaCaptureError;

  constructor(code: MediaCaptureError, message: string) {
    super(message);
    this.name = 'MediaError';
    this.code = code;
  }
}

async function ensureCameraPermission(): Promise<void> {
  const current = await ImagePicker.getCameraPermissionsAsync();
  if (current.granted) return;

  const asked = await ImagePicker.requestCameraPermissionsAsync();
  if (!asked.granted) {
    throw new MediaError(
      'permission',
      'Нужен доступ к камере, чтобы фотографировать документы',
    );
  }
}

function toDocumentFile(
  asset: {
    uri: string;
    mimeType?: string | null;
    fileName?: string | null;
    name?: string | null;
  },
  kind: 'photo' | 'pdf',
): DocumentFile {
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? (kind === 'pdf' ? 'application/pdf' : 'image/jpeg'),
    name: asset.fileName ?? asset.name ?? null,
    kind,
    uploadedAt: Date.now(),
    unreadable: false,
  };
}

/** Camera-only capture for document photos (product rule). */
export async function captureDocumentPhoto(): Promise<DocumentFile> {
  await ensureCameraPermission();

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsEditing: false,
    exif: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new MediaError('canceled', 'Съёмка отменена');
  }

  return toDocumentFile(result.assets[0], 'photo');
}

/** PDF (or image file) for insurance policy via system document picker. */
export async function pickPolicyFile(): Promise<DocumentFile> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new MediaError('canceled', 'Выбор файла отменён');
  }

  const asset = result.assets[0];
  const isPdf =
    (asset.mimeType ?? '').includes('pdf') ||
    (asset.name ?? '').toLowerCase().endsWith('.pdf');

  return toDocumentFile(
    {
      uri: asset.uri,
      mimeType: asset.mimeType,
      name: asset.name,
    },
    isPdf ? 'pdf' : 'photo',
  );
}

export function explainMediaError(error: unknown): string {
  if (error instanceof MediaError) {
    if (error.code === 'canceled') return '';
    return error.message;
  }
  return 'Не удалось получить файл. Попробуйте ещё раз';
}
