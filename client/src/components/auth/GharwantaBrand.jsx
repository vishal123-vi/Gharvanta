import gharwantaLogoImg from '../../assets/gharwanta-logo.jpg';

/**
 * Official Gharwanta circular brand logo.
 */
export function GharwantaLogo({ compact = false }) {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <div
        className={`overflow-hidden rounded-full border border-[#E6E0D0] bg-white shadow-sm ${
          compact ? 'h-20 w-20' : 'h-40 w-40'
        }`}
      >
        <img
          src={gharwantaLogoImg}
          alt="Gharwanta - Apne Ghar Ka, Apno Ke Liye - Homemade Products Marketplace"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

/**
 * Delicate botanical leaves + soft sage wave at the bottom corners of the card.
 */
export function BotanicalCornerLeaves() {
  return (
    <div className="pointer-events-none relative mt-auto w-full overflow-hidden pt-4">
      <div className="h-6 w-full rounded-t-[100%] bg-gradient-to-t from-[#D8F0D6]/80 to-transparent" />
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute bottom-0 left-0 h-14 w-14 opacity-85"
        aria-hidden="true"
      >
        <path d="M6 60C10 42 20 30 34 22" stroke="#2D8A4E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 44C12 38 11 29 17 24C23 28 24 37 18 44Z" fill="#52B75B" />
        <path d="M26 34C22 25 25 16 32 13C36 20 34 29 26 34Z" fill="#3D9A4B" />
        <path d="M18 46C26 42 36 44 40 50C33 54 24 53 18 46Z" fill="#6FD172" />
      </svg>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute bottom-0 right-0 h-14 w-14 -scale-x-100 opacity-85"
        aria-hidden="true"
      >
        <path d="M6 60C10 42 20 30 34 22" stroke="#2D8A4E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 44C12 38 11 29 17 24C23 28 24 37 18 44Z" fill="#52B75B" />
        <path d="M26 34C22 25 25 16 32 13C36 20 34 29 26 34Z" fill="#3D9A4B" />
        <path d="M18 46C26 42 36 44 40 50C33 54 24 53 18 46Z" fill="#6FD172" />
      </svg>
    </div>
  );
}
