import { HttpError } from './lib.ts';

export interface GoogleJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

export type JwksFetcher = () => Promise<GoogleJwk[]>;

export interface VerifiedGoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
}

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const JWKS_TTL_MS = 60 * 60 * 1000;

let cachedGoogleKeys: { expiresAt: number; keys: GoogleJwk[] } | null = null;
let cachedFirebaseKeys: { expiresAt: number; keys: GoogleJwk[] } | null = null;
let testFetcherOverride: JwksFetcher | null = null;

export function setGoogleJwksFetcherForTests(fetcher: JwksFetcher | null): void {
  testFetcherOverride = fetcher;
  cachedGoogleKeys = null;
  cachedFirebaseKeys = null;
}

function decodeBase64UrlBytes(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const bin = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtPart<T>(part: string): T {
  const bytes = decodeBase64UrlBytes(part);
  const json = new TextDecoder().decode(bytes);
  return JSON.parse(json) as T;
}

async function fetchJwks(kind: 'google' | 'firebase', forceRefresh = false): Promise<GoogleJwk[]> {
  if (testFetcherOverride) {
    return testFetcherOverride();
  }
  const now = Date.now();
  const cached = kind === 'firebase' ? cachedFirebaseKeys : cachedGoogleKeys;
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.keys;
  }
  const url = kind === 'firebase' ? FIREBASE_JWKS_URL : GOOGLE_JWKS_URL;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new HttpError(502, 'Không thể tải khóa xác thực từ Google.');
  }
  const data = (await res.json()) as { keys?: GoogleJwk[] };
  if (!Array.isArray(data.keys) || data.keys.length === 0) {
    throw new HttpError(502, 'Danh sách khóa Google JWKS không hợp lệ.');
  }
  const entry = { keys: data.keys, expiresAt: now + JWKS_TTL_MS };
  if (kind === 'firebase') {
    cachedFirebaseKeys = entry;
  } else {
    cachedGoogleKeys = entry;
  }
  return data.keys;
}

export async function verifyGoogleIdToken(
  idToken: string,
  expectedClientId: string,
  customFetcher?: JwksFetcher,
  expectedFirebaseProjectId?: string,
): Promise<VerifiedGoogleProfile> {
  const parts = String(idToken || '').trim().split('.');
  if (parts.length !== 3) {
    throw new HttpError(400, 'Google ID Token không đúng định dạng.');
  }
  const [headerB64, payloadB64, sigB64] = parts;

  let header: { alg?: string; kid?: string };
  let payload: {
    iss?: string;
    aud?: string;
    sub?: string;
    email?: string;
    email_verified?: boolean | string;
    name?: string;
    picture?: string;
    exp?: number;
  };
  try {
    header = decodeJwtPart(headerB64);
    payload = decodeJwtPart(payloadB64);
  } catch {
    throw new HttpError(400, 'Không đọc được nội dung Google ID Token.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new HttpError(401, 'Thuật toán chữ ký Google Token không hợp lệ.');
  }

  const fbIssuer = expectedFirebaseProjectId ? `https://securetoken.google.com/${expectedFirebaseProjectId}` : null;
  const isFirebaseToken = Boolean(fbIssuer && payload.iss === fbIssuer);
  const isGoogleOidc = payload.iss === 'accounts.google.com' || payload.iss === 'https://accounts.google.com';

  if (!isFirebaseToken && !isGoogleOidc) {
    throw new HttpError(401, 'Nguồn phát hành Google Token không hợp lệ.');
  }

  if (isFirebaseToken) {
    if (!expectedFirebaseProjectId || payload.aud !== expectedFirebaseProjectId) {
      throw new HttpError(401, 'Firebase Project ID không khớp với ứng dụng.');
    }
  } else if (!expectedClientId || payload.aud !== expectedClientId) {
    throw new HttpError(401, 'Google Client ID không khớp với ứng dụng.');
  }

  const jwksKind: 'google' | 'firebase' = isFirebaseToken ? 'firebase' : 'google';
  const keys = customFetcher ? await customFetcher() : await fetchJwks(jwksKind);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk && !customFetcher && !testFetcherOverride) {
    const freshKeys = await fetchJwks(jwksKind, true);
    jwk = freshKeys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new HttpError(401, 'Không tìm thấy khóa công khai phù hợp từ Google.');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = decodeBase64UrlBytes(sigB64);
  const validSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
  if (!validSig) {
    throw new HttpError(401, 'Chữ ký Google Token không hợp lệ.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || Number(payload.exp) < nowSec - 30) {
    throw new HttpError(401, 'Phiên đăng nhập Google đã hết hạn, vui lòng thử lại.');
  }
  const verified = payload.email_verified === true || payload.email_verified === 'true';
  if (!payload.sub || !payload.email || !verified) {
    throw new HttpError(401, 'Tài khoản Google chưa xác thực email.');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: true,
    name: payload.name || payload.email.split('@')[0] || 'Người dùng Google',
    picture: payload.picture,
  };
}
