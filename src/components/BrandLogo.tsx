import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  showSubtitle = false,
  size = 'md',
}) => {
  const ultraColor = variant === 'dark' ? 'text-white' : 'text-[#0B2239]';
  const subtitleColor = variant === 'dark' ? 'text-slate-300' : 'text-[#0B2239]/80';
  const textSize =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';
  const arcWidth = size === 'sm' ? 92 : size === 'lg' ? 140 : 114;

  return (
    <span className="inline-flex flex-col items-start select-none whitespace-nowrap shrink-0">
      <span className="relative inline-flex flex-col leading-none">
        <svg
          width={arcWidth}
          height="12"
          viewBox="0 0 120 14"
          fill="none"
          aria-hidden="true"
          className="-mb-1"
        >
          <path
            d="M4 12C34 2 84 2 116 11"
            stroke={variant === 'dark' ? '#FFFFFF' : '#0B2239'}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M52 5.2C76 3.5 99 6 116 11"
            stroke="#4CC417"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <span
          className={`font-display font-extrabold italic tracking-tight ${textSize} leading-none`}
        >
          <span className={ultraColor}>ULTRA</span>
          <span className="text-[#4CC417]">TUR</span>
        </span>
      </span>
      {showSubtitle && (
        <span
          className={`mt-1 text-[9px] font-semibold tracking-[0.2em] uppercase ${subtitleColor}`}
        >
          Transporte Universitário
        </span>
      )}
    </span>
  );
};
