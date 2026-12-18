import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

/**
 * Clean cream-gray icon input supporting compact (Login) and stacked-label (Register) styles.
 */
export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon: Icon,
  prefix,
  error,
  maxLength,
  autoComplete,
  stacked = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <div
        className={`flex items-center gap-3 rounded-2xl border px-3.5 transition ${
          stacked ? 'py-2.5' : 'py-3'
        } ${
          error
            ? 'border-red-400 bg-red-50/40 focus-within:border-red-500'
            : 'border-[#E5E3DB] bg-[#F6F5F0] focus-within:border-[#166534] focus-within:bg-white'
        }`}
      >
        {Icon ? (
          <Icon
            className={`h-[18px] w-[18px] shrink-0 ${
              error ? 'text-red-500' : 'text-[#5A5D55]'
            }`}
          />
        ) : null}

        <div className="min-w-0 flex-1">
          {stacked && label ? (
            <label
              htmlFor={id}
              className="block text-[11px] font-semibold leading-tight text-[#5F635A]"
            >
              {label}
            </label>
          ) : null}

          <div className="flex items-center gap-1.5">
            {prefix ? (
              <span className="text-sm font-semibold text-[#3C3F37] select-none">
                {prefix}
              </span>
            ) : null}
            <input
              id={id}
              type={resolvedType}
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              maxLength={maxLength}
              autoComplete={autoComplete}
              aria-label={label || placeholder}
              className={`w-full bg-transparent text-[14px] font-medium text-[#1C1F1A] placeholder:font-normal placeholder:text-[#8A8D84] outline-none ${
                stacked ? 'pt-0.5' : ''
              }`}
            />
          </div>
        </div>

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="rounded-lg p-1 text-[#6C6F66] hover:bg-black/5 hover:text-[#1C1F1A]"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" />
            ) : (
              <Eye className="h-[18px] w-[18px]" />
            )}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="mt-1 flex items-center gap-1 px-1 text-[11px] font-semibold text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
