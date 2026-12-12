import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  compact?: boolean;
  inverted?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  compact = false,
  inverted = false,
}) => {
  const iconDim = size === 'lg' ? 48 : size === 'sm' ? 34 : 38;

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`shrink-0 flex items-center justify-center rounded-xl border ${
          inverted
            ? 'bg-white/[0.08] border-white/15 shadow-inner shadow-white/5'
            : 'bg-clinic-50 border-clinic-100'
        }`}
        style={{ width: iconDim, height: iconDim }}
        aria-hidden="true"
      >
        <svg
          width={iconDim * 0.72}
          height={iconDim * 0.72}
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.5 18C6.6 11.4 11.9 7.8 18 7.8C24.1 7.8 29.4 11.4 32.5 18C29.4 24.6 24.1 28.2 18 28.2C11.9 28.2 6.6 24.6 3.5 18Z"
            stroke={inverted ? '#E0ECFF' : '#0E316E'}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={inverted ? 'rgba(37, 104, 232, 0.22)' : '#FFFFFF'}
          />
          <circle cx="18" cy="18" r="6.7" fill={inverted ? '#3B82F6' : '#1B56C4'} />
          <circle
            cx="18"
            cy="18"
            r="4.9"
            stroke="#93C5FD"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <circle cx="18" cy="18" r="2.8" fill="#061226" />
          <circle cx="15.7" cy="15.6" r="1.35" fill="#FFFFFF" />
          <circle cx="20.4" cy="19.9" r="0.65" fill="#BFDBFE" />
        </svg>
      </div>

      {showText && (
        <div className="min-w-0 leading-tight">
          <div
            className={`font-semibold tracking-tight truncate ${
              inverted ? 'text-white' : 'text-clinic-950'
            } ${size === 'lg' ? 'text-lg' : compact ? 'text-[14px]' : 'text-[15px]'}`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Raymundo San Diego
          </div>
          <div
            className={`truncate ${
              inverted ? 'text-blue-200/70' : 'text-slate-500'
            } ${size === 'lg' ? 'text-sm mt-0.5' : 'text-[11px]'}`}
          >
            Eye &amp; Medical Clinic
          </div>
        </div>
      )}
    </div>
  );
};
