import React from 'react';
import type { SpaToolId } from '@/data/types';

export type MonoIconName =
  | 'play'
  | 'back'
  | 'home'
  | 'sound'
  | 'sound-off'
  | 'settings'
  | 'star'
  | 'star-solid'
  | 'leaf'
  | 'shower'
  | 'shampoo'
  | 'sponge'
  | 'towel'
  | 'brush'
  | 'feather'
  | 'treat'
  | 'bow'
  | 'palette'
  | 'sparkles'
  | 'lock'
  | 'check'
  | 'replay'
  | 'paw'
  | 'compass'
  | 'flower'
  | 'tulip'
  | 'crown'
  | 'gamepad'
  | 'camera'
  | 'heart'
  | 'droplet'
  | 'moon'
  | 'dice'
  | 'boat';

interface IconProps {
  name: MonoIconName;
  size?: number;
  className?: string;
}

/**
 * Unified Monochrome Icon System (24x24 optical grid, uniform 2px rounded stroke,
 * single-color currentColor — adapts automatically to light glass or dark scrims).
 */
export const MonoIcon: React.FC<IconProps> = ({ name, size = 22, className }) => {
  const baseProps: React.SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'play':
      return (
        <svg {...baseProps}>
          <polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'back':
      return (
        <svg {...baseProps}>
          <path d="M15 6l-6 6 6 6" />
        </svg>
      );
    case 'home':
      return (
        <svg {...baseProps}>
          <path d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5z" />
          <path d="M9.5 20.5V14h5v6.5" />
        </svg>
      );
    case 'sound':
      return (
        <svg {...baseProps}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg {...baseProps}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M16 9l5 6M21 9l-5 6" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
      );
    case 'star':
      return (
        <svg {...baseProps}>
          <path d="M12 3l2.7 5.6 6.2.9-4.5 4.3 1.1 6.2L12 17l-5.5 3 1.1-6.2-4.5-4.3 6.2-.9L12 3z" />
        </svg>
      );
    case 'star-solid':
      return (
        <svg {...baseProps}>
          <path
            d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...baseProps}>
          <path d="M5 19C6 10 11 5 19 5c0 8-5 13-14 14z" />
          <path d="M5 19l9-9" />
        </svg>
      );
    case 'shower':
      return (
        <svg {...baseProps}>
          <path d="M7 11l7-7a3 3 0 0 1 4 4l-7 7-4-4z" />
          <path d="M4 20l4-4" />
          <path d="M15 15v2M18 13v2M17 18v2" />
        </svg>
      );
    case 'shampoo':
      return (
        <svg {...baseProps}>
          <rect x="7" y="8" width="10" height="13" rx="3" />
          <path d="M10 8V5h4v3" />
          <circle cx="12" cy="14" r="2" />
        </svg>
      );
    case 'sponge':
      return (
        <svg {...baseProps}>
          <rect x="3" y="7" width="18" height="10" rx="5" />
          <circle cx="8.5" cy="11" r="0.8" fill="currentColor" />
          <circle cx="12.5" cy="13.5" r="0.8" fill="currentColor" />
          <circle cx="16" cy="10.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'towel':
      return (
        <svg {...baseProps}>
          <rect x="5" y="5" width="14" height="14" rx="3" />
          <path d="M5 14h14M9 9h6" />
        </svg>
      );
    case 'brush':
      return (
        <svg {...baseProps}>
          <ellipse cx="15" cy="9" rx="5.5" ry="4" transform="rotate(-35 15 9)" />
          <path d="M11 13l-6 6" />
        </svg>
      );
    case 'feather':
      return (
        <svg {...baseProps}>
          <path d="M5 19c2-7 6-12 14-14-2 8-7 12-14 14z" />
          <path d="M5 19L15 9" />
        </svg>
      );
    case 'treat':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="14" r="6" />
          <path d="M12 8c0-2.5 2-4 4-4" />
          <path d="M12 8c0-2-1.8-3.5-3.5-3.5" />
        </svg>
      );
    case 'bow':
      return (
        <svg {...baseProps}>
          <path d="M12 12c-3-4-7-4-7 0s4 4 7 0z" />
          <path d="M12 12c3-4 7-4 7 0s-4 4-7 0z" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );
    case 'palette':
      return (
        <svg {...baseProps}>
          <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4a4 4 0 0 0 0-8h-5z" />
          <circle cx="8" cy="10" r="0.9" fill="currentColor" />
          <circle cx="11" cy="7.5" r="0.9" fill="currentColor" />
          <circle cx="15" cy="8.5" r="0.9" fill="currentColor" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg {...baseProps}>
          <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3z" />
          <path d="M18.5 15l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...baseProps}>
          <rect x="5" y="11" width="14" height="9" rx="2.5" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      );
    case 'check':
      return (
        <svg {...baseProps}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
    case 'replay':
      return (
        <svg {...baseProps}>
          <path d="M4 12a8 8 0 1 0 2.3-5.6L4 9" />
          <path d="M4 4v5h5" />
        </svg>
      );
    case 'paw':
      return (
        <svg {...baseProps}>
          <circle cx="8" cy="8.5" r="1.5" />
          <circle cx="12" cy="6.5" r="1.5" />
          <circle cx="16" cy="8.5" r="1.5" />
          <path d="M12 11.5c-3 0-5 2.2-5 4.5 0 1.6 1.2 2.5 2.8 2.5h4.4c1.6 0 2.8-.9 2.8-2.5 0-2.3-2-4.5-5-4.5z" />
        </svg>
      );
    case 'compass':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="10 10 16 8 14 14 8 16 10 10" />
        </svg>
      );
    case 'flower':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 4.5a2.5 2.5 0 0 1 2.5 4.2A2.5 2.5 0 0 1 19 12a2.5 2.5 0 0 1-4.5 3.3A2.5 2.5 0 0 1 12 19.5a2.5 2.5 0 0 1-2.5-4.2A2.5 2.5 0 0 1 5 12a2.5 2.5 0 0 1 4.5-3.3A2.5 2.5 0 0 1 12 4.5z" />
        </svg>
      );
    case 'tulip':
      return (
        <svg {...baseProps}>
          <path d="M12 21v-8" />
          <path d="M12 13c-4 0-6-3-6-7l3 2 3-4 3 4 3-2c0 4-2 7-6 7z" />
          <path d="M12 18c-2 0-4-1-5-3" />
          <path d="M12 18c2 0 4-1 5-3" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...baseProps}>
          <path d="M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9H3z" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg {...baseProps}>
          <rect x="3" y="7" width="18" height="10" rx="5" />
          <path d="M8 10v4M6 12h4" />
          <circle cx="15.5" cy="11" r="0.8" fill="currentColor" />
          <circle cx="17.5" cy="13" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...baseProps}>
          <path d="M4 8h3l2-2.5h6L17 8h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8z" />
          <circle cx="12" cy="13.5" r="3.2" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...baseProps}>
          <path d="M12 20s-7.5-4.8-7.5-10.2C4.5 7 6.6 5 9.2 5c1.5 0 2.4.8 2.8 1.8C12.4 5.8 13.3 5 14.8 5 17.4 5 19.5 7 19.5 9.8 19.5 15.2 12 20 12 20z" />
        </svg>
      );
    case 'droplet':
      return (
        <svg {...baseProps}>
          <path d="M12 3.5S6 10.5 6 14.8a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5z" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...baseProps}>
          <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
        </svg>
      );
    case 'dice':
      return (
        <svg {...baseProps}>
          <rect x="4" y="4" width="16" height="16" rx="3.5" />
          <circle cx="9" cy="9" r="1" fill="currentColor" />
          <circle cx="15" cy="9" r="1" fill="currentColor" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
          <circle cx="9" cy="15" r="1" fill="currentColor" />
          <circle cx="15" cy="15" r="1" fill="currentColor" />
        </svg>
      );
    case 'boat':
      return (
        <svg {...baseProps}>
          <path d="M3 15h18l-2.5 4H5.5L3 15z" />
          <path d="M12 15V6l5 6h-5" />
        </svg>
      );
  }
};

export function spaToolToIconName(tool: SpaToolId): MonoIconName {
  switch (tool) {
    case 'hand':
      return 'leaf';
    case 'shower':
      return 'shower';
    case 'shampoo':
      return 'shampoo';
    case 'sponge':
      return 'sponge';
    case 'towel':
      return 'towel';
    case 'brush':
      return 'brush';
    case 'tickle':
      return 'feather';
    case 'treat':
      return 'treat';
    case 'accessory':
      return 'bow';
  }
}
