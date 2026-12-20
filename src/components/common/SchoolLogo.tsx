import React from 'react';

interface SchoolLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
}

export const SchoolLogo: React.FC<SchoolLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
  showSubtitle = false,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  const isWhite = variant === 'white';

  return (
    <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      {/* Refined Open-Book Academic Emblem (Navy & Burnished Gold) */}
      <div className={`relative ${iconSizes[size]} flex items-center justify-center shrink-0`}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Left Page */}
          <path
            d="M24 12C19 9.5 13 9 7 10.5V35.5C13 34 19 34.5 24 37.5V12Z"
            fill={isWhite ? '#FFFFFF' : '#E9EEF6'}
            stroke={isWhite ? 'rgba(255,255,255,0.2)' : 'rgba(29,53,102,0.18)'}
            strokeWidth="1"
          />
          <path
            d="M24 12C20.5 10.5 17 10 13.5 10.2V35.2C17 35 20.5 35.5 24 37.5V12Z"
            fill={isWhite ? '#DCE4F2' : '#FFFFFF'}
          />
          {/* Right Page (Gold Leaf) */}
          <path
            d="M24 12C29 9.5 35 9 41 10.5V35.5C35 34 29 34.5 24 37.5V12Z"
            fill="#C4934E"
          />
          <path
            d="M24 12C27.5 10.5 31 10 34.5 10.2V35.2C31 35 27.5 35.5 24 37.5V12Z"
            fill="#D4A663"
          />
          {/* Spine Accent */}
          <path
            d="M24 11V39"
            stroke={isWhite ? '#151D30' : '#1D3566'}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Subtle Gold Base Ribbon */}
          <path
            d="M9 38C14 36.2 19 36.8 24 40C29 36.8 34 36.2 39 38"
            stroke={isWhite ? '#D4A663' : '#1D3566'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {variant !== 'icon' && (
        <div className="flex flex-col text-left leading-none">
          <span
            className={`font-serif font-bold tracking-tight whitespace-nowrap ${
              size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[19px]'
            } ${isWhite ? 'text-white' : 'text-[#1D3566]'}`}
          >
            AcademiaPro
          </span>
          {showSubtitle && (
            <span
              className={`text-[10px] font-sans font-medium tracking-[0.12em] uppercase mt-1 whitespace-nowrap ${
                isWhite ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Accredited · Est. 1984
            </span>
          )}
        </div>
      )}
    </div>
  );
};
