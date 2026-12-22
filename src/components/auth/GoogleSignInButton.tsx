import React, { useEffect, useRef, useState } from 'react';
import { apiClient, type AuthConfigData } from '../../lib/apiClient.ts';

interface GoogleAccountsIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      shape?: 'pill' | 'rectangular' | 'circle' | 'square';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      locale?: string;
      width?: number;
    },
  ) => void;
}

interface FirebaseAuthInstance {
  signInWithPopup: (provider: unknown) => Promise<{ user?: { getIdToken: () => Promise<string> } }>;
}

interface FirebaseAppInstance {
  options?: { apiKey?: string; projectId?: string; authDomain?: string };
  delete: () => Promise<void>;
}

interface FirebaseGlobalApi {
  apps?: Array<FirebaseAppInstance & { name?: string }>;
  app: (name?: string) => FirebaseAppInstance;
  initializeApp: (config: { apiKey: string; authDomain: string; projectId: string }, name?: string) => FirebaseAppInstance;
  auth: ((app?: FirebaseAppInstance) => FirebaseAuthInstance) & {
    GoogleAuthProvider: new () => { setCustomParameters: (params: Record<string, string>) => void };
  };
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsIdApi;
      };
    };
    firebase?: FirebaseGlobalApi;
  }
}

/** Cấu hình đăng nhập kèm trạng thái đã hỏi được máy chủ hay chưa */
export type AuthConfigState = AuthConfigData & { status: 'loading' | 'ready' | 'error' };

/** Chưa biết máy chủ có mở tài khoản mẫu không thì chưa mời dùng */
const EMPTY_AUTH_CONFIG: AuthConfigState = {
  googleClientId: null,
  firebaseApiKey: null,
  firebaseProjectId: null,
  firebaseAuthDomain: null,
  demoAccountsEnabled: false,
  requireTeacherInvite: false,
  status: 'loading',
};
const CONFIG_RETRY_MS = 5000;

let cachedConfigPromise: Promise<AuthConfigState> | null = null;
const configListeners = new Set<() => void>();

export function invalidateAuthConfigCache(): void {
  cachedConfigPromise = null;
  for (const listener of configListeners) listener();
}

function fetchAuthConfig(): Promise<AuthConfigState> {
  if (!cachedConfigPromise) {
    cachedConfigPromise = apiClient
      .authConfig()
      .then((res) => ({
        googleClientId: res.googleClientId || null,
        firebaseApiKey: res.firebaseApiKey || null,
        firebaseProjectId: res.firebaseProjectId || null,
        firebaseAuthDomain: res.firebaseAuthDomain || null,
        demoAccountsEnabled: res.demoAccountsEnabled !== false,
        requireTeacherInvite: Boolean(res.requireTeacherInvite),
        status: 'ready' as const,
      }))
      .catch(() => {
        // Không nhớ lần hỏi hỏng, nếu không thì có mạng lại vẫn không đăng nhập được
        cachedConfigPromise = null;
        return { ...EMPTY_AUTH_CONFIG, status: 'error' as const };
      });
  }
  return cachedConfigPromise;
}

export function useAuthConfig(): AuthConfigState {
  const [config, setConfig] = useState<AuthConfigState>(EMPTY_AUTH_CONFIG);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    configListeners.add(bump);
    return () => {
      configListeners.delete(bump);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let retryId: number | undefined;
    void fetchAuthConfig().then((res) => {
      if (!active) return;
      setConfig(res);
      if (res.status === 'error') retryId = window.setTimeout(() => setTick((t) => t + 1), CONFIG_RETRY_MS);
    });
    return () => {
      active = false;
      window.clearTimeout(retryId);
    };
  }, [tick]);

  return config;
}

function loadExternalScript(src: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Không tải được phần đăng nhập Google. Kiểm tra mạng rồi thử lại.')),
        { once: true },
      );
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => {
      // Bỏ thẻ hỏng đi thì lần bấm sau mới tải lại được
      script.remove();
      reject(new Error('Không tải được phần đăng nhập Google. Kiểm tra mạng rồi thử lại.'));
    };
    document.head.appendChild(script);
  });
}

let firebaseSdkPromise: Promise<FirebaseGlobalApi> | null = null;

async function ensureFirebaseCompat(): Promise<FirebaseGlobalApi> {
  if (window.firebase && typeof window.firebase.auth === 'function') {
    return window.firebase;
  }
  if (!firebaseSdkPromise) {
    firebaseSdkPromise = (async () => {
      await loadExternalScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
      await loadExternalScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
      if (!window.firebase || typeof window.firebase.auth !== 'function') {
        throw new Error('Không khởi tạo được Firebase Auth SDK.');
      }
      return window.firebase;
    })().catch((err) => {
      firebaseSdkPromise = null;
      throw err;
    });
  }
  return firebaseSdkPromise;
}

const FIREBASE_APP_NAME = 'pyhero-google-auth';

async function getFirebaseGoogleAuth(config: AuthConfigData): Promise<FirebaseAuthInstance> {
  const fb = await ensureFirebaseCompat();
  const apiKey = config.firebaseApiKey!;
  const projectId = config.firebaseProjectId!;
  const authDomain = config.firebaseAuthDomain || `${projectId}.firebaseapp.com`;

  const existingApp = fb.apps?.find((a) => a.name === FIREBASE_APP_NAME);
  let app: FirebaseAppInstance;
  if (existingApp) {
    const opts = existingApp.options;
    if (opts?.apiKey !== apiKey || opts?.projectId !== projectId || opts?.authDomain !== authDomain) {
      await existingApp.delete();
      app = fb.initializeApp({ apiKey, authDomain, projectId }, FIREBASE_APP_NAME);
    } else {
      app = existingApp;
    }
  } else {
    app = fb.initializeApp({ apiKey, authDomain, projectId }, FIREBASE_APP_NAME);
  }
  return fb.auth(app);
}

