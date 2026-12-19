import { useEffect, useRef, useState } from 'react';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4 3.1c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

/**
 * Renders Google Identity Services button when configured, or honest setup notice otherwise.
 */
export function GoogleAuthButton({ role = 'customer', onSuccess, onError, label = 'Continue with Google' }) {
  const { loginWithGoogle } = useAuth();
  const buttonContainerRef = useRef(null);
  const [clientId, setClientId] = useState(() => import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [gsiReady, setGsiReady] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (clientId) return;
    let active = true;
    authApi
      .getGoogleConfig()
      .then((res) => {
        if (active && res.enabled && res.clientId) {
          setClientId(res.clientId);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;
    const initGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonContainerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const user = await loginWithGoogle({ credential: response.credential, role });
            onSuccess?.(user);
          } catch (err) {
            onError?.(err.message);
          }
        },
      });
      buttonContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 340,
        text: 'continue_with',
      });
      setGsiReady(true);
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector('script[data-google-gsi="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', initGoogle);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initGoogle);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = initGoogle;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [clientId, loginWithGoogle, role, onSuccess, onError]);

  const handleFallbackClick = () => {
    setNotice(
      'Google Sign-In ke liye server/.env me GOOGLE_CLIENT_ID aur client/.env me VITE_GOOGLE_CLIENT_ID add karein.'
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-[#E5E3DB]" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A7D74]">OR</span>
        <span className="h-px flex-1 bg-[#E5E3DB]" />
      </div>

      {clientId ? (
        <div className="flex justify-center">
          <div ref={buttonContainerRef} className={gsiReady ? '' : 'min-h-[44px]'} />
        </div>
      ) : (
        <button
          type="button"
          onClick={handleFallbackClick}
          className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#DFDDD2] bg-white px-4 text-sm font-bold text-[#1C1F1A] shadow-2xs transition hover:bg-[#F7F6F1]"
        >
          <GoogleGIcon />
          <span>{label}</span>
        </button>
      )}

      {notice ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
