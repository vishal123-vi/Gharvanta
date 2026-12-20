import {
  AlertTriangle,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { authApi } from '../../api/authApi';

export function SecurityPanel({ user, refreshUser, onNotify, onAccountDeleted }) {
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [savingPwd, setSavingPwd] = useState(false);

  const [showForgotBox, setShowForgotBox] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState(user?.email || user?.phone || '');
  const [sendingForgot, setSendingForgot] = useState(false);

  const [twoFactor, setTwoFactor] = useState(Boolean(user?.twoFactorEnabled));
  const [saving2FA, setSaving2FA] = useState(false);

  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [revokingId, setRevokingId] = useState('');

  const [exporting, setExporting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    setTwoFactor(Boolean(user?.twoFactorEnabled));
    if (!forgotIdentifier) {
      setForgotIdentifier(user?.email || user?.phone || '');
    }
  }, [user]);

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const data = await authApi.getSessions();
      setSessions(data.sessions || []);
    } catch (err) {
      onNotify('error', err.message || 'Could not load active devices.');
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      onNotify('error', 'Saare password fields bharna zaroori hai.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      onNotify('error', 'Naya password kam se kam 6 characters ka hona chahiye.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      onNotify('error', 'New password aur Confirm password match nahi kar rahe.');
      return;
    }

    setSavingPwd(true);
    try {
      const res = await authApi.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onNotify('success', res.message || 'Password updated successfully.');
    } catch (err) {
      onNotify('error', err.message || 'Password change failed.');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      onNotify('error', 'Apna registered email ya mobile number darj karein.');
      return;
    }
    setSendingForgot(true);
    try {
      const res = await authApi.forgotPassword(forgotIdentifier.trim());
      onNotify('success', res.message || 'Password reset instructions checked.');
      setShowForgotBox(false);
    } catch (err) {
      onNotify('error', err.message || 'Reset request failed.');
    } finally {
      setSendingForgot(false);
    }
  };

  const handleToggle2FA = async () => {
    const next = !twoFactor;
    setTwoFactor(next);
    setSaving2FA(true);
    try {
      await authApi.updateSettings({ twoFactorEnabled: next });
      await refreshUser();
      onNotify(
        'success',
        next ? 'Two-step verification enabled.' : 'Two-step verification disabled.'
      );
    } catch (err) {
      setTwoFactor(!next);
      onNotify('error', err.message || 'Could not update two-step setting.');
    } finally {
      setSaving2FA(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    setRevokingId(sessionId);
    try {
      const data = await authApi.revokeSession(sessionId);
      setSessions(data.sessions || []);
      onNotify('success', 'Device logged out from session list.');
    } catch (err) {
      onNotify('error', err.message || 'Could not remove device.');
    } finally {
      setRevokingId('');
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const data = await authApi.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gharvanta-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onNotify('success', 'Your account data JSON has been downloaded.');
    } catch (err) {
      onNotify('error', err.message || 'Data export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      onNotify('error', 'Confirm karne ke liye box me DELETE type karein.');
      return;
    }
    setDeletingAccount(true);
    try {
      await authApi.deleteAccount(deletePassword);
      setShowDeleteModal(false);
      onNotify('success', 'Your Gharwanta account has been permanently deleted.');
      onAccountDeleted();
    } catch (err) {
      onNotify('error', err.message || 'Account deletion failed.');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EFECE4] pb-4 dark:border-[#2C372D]">
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Privacy & Security
        </h2>
        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Password badlein, active devices manage karein, ya apna data download karein.
        </p>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
            <KeyRound className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
            Change Password
          </div>
          <button
            type="button"
            onClick={() => setShowForgotBox((prev) => !prev)}
            className="text-xs font-bold text-[#166534] hover:underline dark:text-emerald-400"
          >
            Forgot password?
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { key: 'currentPassword', toggle: 'current', label: 'Current Password' },
            { key: 'newPassword', toggle: 'next', label: 'New Password' },
            { key: 'confirmPassword', toggle: 'confirm', label: 'Confirm New Password' },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-[11px] font-bold text-[#4B5563] dark:text-[#D1D5DB]">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type={showPwd[field.toggle] ? 'text' : 'password'}
                  value={passwords[field.key]}
                  onChange={(e) =>
                    setPasswords((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder="••••••"
                  className="w-full rounded-xl border border-[#DFDAD0] bg-white px-3 py-2 pr-9 text-sm text-[#1C1F1A] outline-none focus:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPwd((prev) => ({ ...prev, [field.toggle]: !prev[field.toggle] }))
                  }
                  className="absolute right-2.5 top-2.5 text-[#6B7280] hover:text-[#1C1F1A] dark:text-[#9CA3AF]"
                  aria-label={`Toggle ${field.label}`}
                >
                  {showPwd[field.toggle] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={savingPwd}
            className="rounded-xl bg-[#166534] px-4 py-2 text-xs font-bold text-white hover:bg-[#14532d] disabled:opacity-60"
          >
            {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Forgot Password inline panel */}
      {showForgotBox && (
        <form
          onSubmit={handleForgotSubmit}
          className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20"
        >
          <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
            Forgot Password Recovery
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={forgotIdentifier}
              onChange={(e) => setForgotIdentifier(e.target.value)}
              placeholder="Enter email or 10-digit mobile"
              className="flex-1 rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm text-[#1C1F1A] outline-none dark:border-amber-800 dark:bg-[#1E271F] dark:text-white"
            />
            <button
              type="submit"
              disabled={sendingForgot}
              className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {sendingForgot ? 'Sending...' : 'Request Reset Link'}
            </button>
          </div>
        </form>
      )}

      {/* Two-Step Verification */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1C1F1A] dark:text-white">
              Two-Step Verification (2FA)
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Account safety preference save karta hai; live SMS/Email OTP gateway connect hone par extra check apply hoga.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={twoFactor}
          disabled={saving2FA}
          onClick={handleToggle2FA}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
            twoFactor ? 'bg-[#166534]' : 'bg-[#D1D5DB] dark:bg-[#374151]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
              twoFactor ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Logged-in Devices / Sessions */}
      <div className="space-y-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
            <Laptop className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
            Logged-in Devices ({sessions.length})
          </div>
          <button
            type="button"
            onClick={loadSessions}
            disabled={loadingSessions}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DFDAD0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#374151] hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-[#E5E7EB]"
          >
            <RefreshCw className={`h-3 w-3 ${loadingSessions ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {sessions.length === 0 ? (
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            {loadingSessions ? 'Loading active devices...' : 'No recorded sessions found yet.'}
          </p>
        ) : (
          <div className="space-y-2">
            {sessions.map((sess) => (
              <div
                key={sess.sessionId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8E3D9] bg-white px-3 py-2.5 dark:border-[#2C372D] dark:bg-[#1E271F]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#1C1F1A] dark:text-white">
                    {sess.device || 'Web Browser'}
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Last active:{' '}
                    {sess.lastActiveAt
                      ? new Date(sess.lastActiveAt).toLocaleString('en-IN')
                      : 'Recently'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={revokingId === sess.sessionId}
                  onClick={() => handleRevokeSession(sess.sessionId)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  <LogOut className="h-3 w-3" />
                  {revokingId === sess.sessionId ? 'Removing...' : 'Logout Device'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Download Data + Delete Account */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]">
          <div>
            <p className="text-sm font-bold text-[#1C1F1A] dark:text-white">Download Your Data</p>
            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Profile, saved addresses, orders aur support tickets ki JSON copy download karein.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportData}
            disabled={exporting}
            className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-[#166534] bg-white px-4 py-2 text-xs font-bold text-[#166534] hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-500 dark:bg-[#1E271F] dark:text-emerald-300"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Preparing JSON...' : 'Download Account Data'}
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div>
            <p className="text-sm font-bold text-rose-700 dark:text-rose-300">Delete Account</p>
            <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-200/80">
              Account permanently delete hoga aur saved addresses / profile data wapas nahi milega.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete My Account
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleDeleteAccount}
            className="w-full max-w-md space-y-4 rounded-3xl border border-[#E8E3D9] bg-white p-6 shadow-xl dark:border-[#2C372D] dark:bg-[#1E271F]"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-brand text-lg font-black text-[#1C1F1A] dark:text-white">
                  Permanently Delete Account?
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Ye action undo nahi ho sakta. Confirm karne ke liye neeche <strong>DELETE</strong> likhein.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151] dark:text-[#D1D5DB]">
                Type DELETE to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full rounded-xl border border-[#DFDAD0] bg-[#FAF9F5] px-3 py-2 text-sm text-[#1C1F1A] outline-none focus:border-rose-500 dark:border-[#2C372D] dark:bg-[#141A15] dark:text-white"
              />
            </div>

            {!user?.googleId && (
              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151] dark:text-[#D1D5DB]">
                  Account Password
                </label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#DFDAD0] bg-[#FAF9F5] px-3 py-2 text-sm text-[#1C1F1A] outline-none focus:border-rose-500 dark:border-[#2C372D] dark:bg-[#141A15] dark:text-white"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                  setDeletePassword('');
                }}
                className="rounded-xl border border-[#DFDAD0] px-4 py-2 text-xs font-bold text-[#374151] dark:border-[#2C372D] dark:text-[#E5E7EB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