const GoogleGMark: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

interface GoogleSignInButtonProps {
  label?: string;
  disabled?: boolean;
  onCredential: (credential: string) => Promise<void> | void;
  onError?: (msg: string) => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  label = 'Đăng nhập bằng Google',
  disabled = false,
  onCredential,
  onError,
}) => {
  const config = useAuthConfig();
  const [popupBusy, setPopupBusy] = useState(false);
  const [showSetupHint, setShowSetupHint] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const gsiRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const hasFirebase = Boolean(config.firebaseApiKey && config.firebaseProjectId);
  const hasGisOnly = !hasFirebase && Boolean(config.googleClientId);

  useEffect(() => {
    if (!hasGisOnly || !config.googleClientId) {
      setGisReady(false);
      return;
    }
    let active = true;
    void loadExternalScript('https://accounts.google.com/gsi/client')
      .then(() => {
        if (!active || !gsiRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: config.googleClientId!,
          callback: (resp) => {
            if (resp.credential) {
              void onCredentialRef.current(resp.credential);
            } else {
              onErrorRef.current?.('Không nhận được mã xác thực từ Google.');
            }
          },
        });
        gsiRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(gsiRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          locale: 'vi',
          width: Math.min(360, gsiRef.current.clientWidth || 320),
        });
        setGisReady(true);
      })
      .catch((err) => {
        if (active) {
          onErrorRef.current?.(err instanceof Error ? err.message : 'Không tải được nút Google Sign-In.');
        }
      });
    return () => {
      active = false;
    };
  }, [hasGisOnly, config.googleClientId]);

  // Tải sẵn khi sắp bấm: tải xong mới mở cửa sổ thì trình duyệt dễ coi đó là cửa sổ quảng cáo và chặn
  const preloadFirebase = () => {
    if (hasFirebase) void ensureFirebaseCompat().catch(() => {});
  };

  const handleFirebasePopup = async () => {
    if (disabled || popupBusy || !hasFirebase) return;
    setPopupBusy(true);
    try {
      const auth = await getFirebaseGoogleAuth(config);
      const fb = window.firebase!;
      const provider = new fb.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await auth.signInWithPopup(provider);
      const idToken = await result.user?.getIdToken();
      if (!idToken) {
        onError?.('Không lấy được Google ID Token từ phiên đăng nhập.');
        return;
      }
      await onCredentialRef.current(idToken);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        onError?.(
          `Tên miền "${host}" chưa được thêm vào Authorized Domains trong Firebase Console (Authentication → Settings → Authorized domains), hoặc Admin có thể đổi Firebase/Google Client ID trong trang Quản trị (/admin).`,
        );
        return;
      }
      if (code === 'auth/popup-blocked') {
        onError?.('Trình duyệt vừa chặn cửa sổ đăng nhập Google. Bấm nút Google lần nữa, hoặc cho phép trang này mở cửa sổ mới.');
        return;
      }
      if (code === 'auth/network-request-failed') {
        onError?.('Không kết nối được Google. Kiểm tra mạng rồi thử lại.');
        return;
      }
      onError?.(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setPopupBusy(false);
    }
  };

  if (hasGisOnly) {
    return (
      <div className="space-y-1.5">
        {/* Nút của Google là khung nhúng nền sáng: khác chế độ màu với trang thì trình duyệt tô trắng cả khung */}
        <div
          ref={gsiRef}
          style={{ colorScheme: 'light' }}
          className={`min-h-[44px] flex items-center justify-center rounded-2xl ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        />
        {!gisReady && (
          <div className="text-center text-xs font-bold text-slate-400">Đang tải nút Google Sign-In...</div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || popupBusy || config.status === 'loading'}
        onPointerEnter={preloadFirebase}
        onFocus={preloadFirebase}
        onClick={hasFirebase ? handleFirebasePopup : () => setShowSetupHint((v) => !v)}
        className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-4 py-2.5 text-sm font-black text-slate-700 dark:text-slate-100 shadow-[0_3px_0_#CBD5E1] dark:shadow-[0_3px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800/80 active:translate-y-[1px] transition cursor-pointer disabled:opacity-60"
      >
        <GoogleGMark />
        <span>{popupBusy ? 'Đang mở cửa sổ Google...' : label}</span>
      </button>

      {config.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 text-[11px] font-bold text-rose-800 dark:text-rose-200 leading-relaxed"
        >
          Chưa kết nối được máy chủ nên chưa đăng nhập được. Đang tự thử lại…
        </div>
      )}

      {config.status === 'ready' && !hasFirebase && !hasGisOnly && showSetupHint && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/50 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-200 leading-relaxed">
          Chưa gắn <code className="font-mono">GOOGLE_CLIENT_ID</code> hoặc Firebase Auth trên máy chủ. Admin có thể mở{' '}
          <strong>Quản trị (/admin) → Cấu hình Google & Hệ thống</strong> để dán nhanh cấu hình hoặc dùng tài khoản mẫu.
        </div>
      )}
    </div>
  );
};
