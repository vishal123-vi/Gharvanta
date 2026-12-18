import { createContext, useContext, useState } from 'react';

const TRANSLATIONS = {
  en: {
    marketplaceSubtitle: 'Homemade Products Marketplace',
    welcomeBack: 'Welcome Back!',
    loginSubtitle: 'Login to continue your journey',
    loginIdentifierPlaceholder: 'Enter your email or mobile number',
    loginPasswordPlaceholder: 'Enter your password',
    rememberMe: 'Remember Me',
    forgotPassword: 'Forgot Password?',
    loginBtn: 'Login',
    signingIn: 'Signing in...',
    noAccount: "Don't have an account?",
    registerNow: 'Register Now',
    createAccountTitle: 'Create Your Account',
    createAccountSubtitle: 'Join our community of homemade creators & buyers',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Vishal Tiwari',
    emailAddress: 'Email Address',
    emailPlaceholder: 'e.g. abc@gmail.com',
    mobileNumber: 'Mobile Number',
    mobilePlaceholder: '98765 43210',
    password: 'Password',
    passwordPlaceholder: 'Minimum 8 characters',
    confirmPassword: 'Confirm Password',
    confirmPlaceholder: 'Re-enter your password',
    selectRole: 'Select Your Role',
    roles: {
      customer: 'Customer',
      seller: 'Seller\n(Vendor)',
      delivery: 'Delivery\nRider',
      restaurant: 'Restaurant\nOwner',
    },
    agreePrefix: 'I agree to the',
    terms: 'Terms & Conditions',
    andWord: 'and',
    privacy: 'Privacy Policy',
    registerBtn: 'Register',
    creatingAccount: 'Creating Account...',
    alreadyAccount: 'Already have an account?',
    loginLink: 'Login',
  },
  hi: {
    marketplaceSubtitle: 'घर का बना शुद्ध सामान',
    welcomeBack: 'फिर से स्वागत है!',
    loginSubtitle: 'आगे बढ़ने के लिए लॉगिन करें',
    loginIdentifierPlaceholder: 'अपना मोबाइल नंबर या ईमेल दर्ज करें',
    loginPasswordPlaceholder: 'अपना पासवर्ड दर्ज करें',
    rememberMe: 'मुझे याद रखें',
    forgotPassword: 'पासवर्ड भूल गए?',
    loginBtn: 'लॉगिन करें',
    signingIn: 'लॉगिन हो रहा है...',
    noAccount: 'क्या आपका अकाउंट नहीं है?',
    registerNow: 'नया अकाउंट बनाएं',
    createAccountTitle: 'नया अकाउंट बनाएं',
    createAccountSubtitle: 'घर के बने उत्पादों के निर्माताओं और खरीदारों से जुड़ें',
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'जैसे: विशाल तिवारी',
    emailAddress: 'ईमेल पता',
    emailPlaceholder: 'जैसे: abc@gmail.com',
    mobileNumber: 'मोबाइल नंबर',
    mobilePlaceholder: '98765 43210',
    password: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 8 अक्षर',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    confirmPlaceholder: 'पासवर्ड दोबारा दर्ज करें',
    selectRole: 'अपनी भूमिका चुनें',
    roles: {
      customer: 'ग्राहक\n(Customer)',
      seller: 'विक्रेता\n(Vendor)',
      delivery: 'डिलीवरी\nराइडर',
      restaurant: 'रेस्टोरेंट\nमालिक',
    },
    agreePrefix: 'मैं सहमत हूँ',
    terms: 'नियम एवं शर्तें',
    andWord: 'और',
    privacy: 'गोपनीयता नीति',
    registerBtn: 'रजिस्टर करें',
    creatingAccount: 'अकाउंट बन रहा है...',
    alreadyAccount: 'पहले से अकाउंट है?',
    loginLink: 'लॉगिन',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('gharwanta_lang') || 'en');

  const toggleLanguage = (nextLang) => {
    const resolved = nextLang || (lang === 'en' ? 'hi' : 'en');
    setLang(resolved);
    localStorage.setItem('gharwanta_lang', resolved);
  };

  return (
    <LanguageContext.Provider value={{ lang, t: TRANSLATIONS[lang], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
