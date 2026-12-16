import React, { useEffect, useRef, useState } from 'react';
import { apiClient } from '../../lib/apiClient.ts';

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

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsIdApi;
      };
    };
  }
}

let cachedConfigPromise: Promise<{ googleClientId: string | null; demoAccountsEnabled: boolean }> | null = null;

function fetchAuthConfig() {
  if (!cachedConfigPromise) {
    cachedConfigPromise = apiClient
      .authConfig()
      .then((res) => ({
        googleClientId: res.googleClientId || null,
        demoAccountsEnabled: res.demoAccountsEnabled !== false,
      }))
      .catch(() => ({ googleClientId: null, demoAccountsEnabled: true }));
  }
  return cachedConfigPromise;
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gsiScriptPromise) {
    gsiScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Không tải được Google Identity Services.')), {
          once: true,
        });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Không tải được Google Identity Services.'));
      document.head.appendChild(script);
    });
  }
  return gsiScriptPromise;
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
  const [clientId, setClientId] = useState<string | null>(null);
  const [showSetupHint, setShowSetupHint] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const gsiRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  useEffect(() => {
    let active = true;
    void fetchAuthConfig().then(async ({ googleClientId }) => {
      if (!active) return;
      setClientId(googleClientId);
      if (!googleClientId) return;
      try {
        await loadGoogleIdentityScript();
        if (!active || !gsiRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (resp) => {
            if (resp.credential) {
              void onCredentialRef.current(resp.credential);
            } else {
              onError?.('Không nhận được mã xác thực từ Google.');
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
      } catch (err) {
        if (active) {
          onError?.(err instanceof Error ? err.message : 'Không tải được nút Google Sign-In.');
        }
      }
    });
    return () => {
      active = false;
    };
  }, [onError]);

  if (clientId) {
    return (
      <div className="space-y-1.5">
        <div
          ref={gsiRef}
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
        disabled={disabled}
        onClick={() => setShowSetupHint((v) => !v)}
        className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-4 py-2.5 text-sm font-black text-slate-700 dark:text-slate-100 shadow-[0_3px_0_#CBD5E1] dark:shadow-[0_3px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800/80 active:translate-y-[1px] transition cursor-pointer disabled:opacity-60"
      >
        <GoogleGMark />
        <span>{label}</span>
      </button>

      {showSetupHint && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/50 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-200 leading-relaxed">
          Chưa gắn <code className="font-mono">GOOGLE_CLIENT_ID</code> trên máy chủ nên OAuth Google thật đang ở chế độ chờ cấu hình. Hãy điền <code className="font-mono">GOOGLE_CLIENT_ID</code> vào <code className="font-mono">.dev.vars</code> hoặc Cloudflare Workers Variables, hoặc dùng ngay các nút <strong>Tài khoản mẫu</strong> bên dưới để test!
        </div>
      )}
    </div>
  );
};
