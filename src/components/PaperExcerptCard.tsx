import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONTS } from '../config/brand';
import { PaperEntry } from '../types/episode';

interface PaperExcerptCardProps {
  bookTitle?: string;
  entries: PaperEntry[];
  startFrame: number;
  endFrame: number;
}

function renderHighlightedText(text: string, highlight?: string) {
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <strong style={{ fontWeight: 700, color: '#221814' }}>{highlight}</strong>
      {after}
    </>
  );
}

export const PaperExcerptCard: React.FC<PaperExcerptCardProps> = ({
  bookTitle,
  entries,
  startFrame,
  endFrame,
}) => {
  const localFrame = useCurrentFrame();
  const dur = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, Math.max(0, localFrame / dur));

  const driftY = interpolate(progress, [0, 1], [14, -24]);
  const fadeIn = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: COLORS.paper,
        opacity: fadeIn,
        overflow: 'hidden',
      }}
    >
      {/* Subtle warm paper texture gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 48% 50%, #F6ECDA 0%, #F1E6D2 55%, #DFCEB0 100%)',
        }}
      />

      {/* Tilted -3.2deg book excerpts block with generous left/right padding so zero text clips */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 44,
          padding: '110px 110px 110px 128px',
          transform: `rotate(-3.2deg) translateY(${driftY.toFixed(2)}px) scale(1.0)`,
        }}
      >
        {bookTitle && (
          <div
            style={{
              fontFamily: FONTS.sansBody,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'rgba(92, 77, 66, 0.75)',
              marginBottom: -20,
            }}
          >
            {bookTitle}
          </div>
        )}

        {entries.map((entry, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: idx === 1 ? 1 : 0.88,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.sansBody,
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.24,
                color: COLORS.paperHeading,
              }}
            >
              {entry.heading}
            </div>
            <div
              style={{
                fontFamily: FONTS.serifBook,
                fontSize: 26,
                fontWeight: 400,
                lineHeight: 1.48,
                color: COLORS.paperSubtle,
              }}
            >
              {renderHighlightedText(entry.body, entry.highlight)}
            </div>
          </div>
        ))}
      </div>

      {/* Authentic top/bottom tilt-shift cream haze */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 200,
          background:
            'linear-gradient(180deg, rgba(235, 221, 194, 0.92) 0%, rgba(235, 221, 194, 0) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 220,
          background:
            'linear-gradient(0deg, rgba(235, 221, 194, 0.94) 0%, rgba(235, 221, 194, 0) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
