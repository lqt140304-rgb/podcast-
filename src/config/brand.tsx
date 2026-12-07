import React from 'react';

export const CANVAS_W = 1080;
export const CANVAS_H = 1920;

export const FRAME = {
  left: 50,
  top: 378,
  width: 980,
  height: 1140,
  borderRadius: 44,
} as const;

export const SQUIRCLE = FRAME;

export const CHANNEL_BRAND = {
  label: 'TRANG SÁCH ĐÊM',
  episodeTag: 'TẬP 01',
  showHeader: true,
  showProgressBar: true,
} as const;

export const COLORS = {
  bgBlack: '#000000',
  gold: '#F0C975',
  amber: '#E8A849',
  amberDeep: '#DDA142',
  white: '#FAF6EE',
  softWhite: '#F8F4EC',
  hairline: 'rgba(240, 201, 117, 0.30)',
  paper: '#F1E6D2',
  paperInk: '#2E251F',
  paperHeading: '#6E2E4A',
  paperSubtle: '#5C4D42',
} as const;

export const FONTS = {
  script: '"Dancing Script", cursive',
  sansBold: '"Montserrat", "Be Vietnam Pro", sans-serif',
  sansBody: '"Be Vietnam Pro", sans-serif',
  serifBook: '"Lora", serif',
} as const;

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const EditorialHeader: React.FC = () => {
  if (!CHANNEL_BRAND.showHeader) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 304,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      {/* Delicate original open-book hairline emblem */}
      <svg
        viewBox="0 0 24 18"
        width={24}
        height={18}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: 0.85 }}
      >
        <path
          d="M12 4.5C9.8 2.8 6.4 2.2 2.5 2.5V14.5C6.4 14.2 9.8 14.8 12 16.5C14.2 14.8 17.6 14.2 21.5 14.5V2.5C17.6 2.2 14.2 2.8 12 4.5Z"
          stroke={COLORS.gold}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 4.5V16.5"
          stroke={COLORS.gold}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 21,
          fontWeight: 600,
          letterSpacing: '0.26em',
          color: 'rgba(240, 201, 117, 0.78)',
          textTransform: 'uppercase',
        }}
      >
        {CHANNEL_BRAND.label}  ·  {CHANNEL_BRAND.episodeTag}
      </span>
    </div>
  );
};

interface MinimalProgressBarProps {
  progress: number;
  currentSec: number;
  totalSec: number;
}

export const MinimalProgressBar: React.FC<MinimalProgressBarProps> = ({
  progress,
  currentSec,
  totalSec,
}) => {
  if (!CHANNEL_BRAND.showProgressBar) return null;
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <div
      style={{
        position: 'absolute',
        top: 1558,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 18,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: 'rgba(250, 246, 238, 0.45)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatTime(currentSec)}
      </span>
      <div
        style={{
          width: 360,
          height: 3,
          borderRadius: 999,
          backgroundColor: 'rgba(250, 246, 238, 0.14)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${(clamped * 100).toFixed(2)}%`,
            height: '100%',
            borderRadius: 999,
            backgroundColor: COLORS.gold,
          }}
        />
      </div>
      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: 'rgba(250, 246, 238, 0.45)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatTime(totalSec)}
      </span>
    </div>
  );
};
