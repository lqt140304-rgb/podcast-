import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BrandConfig, ThemeName } from '../types/episode';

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

export const CHANNEL_BRAND: BrandConfig = {
  label: 'TRANG SÁCH ĐÊM',
  episodeTag: 'TẬP 01',
  showHeader: true,
  showProgressBar: true,
};

export interface ThemePalette {
  bgBlack: string;
  gold: string;
  amber: string;
  amberDeep: string;
  white: string;
  softWhite: string;
  hairline: string;
  glowRgba: string;
  glowSecondaryRgba: string;
  washGradient: string;
  paper: string;
  paperEdge: string;
  paperInk: string;
  paperHeading: string;
  paperSubtle: string;
  headerMuted: string;
  trackBg: string;
  iconStyle: 'book' | 'moon';
}

export const THEME_PALETTES: Record<ThemeName, ThemePalette> = {
  'vintage-teal': {
    bgBlack: '#000000',
    gold: '#F0C975',
    amber: '#E8A849',
    amberDeep: '#DDA142',
    white: '#FAF6EE',
    softWhite: '#F8F4EC',
    hairline: 'rgba(240, 201, 117, 0.28)',
    glowRgba: 'rgba(240, 201, 117, 0.55)',
    glowSecondaryRgba: 'rgba(221, 161, 66, 0.30)',
    washGradient:
      'linear-gradient(155deg, rgba(16, 48, 46, 0.34) 0%, rgba(18, 22, 20, 0.14) 48%, rgba(72, 46, 18, 0.24) 100%)',
    paper: '#F1E6D2',
    paperEdge: '#DFCEB0',
    paperInk: '#2E251F',
    paperHeading: '#6E2E4A',
    paperSubtle: '#5C4D42',
    headerMuted: 'rgba(240, 201, 117, 0.78)',
    trackBg: 'rgba(250, 246, 238, 0.14)',
    iconStyle: 'book',
  },
  'sepia-cinema': {
    bgBlack: '#000000',
    gold: '#F2C97D',
    amber: '#E39445',
    amberDeep: '#D68639',
    white: '#FAF3E6',
    softWhite: '#F6EDE0',
    hairline: 'rgba(242, 201, 125, 0.32)',
    glowRgba: 'rgba(242, 201, 125, 0.58)',
    glowSecondaryRgba: 'rgba(227, 148, 69, 0.32)',
    washGradient:
      'linear-gradient(155deg, rgba(64, 34, 18, 0.36) 0%, rgba(28, 18, 12, 0.16) 50%, rgba(92, 54, 22, 0.28) 100%)',
    paper: '#F3E7D3',
    paperEdge: '#DFC9A6',
    paperInk: '#2E2219',
    paperHeading: '#7A3528',
    paperSubtle: '#5B483C',
    headerMuted: 'rgba(242, 201, 125, 0.80)',
    trackBg: 'rgba(250, 243, 230, 0.14)',
    iconStyle: 'book',
  },
  'midnight-indigo': {
    bgBlack: '#000000',
    gold: '#F5D88E',
    amber: '#8DB4E2',
    amberDeep: '#76A0D4',
    white: '#F2F5FA',
    softWhite: '#E9EEF6',
    hairline: 'rgba(176, 204, 240, 0.30)',
    glowRgba: 'rgba(245, 216, 142, 0.55)',
    glowSecondaryRgba: 'rgba(141, 180, 226, 0.32)',
    washGradient:
      'linear-gradient(155deg, rgba(12, 26, 56, 0.44) 0%, rgba(12, 18, 32, 0.20) 50%, rgba(36, 48, 78, 0.28) 100%)',
    paper: '#EAE6DF',
    paperEdge: '#CFC8BC',
    paperInk: '#1F2633',
    paperHeading: '#2A3D66',
    paperSubtle: '#465063',
    headerMuted: 'rgba(202, 220, 246, 0.82)',
    trackBg: 'rgba(242, 245, 250, 0.15)',
    iconStyle: 'moon',
  },
};

export const COLORS = {
  ...THEME_PALETTES['vintage-teal'],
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

export const EditorialHeader: React.FC<{
  brand?: BrandConfig;
  palette?: ThemePalette;
}> = ({ brand = CHANNEL_BRAND, palette = THEME_PALETTES['vintage-teal'] }) => {
  if (brand.showHeader === false) return null;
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
      {palette.iconStyle === 'moon' ? (
        <svg
          viewBox="0 0 22 22"
          width={21}
          height={21}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: 0.88 }}
        >
          <path
            d="M17.5 13.8A7.5 7.5 0 0 1 8.2 4.5a7.5 7.5 0 1 0 9.3 9.3Z"
            stroke={palette.gold}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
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
            stroke={palette.gold}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 4.5V16.5"
            stroke={palette.gold}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 21,
          fontWeight: 600,
          letterSpacing: '0.26em',
          color: palette.headerMuted,
          textTransform: 'uppercase',
        }}
      >
        {brand.label}
        {brand.episodeTag ? `  ·  ${brand.episodeTag}` : ''}
      </span>
    </div>
  );
};

interface MinimalProgressBarProps {
  progress: number;
  currentSec: number;
  totalSec: number;
  brand?: BrandConfig;
  palette?: ThemePalette;
}

export const MinimalProgressBar: React.FC<MinimalProgressBarProps> = ({
  progress,
  currentSec,
  totalSec,
  brand = CHANNEL_BRAND,
  palette = THEME_PALETTES['vintage-teal'],
}) => {
  const frame = useCurrentFrame();
  if (brand.showProgressBar === false) return null;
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
        gap: 16,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      {/* Subtle animated 4-bar micro-equalizer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          height: 14,
          marginRight: 2,
        }}
      >
        {[0, 1, 2, 3].map((idx) => {
          const h = 4 + Math.abs(Math.sin(frame * 0.24 + idx * 1.15)) * 9;
          return (
            <div
              key={idx}
              style={{
                width: 2.5,
                height: h,
                borderRadius: 2,
                backgroundColor: palette.gold,
                opacity: 0.72,
              }}
            />
          );
        })}
      </div>

      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: 'rgba(250, 246, 238, 0.48)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatTime(currentSec)}
      </span>
      <div
        style={{
          width: 340,
          height: 3,
          borderRadius: 999,
          backgroundColor: palette.trackBg,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${(clamped * 100).toFixed(2)}%`,
            height: '100%',
            borderRadius: 999,
            backgroundColor: palette.gold,
          }}
        />
      </div>
      <span
        style={{
          fontFamily: FONTS.sansBody,
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: 'rgba(250, 246, 238, 0.48)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatTime(totalSec)}
      </span>
    </div>
  );
};
