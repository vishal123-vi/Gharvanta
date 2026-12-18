/**
 * Gharwanta house + leaf emblem matching the brand's golden-oak roof and forest-green wordmark.
 */
export function GharwantaLogo({ compact = false }) {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <svg
        viewBox="0 0 96 64"
        fill="none"
        className={compact ? 'h-11 w-16' : 'h-14 w-22'}
        aria-hidden="true"
      >
        {/* Left fresh leaf */}
        <path
          d="M27 28C22 25 19 18 22 12C28 14 31 20 29 27Z"
          fill="#1B6E36"
        />
        {/* Right subtle leaf */}
        <path
          d="M68 25C71 19 76 16 80 18C79 24 75 27 69 27Z"
          fill="#2D8A4E"
        />
        {/* House walls */}
        <path
          d="M26 30H70V54C70 56.2 68.2 58 66 58H30C27.8 58 26 56.2 26 54V30Z"
          fill="#FFFDF6"
          stroke="#E3DAC6"
          strokeWidth="2"
        />
        {/* Golden warm roof */}
        <path
          d="M17 33L48 9L79 33"
          stroke="#D69527"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 31L48 11L74 31"
          stroke="#E8AE3E"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 4-pane cozy home window */}
        <rect x="40" y="33" width="7" height="7" rx="1.2" fill="#D98B26" />
        <rect x="49" y="33" width="7" height="7" rx="1.2" fill="#E6A135" />
        <rect x="40" y="42" width="7" height="7" rx="1.2" fill="#E6A135" />
        <rect x="49" y="42" width="7" height="7" rx="1.2" fill="#D98B26" />
      </svg>

      <div
        className={`font-brand font-black tracking-tight text-[#14632E] leading-none ${
          compact ? 'text-[26px] mt-0.5' : 'text-[34px] mt-1'
        }`}
      >
        Gharwanta
      </div>
      <div
        className={`font-semibold text-[#3B3932] ${
          compact ? 'text-[11px] mt-0.5' : 'text-[13px] mt-1'
        }`}
      >
        Apne Ghar Ka, Apno Ke Liye <span aria-hidden="true">❤️</span>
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
