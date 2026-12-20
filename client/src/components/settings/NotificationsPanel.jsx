import { Banknote, Bell, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { authApi } from '../../api/authApi';

const DEFAULT_PREFS = {
  orderUpdates: true,
  offers: true,
  paymentAlerts: true,
  channels: { push: true, sms: true, email: true, whatsapp: false },
};

export function NotificationsPanel({ user, refreshUser, onNotify }) {
  const [prefs, setPrefs] = useState(user?.notificationPrefs || DEFAULT_PREFS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.notificationPrefs) {
      setPrefs({
        orderUpdates: user.notificationPrefs.orderUpdates !== false,
        offers: user.notificationPrefs.offers !== false,
        paymentAlerts: user.notificationPrefs.paymentAlerts !== false,
        channels: {
          push: user.notificationPrefs.channels?.push !== false,
          sms: user.notificationPrefs.channels?.sms !== false,
          email: user.notificationPrefs.channels?.email !== false,
          whatsapp: Boolean(user.notificationPrefs.channels?.whatsapp),
        },
      });
    }
  }, [user]);

  const persist = async (nextPrefs) => {
    setPrefs(nextPrefs);
    setSaving(true);
    try {
      await authApi.updateSettings({
        notificationPrefs: nextPrefs,
        notificationsEnabled:
          nextPrefs.orderUpdates || nextPrefs.offers || nextPrefs.paymentAlerts,
      });
      await refreshUser();
      onNotify('success', 'Notification preferences saved.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleTopic = (key) => {
    persist({ ...prefs, [key]: !prefs[key] });
  };

  const toggleChannel = (key) => {
    persist({
      ...prefs,
      channels: { ...prefs.channels, [key]: !prefs.channels[key] },
    });
  };

  const topics = [
    {
      key: 'orderUpdates',
      title: 'Order Updates',
      sub: 'Order placed, packed, rider pickup & delivered alerts',
      icon: Bell,
    },
    {
      key: 'offers',
      title: 'Offers & Discounts',
      sub: 'Seasonal mango achar batches & festival laddu deals',
      icon: Tag,
    },
    {
      key: 'paymentAlerts',
      title: 'Payment & Refund Alerts',
      sub: 'COD receipt confirmations & refund status updates',
      icon: Banknote,
    },
  ];

  const channels = [
    { key: 'push', label: 'Push' },
    { key: 'sms', label: 'SMS' },
    { key: 'email', label: 'Email' },
    { key: 'whatsapp', label: 'WhatsApp' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Notifications
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Choose which alerts you receive and your preferred notification channels.
        </p>
      </div>

      <div className="space-y-2.5">
        {topics.map((item) => {
          const Icon = item.icon;
          const active = Boolean(prefs[item.key]);
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#6B7280]">{item.sub}</div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={active}
                disabled={saving}
                onClick={() => toggleTopic(item.key)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  active ? 'bg-[#166534]' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    active ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#EAE4D6] pt-4 dark:border-[#2A352B]">
        <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
          Notification Channels
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {channels.map((ch) => {
            const checked = Boolean(prefs.channels?.[ch.key]);
            return (
              <label
                key={ch.key}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  checked
                    ? 'border-[#166534] bg-[#F0FDF4] text-[#166534]'
                    : 'border-[#EAE4D6] bg-[#FAF8F2] text-[#4B5563]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={saving}
                  onChange={() => toggleChannel(ch.key)}
                  className="h-4 w-4 accent-[#166534]"
                />
                <span>{ch.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
