import { Check, Globe, Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { authApi } from '../../api/authApi';

const LANGUAGES = [
  {
    code: 'en',
    title: 'English',
    subtitle: 'Display storefront, orders & alerts in English',
    badge: 'EN',
  },
  {
    code: 'hi',
    title: 'हिंदी (Hindi)',
    subtitle: 'स्टोर, ऑर्डर और अलर्ट हिंदी में देखें',
    badge: 'हि',
  },
];

const THEMES = [
  {
    id: 'light',
    label: 'Light',
    desc: 'Warm sunlit paper feel',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark',
    desc: 'Easy on eyes at night',
    icon: Moon,
  },
  {
    id: 'system',
    label: 'System Default',
    desc: 'Matches your device setting',
    icon: Monitor,
  },
];

export function AppearancePanel({ lang, toggleLanguage, theme, setTheme, refreshUser, onNotify }) {
  const [saving, setSaving] = useState(false);

  const handleLanguageChange = async (code) => {
    if (code === lang) return;
    toggleLanguage(code);
    setSaving(true);
    try {
      await authApi.updateSettings({ preferredLanguage: code });
      await refreshUser();
      onNotify(
        'success',
        code === 'hi' ? 'भाषा हिंदी में सेव हो गई।' : 'Language saved to English.'
      );
    } catch (err) {
      onNotify('error', err.message || 'Could not sync language preference.');
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = async (nextTheme) => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    setSaving(true);
    try {
      await authApi.updateSettings({ preferredTheme: nextTheme });
      await refreshUser();
      onNotify('success', `Theme updated to ${nextTheme}.`);
    } catch (err) {
      onNotify('error', err.message || 'Could not sync theme preference.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-4 dark:border-[#2C372D]">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            Language & Theme
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Aapki pasand browser aur Gharwanta account dono me save rahegi.
          </p>
        </div>
        {saving && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
            Syncing...
          </span>
        )}
      </div>

      {/* Language Selection */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
          <Globe className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
          App Language / भाषा चुनें
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LANGUAGES.map((item) => {
            const active = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#166534] bg-emerald-50/70 ring-1 ring-[#166534] dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-[#E8E3D9] bg-[#FAF9F5] hover:border-[#166534]/50 dark:border-[#2C372D] dark:bg-[#141A15]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${
                      active
                        ? 'bg-[#166534] text-white'
                        : 'bg-white text-[#374151] dark:bg-[#1E271F] dark:text-[#E5E7EB]'
                    }`}
                  >
                    {item.badge}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1C1F1A] dark:text-white">{item.title}</p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">{item.subtitle}</p>
                  </div>
                </div>
                {active && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#166534] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme Selection */}
      <div className="pt-2">
        <p className="mb-3 text-sm font-bold text-[#1C1F1A] dark:text-white">
          Display Theme / थीम चुनें
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEMES.map((item) => {
            const Icon = item.icon;
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleThemeChange(item.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#166534] bg-emerald-50/70 ring-1 ring-[#166534] dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-[#E8E3D9] bg-[#FAF9F5] hover:border-[#166534]/50 dark:border-[#2C372D] dark:bg-[#141A15]'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-[#166534] text-white'
                        : 'bg-white text-[#374151] dark:bg-[#1E271F] dark:text-[#E5E7EB]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#166534] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1C1F1A] dark:text-white">{item.label}</p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
