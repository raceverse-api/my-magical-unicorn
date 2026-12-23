import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export const StarIcon: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 2.5L17.4 9.7L25.2 10.7L19.5 16.1L20.9 23.9L14 20.1L7.1 23.9L8.5 16.1L2.8 10.7L10.6 9.7L14 2.5Z"
      fill="url(#rv-star-grad)"
      stroke="#d4891c"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="rv-star-grad" x1="14" y1="2.5" x2="14" y2="24" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff5a8" />
        <stop offset="0.55" stopColor="#ffcb47" />
        <stop offset="1" stopColor="#f59e24" />
      </linearGradient>
    </defs>
  </svg>
);

export const SoundIcon: React.FC<IconProps & { muted?: boolean }> = ({
  size = 24,
  muted = false,
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M11 5L6.5 9H3.5C2.95 9 2.5 9.45 2.5 10V14C2.5 14.55 2.95 15 3.5 15H6.5L11 19V5Z"
      fill="currentColor"
    />
    {muted ? (
      <path
        d="M16 9L21 15M21 9L16 15"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    ) : (
      <>
        <path
          d="M15.2 8.8C16.7 10.3 16.7 13.7 15.2 15.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M18.2 6.2C21.2 9.2 21.2 14.8 18.2 17.8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </>
    )}
  </svg>
);

export const SettingsIcon: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="2.2" />
    <path
      d="M12 2.8V5.1M12 18.9V21.2M4.9 4.9L6.6 6.6M17.4 17.4L19.1 19.1M2.8 12H5.1M18.9 12H21.2M4.9 19.1L6.6 17.4M17.4 6.6L19.1 4.9"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3.5 10.8L12 3.8L20.5 10.8V19.2C20.5 20.1 19.8 20.8 18.9 20.8H5.1C4.2 20.8 3.5 20.1 3.5 19.2V10.8Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M9.5 20.8V14.2H14.5V20.8" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);

export const BackIcon: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M15.5 5.5L8.5 12L15.5 18.5"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SparkleDiceIcon: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="9" cy="9" r="1.5" fill="currentColor" />
    <circle cx="15" cy="9" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="9" cy="15" r="1.5" fill="currentColor" />
    <circle cx="15" cy="15" r="1.5" fill="currentColor" />
  </svg>
);

export const HeartIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 20.6C12 20.6 4 15.4 4 9.4C4 6.6 6.2 4.5 8.8 4.5C10.4 4.5 11.4 5.3 12 6.4C12.6 5.3 13.6 4.5 15.2 4.5C17.8 4.5 20 6.6 20 9.4C20 15.4 12 20.6 12 20.6Z"
      fill="#ff6ea8"
      stroke="#d94884"
      strokeWidth="1.6"
    />
  </svg>
);

export const DropletIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2C12 3.2 5.5 10.6 5.5 15C5.5 18.6 8.4 21.2 12 21.2C15.6 21.2 18.5 18.6 18.5 15C18.5 10.6 12 3.2 12 3.2Z"
      fill="#46c8e8"
      stroke="#2396b8"
      strokeWidth="1.6"
    />
    <path d="M9.5 14.5C9.5 16.1 10.4 17.3 11.7 17.7" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="4.8" fill="#ffb838" stroke="#d98712" strokeWidth="1.6" />
    <path
      d="M12 3V5.2M12 18.8V21M3 12H5.2M18.8 12H21M5.6 5.6L7.2 7.2M16.8 16.8L18.4 18.4M5.6 18.4L7.2 16.8M16.8 7.2L18.4 5.6"
      stroke="#e39a1c"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const SpaToolSvg: React.FC<{
  tool:
    | 'hand'
    | 'shower'
    | 'shampoo'
    | 'sponge'
    | 'towel'
    | 'brush'
    | 'tickle'
    | 'treat'
    | 'accessory';
  size?: number;
}> = ({ tool, size = 32 }) => {
  switch (tool) {
    case 'hand':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M8 28Q10 10 28 8Q26 26 8 28Z"
            fill="#6ed48a"
            stroke="#2f854b"
            strokeWidth="2"
          />
          <path d="M10 26L24 12" stroke="#2f854b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'shower':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M12 18L22 8C24.5 5.5 28.5 7 29.5 10L18 21.5L12 18Z" fill="#7fd8f5" stroke="#2f8cb0" strokeWidth="2" />
          <path d="M8 28L15 20" stroke="#9ec4d9" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2" fill="#46c8e8" />
          <circle cx="29" cy="21" r="2" fill="#46c8e8" />
          <circle cx="27" cy="29" r="2" fill="#46c8e8" />
        </svg>
      );
    case 'shampoo':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="10" y="12" width="16" height="19" rx="6" fill="#ff8cc6" stroke="#c94b8c" strokeWidth="2" />
          <rect x="14" y="6" width="8" height="6" rx="2" fill="#ffd966" stroke="#c98d1a" strokeWidth="1.8" />
          <circle cx="18" cy="21" r="4" fill="#fff2fa" />
        </svg>
      );
    case 'sponge':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="5" y="10" width="26" height="16" rx="7" fill="#ffe169" stroke="#d49b1a" strokeWidth="2" />
          <circle cx="12" cy="16" r="2" fill="#e6a82e" />
          <circle cx="20" cy="20" r="2.2" fill="#e6a82e" />
          <circle cx="25" cy="15" r="1.7" fill="#e6a82e" />
        </svg>
      );
    case 'towel':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="7" y="8" width="22" height="20" rx="5" fill="#d9c2ff" stroke="#7c5ce6" strokeWidth="2" />
          <path d="M7 22H29" stroke="#ffffff" strokeWidth="3" />
          <path d="M11 14H25" stroke="#b291f7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'brush':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="22" cy="13" rx="9" ry="6.5" transform="rotate(-30 22 13)" fill="#ff82b8" stroke="#bf417b" strokeWidth="2" />
          <path d="M16 19L8 28" stroke="#b992ff" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'tickle':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 28C12 16 18 9 29 7C27 18 20 24 9 28Z" fill="#ffb8e0" stroke="#c94b8c" strokeWidth="2" />
          <path d="M9 28L25 11" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'treat':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="21" r="10" fill="#ff6b98" stroke="#c23664" strokeWidth="2" />
          <ellipse cx="18" cy="9" rx="6" ry="3.2" fill="#56d18a" stroke="#2d8f56" strokeWidth="1.6" />
          <circle cx="14" cy="18" r="2" fill="#ffd6e5" />
        </svg>
      );
    case 'accessory':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="18" rx="7" ry="5" transform="rotate(-18 12 18)" fill="#ff6ea8" stroke="#bf3872" strokeWidth="2" />
          <ellipse cx="24" cy="18" rx="7" ry="5" transform="rotate(18 24 18)" fill="#ff6ea8" stroke="#bf3872" strokeWidth="2" />
          <circle cx="18" cy="18" r="3.8" fill="#ffd966" stroke="#c98818" strokeWidth="1.8" />
        </svg>
      );
  }
};
