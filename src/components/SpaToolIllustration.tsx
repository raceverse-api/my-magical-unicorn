import React from 'react';
import type { SpaToolId } from '@/data/types';

interface SpaToolIllustrationProps {
  tool: SpaToolId;
  size?: number;
}

/**
 * Recognizable, child-friendly multi-color storybook illustrations for every
 * Spa gameplay tool (Option A — Sunlit Storybook Bottom Dock).
 */
export const SpaToolIllustration: React.FC<SpaToolIllustrationProps> = ({ tool, size = 34 }) => {
  switch (tool) {
    case 'hand':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M11 35C11 20 22 10 38 9C37 25 27 36 12 36Z"
            fill="#69cf78"
            stroke="#2f7d42"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M12 35C19 28 26 21 35 13" stroke="#d8ffcf" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 24L24 23M22 18L29 18" stroke="#3d9652" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="35" cy="34" r="5.5" fill="#ffe174" stroke="#c88d22" strokeWidth="2" />
        </svg>
      );
    case 'shower':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M10 14C16 14 21 15 24 19" stroke="#d49c3a" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M21 15L34 22C36 23 36 26 34 27L24 31C21 32 18 30 18 27V18C18 15 19.5 14 21 15Z"
            fill="#ffe28c"
            stroke="#b57a1f"
            strokeWidth="2.4"
          />
          <path d="M25 33L23 40M30 31L29 39M35 28L36 36" stroke="#4cc7f0" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="23" cy="41" r="1.8" fill="#7be3ff" />
          <circle cx="29" cy="40" r="1.8" fill="#7be3ff" />
        </svg>
      );
    case 'shampoo':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M21 9H28M24 9V14" stroke="#8d5ac4" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="19" y="13" width="10" height="5" rx="2" fill="#ffd978" stroke="#9e6d24" strokeWidth="2" />
          <rect x="14" y="18" width="20" height="22" rx="7" fill="#ff96cc" stroke="#b03e7c" strokeWidth="2.4" />
          <rect x="18" y="24" width="12" height="10" rx="4" fill="#fff7fb" />
          <circle cx="36" cy="14" r="3.5" fill="#d8f5ff" stroke="#62bee8" strokeWidth="1.6" />
          <circle cx="11" cy="17" r="2.5" fill="#d8f5ff" stroke="#62bee8" strokeWidth="1.5" />
        </svg>
      );
    case 'sponge':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect
            x="9"
            y="14"
            width="30"
            height="22"
            rx="9"
            fill="#ffda66"
            stroke="#c6881e"
            strokeWidth="2.4"
          />
          <circle cx="17" cy="22" r="2.6" fill="#e29e2a" />
          <circle cx="27" cy="20" r="2.2" fill="#e29e2a" />
          <circle cx="23" cy="29" r="2.8" fill="#e29e2a" />
          <circle cx="32" cy="28" r="2.2" fill="#e29e2a" />
          <circle cx="13" cy="12" r="4" fill="#ffffff" stroke="#8ed8f8" strokeWidth="1.6" />
          <circle cx="35" cy="12" r="3.2" fill="#ffffff" stroke="#8ed8f8" strokeWidth="1.6" />
        </svg>
      );
    case 'towel':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="10" y="12" width="28" height="24" rx="6" fill="#fff2de" stroke="#c88c52" strokeWidth="2.4" />
          <path d="M10 21H38" stroke="#ff96b8" strokeWidth="4.5" />
          <path d="M10 28H38" stroke="#92d8f8" strokeWidth="3.5" />
          <path d="M14 36V40M20 36V40M28 36V40M34 36V40" stroke="#d8a26c" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'brush':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <ellipse cx="29" cy="17" rx="11" ry="8" transform="rotate(-30 29 17)" fill="#ff84b8" stroke="#a63668" strokeWidth="2.4" />
          <path d="M21 24L11 36" stroke="#d8864c" strokeWidth="6" strokeLinecap="round" />
          <path d="M21 24L11 36" stroke="#f6bc84" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="27" cy="15" r="1.6" fill="#fff6d6" />
          <circle cx="32" cy="14" r="1.6" fill="#fff6d6" />
          <circle cx="30" cy="19" r="1.6" fill="#fff6d6" />
        </svg>
      );
    case 'tickle':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M12 37C15 21 25 11 38 9C36 22 28 32 15 35Z"
            fill="#b694ff"
            stroke="#5d3ca6"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M11 38C18 30 27 21 36 12" stroke="#fff2b2" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 18L26 22M28 13L31 17" stroke="#ffd4ef" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'treat':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M15 26H33L30 39H18L15 26Z" fill="#f2b872" stroke="#a8682c" strokeWidth="2.4" strokeLinejoin="round" />
          <path
            d="M13 26C13 17 19 12 24 12C29 12 35 17 35 26Z"
            fill="#ff8ec2"
            stroke="#b43d76"
            strokeWidth="2.4"
          />
          <circle cx="24" cy="11" r="3.8" fill="#ff4d79" stroke="#a42246" strokeWidth="1.8" />
          <circle cx="20" cy="20" r="1.5" fill="#fff6b8" />
          <circle cx="28" cy="21" r="1.5" fill="#8ce8ff" />
        </svg>
      );
    case 'accessory':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M10 32L14 16L21 23L24 13L27 23L34 16L38 32Z"
            fill="#ffd662"
            stroke="#b67a1c"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="11" y="32" width="26" height="5" rx="2.5" fill="#ff7eb8" stroke="#a8366c" strokeWidth="2" />
          <circle cx="24" cy="26" r="2.6" fill="#ff66a6" />
        </svg>
      );
  }
};
