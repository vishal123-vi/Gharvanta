import { Bike, Camera, Loader2, Mail, ShieldCheck, Store, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { authApi } from '../../api/authApi';
import { resizeAvatarFile } from '../../utils/imageUtils';
import { validateEmail, validateFullName, validatePhone } from '../../utils/validators';
import { FormField } from '../auth/FormField';
import { UserAvatar } from '../common/UserAvatar';

export function ProfilePanel({ user, refreshUser, onNotify, onDirtyChange }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth || '');
  const [shopName, setShopName] = useState(user?.shopName || '');
  const [shopCity, setShopCity] = useState(user?.shopCity || '');
  const [vehicleType, setVehicleType] = useState(user?.vehicleType || 'Bike');
  const [isAvailableForDelivery, setIsAvailableForDelivery] = useState(
    user?.isAvailableForDelivery !== false
  );

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [otpNotice, setOtpNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setGender(user.gender || '');
    setDateOfBirth(user.dateOfBirth || '');
    setShopName(user.shopName || '');
    setShopCity(user.shopCity || '');
    setVehicleType(user.vehicleType || 'Bike');
    setIsAvailableForDelivery(user.isAvailableForDelivery !== false);
    onDirtyChange?.(false);
  }, [user, onDirtyChange]);

  useEffect(() => {
    if (!user) return;
    const dirty =
      name !== (user.name || '') ||
      email !== (user.email || '') ||
      phone !== (user.phone || '') ||
      gender !== (user.gender || '') ||
      dateOfBirth !== (user.dateOfBirth || '') ||
      shopName !== (user.shopName || '') ||
      shopCity !== (user.shopCity || '') ||
      vehicleType !== (user.vehicleType || 'Bike') ||
      isAvailableForDelivery !== (user.isAvailableForDelivery !== false);
    onDirtyChange?.(dirty);
  }, [
    user,
    name,
    email,
    phone,
    gender,
    dateOfBirth,
    shopName,
    shopCity,
    vehicleType,
    isAvailableForDelivery,
    onDirtyChange,
  ]);

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await resizeAvatarFile(file, 256, 0.82);
      await authApi.uploadAvatar(dataUrl);
      await refreshUser();
      onNotify('success', 'Profile picture updated');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      await authApi.deleteAvatar();
      await refreshUser();
      onNotify('success', 'Profile picture removed');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateFullName(name),
      phone: phone ? validatePhone(phone) : '',
      email: email ? validateEmail(email) : '',
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await authApi.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gender,
        dateOfBirth,
        shopName: shopName.trim(),
        shopCity: shopCity.trim(),
        vehicleType: vehicleType.trim(),
        isAvailableForDelivery,
      });
      await refreshUser();
      onDirtyChange?.(false);
      onNotify('success', 'Profile updated');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const isSeller = user?.role === 'seller' || user?.role === 'restaurant';
  const isRider = user?.role === 'delivery';

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Profile Details
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Update your profile photo, personal info &amp; verified contact details.
        </p>
      </div>

      {/* Profile Picture Upload + Remove */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
        <div className="relative">
          <UserAvatar user={user} size="xl" />
          <button
            type="button"
            disabled={uploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Change profile photo"
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#166534] text-white shadow hover:bg-[#14532D]"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
            Profile Picture
          </div>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            PNG, JPG ya WebP photo upload karein (square 256×256 me crop hogi).
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/*"
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#14532D] disabled:opacity-60"
            >
              <Camera className="h-3.5 w-3.5" />
              {uploadingAvatar ? 'Uploading...' : user?.avatar ? 'Change Photo' : 'Upload Photo'}
            </button>
            {user?.avatar ? (
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={handleRemoveAvatar}
                className="rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Personal Details */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="p-name"
          label="Full Name"
          stacked
          icon={User}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((p) => ({ ...p, name: '' }));
          }}
          placeholder="Your full name"
          error={errors.name}
        />

        <div>
          <FormField
            id="p-phone"
            label="Mobile Number"
            type="tel"
            stacked
            prefix="+91"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, ''));
              if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
            }}
            placeholder="10-digit mobile"
            error={errors.phone}
          />
          <button
            type="button"
            onClick={() =>
              setOtpNotice(
                'Mobile/Email OTP verification ke liye backend .env me SMS/SMTP provider configure karna hoga.'
              )
            }
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#166534] hover:underline"
          >
            <ShieldCheck className="h-3 w-3" /> Verify Mobile via OTP
          </button>
        </div>

        <div className="sm:col-span-2">
          <FormField
            id="p-email"
            label="Email Address"
            type="email"
            stacked
            icon={Mail}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="name@example.com"
            error={errors.email}
          />
          <button
            type="button"
            onClick={() =>
              setOtpNotice(
                'Email verification link / OTP bhejne ke liye server/.env me SMTP mail credentials add karein.'
              )
            }
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#166534] hover:underline"
          >
            <ShieldCheck className="h-3 w-3" /> Verify Email Address
          </button>
        </div>

        <div>
          <label
            htmlFor="p-gender"
            className="mb-1 block text-[11px] font-semibold text-[#5F635A]"
          >
            Gender (Optional)
          </label>
          <select
            id="p-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full rounded-2xl border border-[#E5E3DB] bg-[#F6F5F0] px-3.5 py-3 text-sm font-medium text-[#1C1F1A] outline-none focus:border-[#166534] focus:bg-white"
          >
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="p-dob"
            className="mb-1 block text-[11px] font-semibold text-[#5F635A]"
          >
            Date of Birth (Optional)
          </label>
          <input
            id="p-dob"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-2xl border border-[#E5E3DB] bg-[#F6F5F0] px-3.5 py-2.5 text-sm font-medium text-[#1C1F1A] outline-none focus:border-[#166534] focus:bg-white"
          />
        </div>
      </div>

      {otpNotice ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
          {otpNotice}
        </div>
      ) : null}

      {isSeller ? (
        <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3 dark:border-[#2C372D] dark:bg-[#161D17]">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
            <Store className="h-4 w-4" /> Seller / Kitchen Info
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              id="p-shop"
              label="Shop / Rasoi Name"
              stacked
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
            />
            <FormField
              id="p-city"
              label="Village / City"
              stacked
              value={shopCity}
              onChange={(e) => setShopCity(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {isRider ? (
        <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3 dark:border-[#2C372D] dark:bg-[#161D17]">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
            <Bike className="h-4 w-4" /> Rider Settings
          </div>
          <FormField
            id="p-vehicle"
            label="Vehicle Type"
            stacked
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
          />
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1C1F1A] dark:text-white">
            <input
              type="checkbox"
              checked={isAvailableForDelivery}
              onChange={(e) => setIsAvailableForDelivery(e.target.checked)}
              className="h-4 w-4 accent-[#166534]"
            />
            Available for parcel pickups
          </label>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532D] disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Saving...
          </>
        ) : (
          'Save Changes'
        )}
      </button>
    </form>
  );
}
