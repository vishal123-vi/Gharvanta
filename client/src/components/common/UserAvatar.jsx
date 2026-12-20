const SIZE_MAP = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-13 w-13 text-lg',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-20 w-20 text-2xl',
};

/**
 * Displays user's profile picture or falls back to initials in Gharwanta green.
 */
export function UserAvatar({ user, size = 'md', className = '' }) {
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;
  const initials = (user?.name || 'G')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name || 'Profile'}
        className={`${sizeClass} shrink-0 rounded-full border border-[#D4E6D4] object-cover ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] font-black text-[#166534] ${className}`}
    >
      {initials || 'G'}
    </span>
  );
}
