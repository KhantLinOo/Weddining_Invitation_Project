interface BotanicalProps {
  className?: string;
}

/**
 * Delicate fine-art olive/eucalyptus line art divider in muted champagne gold and sage.
 */
export function BotanicalDivider({ className = '' }: BotanicalProps) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-[#D5C197]" />
      <svg
        width="44"
        height="20"
        viewBox="0 0 44 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#4F6352] shrink-0"
      >
        <path
          d="M2 10C10 10 16 10 22 10C28 10 34 10 42 10"
          stroke="#B59352"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M22 10C19.5 6 16.5 4.5 13 5C14.2 8.2 17.5 10 22 10Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M22 10C24.5 6 27.5 4.5 31 5C29.8 8.2 26.5 10 22 10Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M22 10C19.5 14 16.5 15.5 13 15C14.2 11.8 17.5 10 22 10Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M22 10C24.5 14 27.5 15.5 31 15C29.8 11.8 26.5 10 22 10Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="10" r="1.4" fill="#B59352" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-[#D5C197]" />
    </div>
  );
}

/**
 * Subtle vertical botanical sprig accent used alongside editorial headings.
 */
export function BotanicalSprig({ className = '' }: BotanicalProps) {
  return (
    <svg
      width="32"
      height="64"
      viewBox="0 0 32 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-[#4F6352]/70 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M16 60C16 42 15 24 16 4"
        stroke="#B59352"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M15.8 48C10 46 6 42 5.5 36.5C11 37 14.5 41.5 15.8 48Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M15.7 38C21.5 36 25.5 32 26 26.5C20.5 27 17 31.5 15.7 38Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M15.6 28C10.5 25.5 7 21.5 7 16C11.8 16.8 14.8 21.2 15.6 28Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M15.9 18C20.8 15.8 23.8 12.2 24.2 7.5C19.8 8.2 16.8 12 15.9 18Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="4" r="1.4" fill="#B59352" />
    </svg>
  );
}
