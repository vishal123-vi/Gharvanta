import { Edit3, Loader2, LocateFixed, MapPin, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { authApi } from '../../api/authApi';

const EMPTY_ADDRESS = {
  label: 'Home',
  isDefault: false,
  fullName: '',
  phone: '',
  villageOrStreet: '',
  landmark: '',
  tehsil: '',
  district: '',
  state: 'Uttar Pradesh',
  pincode: '',
};

export function AddressesPanel({ user, refreshUser, onNotify }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addr, setAddr] = useState({
    ...EMPTY_ADDRESS,
    fullName: user?.name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [lookingUpPin, setLookingUpPin] = useState(false);
  const [locating, setLocating] = useState(false);

  const openAddForm = () => {
    setEditingId(null);
    setAddr({
      ...EMPTY_ADDRESS,
      fullName: user?.name || '',
      phone: user?.phone || '',
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item._id);
    setAddr({
      label: item.label || 'Home',
      isDefault: Boolean(item.isDefault),
      fullName: item.fullName || '',
      phone: item.phone || '',
      villageOrStreet: item.villageOrStreet || '',
      landmark: item.landmark || '',
      tehsil: item.tehsil || '',
      district: item.district || '',
      state: item.state || '',
      pincode: item.pincode || '',
    });
    setShowForm(true);
  };

  const handlePincodeChange = async (rawPin) => {
    const pin = rawPin.replace(/\D/g, '');
    setAddr((p) => ({ ...p, pincode: pin }));

    if (pin.length === 6) {
      setLookingUpPin(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const data = await res.json();
        const postOffice = data?.[0]?.PostOffice?.[0];
        if (postOffice) {
          setAddr((p) => ({
            ...p,
            district: postOffice.District || p.district,
            state: postOffice.State || p.state,
            tehsil: p.tehsil || postOffice.Block || postOffice.Taluk || '',
          }));
        }
      } catch {
        // Ignore offline pincode lookup errors
      } finally {
        setLookingUpPin(false);
      }
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      onNotify('error', 'Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`
          );
          const data = await res.json();
          const a = data.address || {};
          setAddr((p) => ({
            ...p,
            villageOrStreet:
              a.village || a.suburb || a.road || data.display_name?.split(',')[0] || p.villageOrStreet,
            district: a.state_district || a.county || a.city || p.district,
            state: a.state || p.state,
            pincode: (a.postcode || p.pincode || '').replace(/\D/g, '').slice(0, 6),
          }));
          onNotify('success', 'Location filled from GPS.');
        } catch {
          onNotify('error', 'Unable to fetch address from GPS coordinates.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        onNotify('error', 'Location permission denied.');
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(addr.phone.trim())) {
      onNotify('error', 'Valid 10-digit mobile number required.');
      return;
    }
    if (!/^\d{6}$/.test(addr.pincode.trim())) {
      onNotify('error', 'Valid 6-digit pincode required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...addr,
        phone: addr.phone.trim(),
        pincode: addr.pincode.trim(),
      };
      if (editingId) {
        await authApi.updateAddress(editingId, payload);
        onNotify('success', 'Address updated.');
      } else {
        await authApi.addAddress(payload);
        onNotify('success', 'Delivery address saved.');
      }
      await refreshUser();
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await authApi.updateAddress(id, { isDefault: true });
      await refreshUser();
      onNotify('success', 'Default delivery address updated.');
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await authApi.deleteAddress(id);
      await refreshUser();
      onNotify('success', 'Address removed.');
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            Saved Addresses
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Add Gaon, Area &amp; Pincode (auto-fills City &amp; State) or set a Default address.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openAddForm())}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-2 text-xs font-extrabold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> {showForm ? 'Close Form' : 'Add Address'}
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#166534]">
              {editingId ? 'Edit Address' : 'New Delivery Address'}
            </span>
            <button
              type="button"
              disabled={locating}
              onClick={handleUseLocation}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#166534] bg-white px-3 py-1 text-[11px] font-bold text-[#166534] hover:bg-[#E8F5E9]"
            >
              {locating ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <LocateFixed className="h-3 w-3" />
              )}
              Use Current Location
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={addr.label}
              onChange={(e) => setAddr((p) => ({ ...p, label: e.target.value }))}
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            >
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </select>
            <input
              required
              value={addr.fullName}
              onChange={(e) => setAddr((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Receiver Name *"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <input
              required
              maxLength={10}
              value={addr.phone}
              onChange={(e) =>
                setAddr((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
              }
              placeholder="10-digit Mobile *"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <div className="relative">
              <input
                required
                maxLength={6}
                value={addr.pincode}
                onChange={(e) => handlePincodeChange(e.target.value)}
                placeholder="6-digit Pincode (auto-fill) *"
                className="w-full rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
              />
              {lookingUpPin ? (
                <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-[#166534]" />
              ) : null}
            </div>
            <input
              required
              value={addr.villageOrStreet}
              onChange={(e) => setAddr((p) => ({ ...p, villageOrStreet: e.target.value }))}
              placeholder="House No. / Gaon / Mohalla *"
              className="sm:col-span-2 rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <input
              value={addr.tehsil}
              onChange={(e) => setAddr((p) => ({ ...p, tehsil: e.target.value }))}
              placeholder="Area / Post / Tehsil"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <input
              value={addr.landmark}
              onChange={(e) => setAddr((p) => ({ ...p, landmark: e.target.value }))}
              placeholder="Landmark (Mandir / School)"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <input
              required
              value={addr.district}
              onChange={(e) => setAddr((p) => ({ ...p, district: e.target.value }))}
              placeholder="City / District *"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
            <input
              required
              value={addr.state}
              onChange={(e) => setAddr((p) => ({ ...p, state: e.target.value }))}
              placeholder="State *"
              className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#1C1F1A] dark:text-white">
            <input
              type="checkbox"
              checked={addr.isDefault}
              onChange={(e) => setAddr((p) => ({ ...p, isDefault: e.target.checked }))}
              className="h-4 w-4 accent-[#166534]"
            />
            Set as default delivery address
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-[#166534] py-2.5 text-xs font-extrabold text-white"
          >
            {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
          </button>
        </form>
      ) : null}

      {!user?.savedAddresses?.length ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-6 text-center text-xs text-[#6B7280] dark:border-[#2C372D] dark:bg-[#161D17]">
          No saved addresses yet. Click &ldquo;Add Address&rdquo; above to save one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {user.savedAddresses.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-xs ${
                item.isDefault
                  ? 'border-[#166534] bg-[#F0FDF4]'
                  : 'border-[#EAE4D6] bg-[#FAF8F2] dark:border-[#2C372D] dark:bg-[#161D17]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-[#E8F5E9] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                    <MapPin className="h-3 w-3" /> {item.label}
                  </span>
                  {item.isDefault ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#166534]">
                      <Star className="h-3 w-3 fill-[#166534]" /> Default
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 font-extrabold text-[#1C1F1A] dark:text-white">
                  {item.fullName} • +91 {item.phone}
                </div>
                <div className="mt-1 text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.villageOrStreet}
                  {item.tehsil ? `, ${item.tehsil}` : ''}
                  {item.landmark ? ` (Near ${item.landmark})` : ''}, {item.district},{' '}
                  {item.state} - {item.pincode}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E5E3DB] pt-2.5">
                {!item.isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(item._id)}
                    className="rounded-full border border-[#166534] px-2.5 py-1 text-[11px] font-bold text-[#166534] hover:bg-[#E8F5E9]"
                  >
                    Set Default
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => openEditForm(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFDAD0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#374151]"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
