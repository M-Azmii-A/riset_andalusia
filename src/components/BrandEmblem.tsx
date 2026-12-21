interface BrandEmblemProps {
  size?: number;
  className?: string;
}

export function BrandEmblem({ size = 36, className = '' }: BrandEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#F5B800" />
      <path
        d="M20 7.5L31 12V20.5C31 26.8 26.2 31.3 20 33.2C13.8 31.3 9 26.8 9 20.5V12L20 7.5Z"
        fill="#0F2942"
      />
      <rect x="18" y="13.5" width="4" height="11" rx="1" fill="#FFFFFF" />
      <rect x="14.5" y="17" width="11" height="4" rx="1" fill="#FFFFFF" />
      <path
        d="M14 26.2C16.2 25.1 18.2 25.3 20 26.8C21.8 25.3 23.8 25.1 26 26.2"
        stroke="#F5B800"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
