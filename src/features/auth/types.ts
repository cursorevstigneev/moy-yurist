export type User = {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
};

export type AuthSession = {
  token: string;
  user: User;
};

export type OtpRequestResult = {
  ok: true;
  expiresInSec: number;
};

export type OtpVerifyResult = {
  token: string;
  isNewUser: boolean;
  user: User;
};

export type AuthErrorCode =
  | 'invalid_phone'
  | 'invalid_code'
  | 'code_expired'
  | 'too_many_attempts'
  | 'network'
  | 'unauthorized'
  | 'unknown';

export class AuthApiError extends Error {
  code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AuthApiError';
    this.code = code;
  }
}
