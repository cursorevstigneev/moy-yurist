import {
  AuthApiError,
  type OtpRequestResult,
  type OtpVerifyResult,
  type User,
} from './types';
import { normalizeRuPhone } from './phone';

const MOCK_OTP = '0000';
const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;
const RESEND_COOLDOWN_SEC = 60;

type StoredUser = User & { createdAt: number };

type OtpChallenge = {
  phone: string;
  code: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
};

const usersByPhone = new Map<string, StoredUser>();
const sessions = new Map<string, string>(); // token → userId
const usersById = new Map<string, StoredUser>();
const challenges = new Map<string, OtpChallenge>();

function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function requirePhone(phoneRaw: string): string {
  const phone = normalizeRuPhone(phoneRaw);
  if (!phone) {
    throw new AuthApiError('invalid_phone', 'Проверьте номер телефона');
  }
  return phone;
}

/** Mock: POST /auth/otp/request */
export async function requestOtp(phoneRaw: string): Promise<OtpRequestResult> {
  await delay();
  const phone = requirePhone(phoneRaw);
  const existing = challenges.get(phone);
  const now = Date.now();

  if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_SEC * 1000) {
    const wait = Math.ceil((RESEND_COOLDOWN_SEC * 1000 - (now - existing.lastSentAt)) / 1000);
    throw new AuthApiError(
      'too_many_attempts',
      `Повторная отправка через ${wait} с`,
    );
  }

  const challenge: OtpChallenge = {
    phone,
    code: MOCK_OTP,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: now,
  };
  challenges.set(phone, challenge);

  if (__DEV__) {
    console.info(`[mock-otp] ${phone} → ${MOCK_OTP}`);
  }

  return { ok: true, expiresInSec: RESEND_COOLDOWN_SEC };
}

/** Mock: POST /auth/otp/verify — accepts code `0000` */
export async function verifyOtp(phoneRaw: string, code: string): Promise<OtpVerifyResult> {
  await delay();
  const phone = requirePhone(phoneRaw);
  const challenge = challenges.get(phone);

  if (!challenge) {
    throw new AuthApiError('code_expired', 'Сначала запросите код');
  }

  if (Date.now() > challenge.expiresAt) {
    challenges.delete(phone);
    throw new AuthApiError('code_expired', 'Срок действия кода истёк. Запросите новый');
  }

  if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
    throw new AuthApiError('too_many_attempts', 'Слишком много попыток. Запросите новый код');
  }

  const normalized = code.replace(/\D/g, '');
  if (normalized !== challenge.code) {
    challenge.attempts += 1;
    challenges.set(phone, challenge);
    const left = MAX_VERIFY_ATTEMPTS - challenge.attempts;
    if (left <= 0) {
      throw new AuthApiError('too_many_attempts', 'Слишком много попыток. Запросите новый код');
    }
    throw new AuthApiError('invalid_code', `Неверный код. Осталось попыток: ${left}`);
  }

  challenges.delete(phone);

  let user = usersByPhone.get(phone);
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = {
      id: createId('usr'),
      phone,
      name: null,
      email: null,
      createdAt: Date.now(),
    };
    usersByPhone.set(phone, user);
    usersById.set(user.id, user);
  }

  const token = createId('tok');
  sessions.set(token, user.id);

  return {
    token,
    isNewUser,
    user: stripUser(user),
  };
}

/** Mock: GET /me */
export async function getMe(token: string): Promise<User> {
  await delay(200);
  const userId = sessions.get(token);
  if (!userId) {
    throw new AuthApiError('unauthorized', 'Сессия недействительна');
  }
  const user = usersById.get(userId);
  if (!user) {
    throw new AuthApiError('unauthorized', 'Пользователь не найден');
  }
  return stripUser(user);
}

/** Mock: PATCH /me */
export async function updateMe(
  token: string,
  data: { name: string; email?: string },
): Promise<User> {
  await delay();
  const userId = sessions.get(token);
  if (!userId) {
    throw new AuthApiError('unauthorized', 'Сессия недействительна');
  }
  const user = usersById.get(userId);
  if (!user) {
    throw new AuthApiError('unauthorized', 'Пользователь не найден');
  }

  const name = data.name.trim();
  if (!name) {
    throw new AuthApiError('unknown', 'Укажите имя');
  }

  user.name = name;
  if (data.email !== undefined) {
    const email = data.email.trim();
    user.email = email.length ? email : null;
  }

  usersById.set(user.id, user);
  usersByPhone.set(user.phone, user);
  return stripUser(user);
}

export async function revokeSession(token: string): Promise<void> {
  await delay(100);
  sessions.delete(token);
}

function stripUser(user: StoredUser): User {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
  };
}

export const MOCK_OTP_CODE = MOCK_OTP;
export const OTP_RESEND_SEC = RESEND_COOLDOWN_SEC;
