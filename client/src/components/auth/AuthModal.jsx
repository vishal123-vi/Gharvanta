import { ChevronDown, Globe, X } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bannerImg from '../../assets/gharwanta-banner.jpg';
import { getRoleHomePath, useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { BotanicalCornerLeaves, GharwantaLogo } from './GharwantaBrand';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

/**
 * In-page modal for Login and Register so users never lose their place on the storefront.
 */
export function AuthModal() {
  const navigate = useNavigate();
  const { authModal, openAuthModal, closeAuthModal } = useAuth();
  const { lang, toggleLanguage } = useLanguage();

  const handleAuthSuccess = (loggedInUser) => {
    closeAuthModal();
    const target = getRoleHomePath(loggedInUser?.role);
    if (target !== '/') {
      navigate(target);
    }
  };

  useEffect(() => {
    if (!authModal.open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModal.open, closeAuthModal]);

  if (!authModal.open) return null;

  const isLogin = authModal.mode !== 'register';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isLogin ? 'Login' : 'Register'}
      onClick={closeAuthModal}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-xs sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-[430px] overflow-hidden rounded-[28px] border border-[#DFDCD0] bg-[#FAF8F2] shadow-2xl"
      >
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between px-5 pt-4">
          <button
            type="button"
            onClick={() => toggleLanguage()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD2] bg-white px-3 py-1 text-xs font-semibold text-[#2E312B]"
          >
            <Globe className="h-3.5 w-3.5 text-[#166534]" />
            <span>{lang === 'en' ? 'English' : 'हिंदी'}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#686B62]" />
          </button>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#374151] shadow-xs hover:bg-[#F3F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Compact Brand Header */}
        <div className="mt-1 px-5 pb-2">
          <GharwantaLogo compact={true} />
        </div>

        {isLogin ? (
          <div className="-mt-1 h-28 w-full overflow-hidden">
            <img
              src={bannerImg}
              alt="Gharwanta homemade products"
              className="h-full w-full object-cover object-bottom"
            />
          </div>
        ) : null}

        <div
          className={`bg-white px-5 pt-5 pb-2 ${
            isLogin ? '-mt-4 rounded-t-[24px] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]' : 'mt-2 rounded-t-[24px]'
          } max-h-[75vh] overflow-y-auto`}
        >
          {isLogin ? (
            <LoginForm
              onSuccess={handleAuthSuccess}
              onSwitchToRegister={() => openAuthModal('register')}
            />
          ) : (
            <RegisterForm
              onSuccess={handleAuthSuccess}
              onSwitchToLogin={() => openAuthModal('login')}
            />
          )}
          <BotanicalCornerLeaves />
        </div>
      </div>
    </div>
  );
}
