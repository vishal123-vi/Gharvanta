import { useState } from 'react';

/**
 * Clean, paper-toned form input with subtle borders and accessible inline password toggle.
 */
export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  maxLength,
  autoComplete,
  required = false,
  hint,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-[#2F251E]">
          {label}
          {required ? <span className="ml-0.5 text-[#9E3B16]">*</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-[#7B6A5C]">{hint}</span> : null}
      </div>

      <div className="relative">
        <input
          id={id}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          className={`w-full rounded-lg border bg-[#FCF9F4] px-3.5 py-2.5 ${
            isPassword ? 'pr-16' : ''
          } text-[15px] text-[#1E1712] placeholder:text-[#A49485] outline-none transition focus:bg-white ${
            error
              ? 'border-[#B42318] focus:border-[#B42318]'
              : 'border-[#D8C9B5] focus:border-[#9E3B16]'
          }`}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-[#6B5A4C] hover:bg-[#EFE6D8] hover:text-[#1E1712]"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="mt-1 text-xs font-medium text-[#B42318]">{error}</p>
      ) : null}
    </div>
  );
}
