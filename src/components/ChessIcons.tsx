import React from 'react';
import type { PieceChar } from '../utils/chessPreview';
import type { PlatformId } from '../utils/platform';

export function ChessCoreLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#181B20" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="12.5" stroke="#F4F4F4" strokeOpacity="0.1" strokeWidth="1.5" />
      <rect x="15" y="15" width="15" height="15" rx="2.5" fill="#20242A" />
      <rect x="34" y="15" width="15" height="15" rx="2.5" fill="#70B58B" />
      <rect x="15" y="34" width="15" height="15" rx="2.5" fill="#82A9D6" fillOpacity="0.3" />
      <rect x="34" y="34" width="15" height="15" rx="2.5" fill="#20242A" />
      <path
        d="M23.5 44.5V35.2C23.5 31.6 25.8 28.9 29.2 27.6L26.6 24.4L31.4 18.8H36.2L34.7 23.4L39.4 27V31.6L34.2 30.6C32.7 31.9 32.1 33.5 32.1 35.2V44.5H23.5Z"
        fill="#F4F4F4"
      />
      <rect x="20.5" y="45.5" width="23" height="3.8" rx="1.6" fill="#70B58B" />
    </svg>
  );
}

export function PlatformIcon({ platform, className = 'w-5 h-5' }: { platform: PlatformId; className?: string }) {
  if (platform === 'windows') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M3 5.4L10.9 4.3V11.3H3V5.4ZM11.9 4.1L21 2.8V11.3H11.9V4.1ZM3 12.3H10.9V19.4L3 18.3V12.3ZM11.9 12.3H21V20.9L11.9 19.6V12.3Z" />
      </svg>
    );
  }
  if (platform === 'macos') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M16.365 12.912c-.022-2.297 1.874-3.404 1.96-3.457-1.069-1.563-2.732-1.777-3.32-1.801-1.41-.144-2.757.832-3.473.832-.717 0-1.825-.813-3-.791-1.542.023-2.965.898-3.758 2.279-1.605 2.783-.41 6.904 1.152 9.163.765 1.106 1.675 2.349 2.87 2.304 1.153-.046 1.588-.746 2.981-.746 1.392 0 1.785.746 3 .722 1.24-.022 2.025-1.126 2.785-2.235.879-1.284 1.24-2.528 1.261-2.593-.028-.012-2.435-.934-2.458-3.677ZM14.075 6.453c.636-.771 1.065-1.842.948-2.912-.916.037-2.026.61-2.683 1.38-.588.68-1.104 1.771-.966 2.816 1.022.079 2.065-.513 2.701-1.284Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3c-2.6 0-4.2 2-4.2 4.8 0 1.5.5 2.7.5 3.6 0 1.2-2.3 3-2.3 5.5 0 2 1.7 3.6 6 3.6s6-1.6 6-3.6c0-2.5-2.3-4.3-2.3-5.5 0-.9.5-2.1.5-3.6C16.2 5 14.6 3 12 3Z" />
      <path d="M10.2 8.2h.01M13.8 8.2h.01" />
      <path d="M10.5 10.6c1 .6 2 .6 3 0" />
    </svg>
  );
}

export function ChessPieceSvg({ piece, className = 'w-[78%] h-[78%]' }: { piece: PieceChar; className?: string }) {
  const isWhite = piece === piece.toUpperCase();
  const type = piece.toLowerCase();
  const fill = isWhite ? '#F4F4F4' : '#181B20';
  const stroke = isWhite ? '#181B20' : '#A0A6AF';
  const innerStroke = isWhite ? '#20242A' : '#70B58B';

  switch (type) {
    case 'p':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'r':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          </g>
        </svg>
      );
    case 'n':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="15.5" r="1" fill={innerStroke} stroke="none" />
          </g>
        </svg>
      );
    case 'b':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" stroke={innerStroke} fill="none" />
          </g>
        </svg>
      );
    case 'q':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.3" />
            <circle cx="14" cy="9" r="2.3" />
            <circle cx="22.5" cy="8" r="2.3" />
            <circle cx="31" cy="9" r="2.3" />
            <circle cx="39" cy="12" r="2.3" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          </g>
        </svg>
      );
    case 'k':
    default:
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M20 8h5" stroke={innerStroke} />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" stroke={innerStroke} fill="none" />
          </g>
        </svg>
      );
  }
}
