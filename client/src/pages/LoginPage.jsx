import { ChevronDown, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import bannerImg from '../assets/gharwanta-banner.jpg';
import { BotanicalCornerLeaves, GharwantaLogo } from '../components/auth/GharwantaBrand';
import { LoginForm } from '../components/auth/LoginForm';
import { getRoleHomePath } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { lang, toggleLanguage } = useLanguage();

  return (
    <div className="py-8 px-4 flex justify-center">
      <div className="w-full max-w-[430px] overflow-hidden rounded-[28px] border border-[#DFDCD0] bg-[#FAF8F2] shadow-md">
        <div className="flex justify-end px-5 pt-4">
          <button
            type="button"
            onClick={() => toggleLanguage()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD2] bg-white px-3 py-1 text-xs font-semibold text-[#2E312B]"
          >
            <Globe className="h-3.5 w-3.5 text-[#166534]" />
            <span>{lang === 'en' ? 'English' : 'हिंदी'}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#686B62]" />
          </button>
        </div>

        <div className="mt-1 px-5 pb-2">
          <GharwantaLogo compact />
        </div>

        <div className="-mt-1 h-32 w-full overflow-hidden">
          <img
            src={bannerImg}
            alt="Gharwanta homemade products"
            className="h-full w-full object-cover object-bottom"
          />
        </div>

        <div className="-mt-4 rounded-t-[24px] bg-white px-6 pt-6 pb-2 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
          <LoginForm
            onSuccess={(u) => navigate(getRoleHomePath(u?.role), { replace: true })}
            onSwitchToRegister={() => navigate('/register')}
          />
          <BotanicalCornerLeaves />
        </div>
      </div>
    </div>
  );
}
