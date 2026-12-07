import React from 'react';
import { interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EditorialHeader,
  FRAME,
  MinimalProgressBar,
} from '../config/brand';

interface SquircleStageProps {
  children: React.ReactNode;
  overlayChildren?: React.ReactNode;
  isPaper?: boolean;
  filmBurn?: boolean;
  beatSeed?: string;
}

export const SquircleStage: React.FC<SquircleStageProps> = ({
  children,
  overlayChildren,
  isPaper = false,
  filmBurn = false,
  beatSeed = 'ep01',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Step grain seed every 2 frames for subtle 12fps analog film grain feel
  const grainFrame = Math.floor(frame / 2);
  const grainX = (random(`gx-${grainFrame}`) - 0.5) * 40;
  const grainY = (random(`gy-${grainFrame}`) - 0.5) * 40;

  const dustFlicker = filmBurn
    ? interpolate(Math.sin(frame * 0.42), [-1, 1], [0.55, 0.95])
    : 0;

  const progress = frame / Math.max(1, durationInFrames - 1);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.bgBlack,
        overflow: 'hidden',
      }}
    >
      {/* Original Literary Header in upper cinema margin */}
      <EditorialHeader />

      {/* Editorial Cinema Window Container */}
      <div
        style={{
          position: 'absolute',
          left: FRAME.left,
          top: FRAME.top,
          width: FRAME.width,
          height: FRAME.height,
          borderRadius: FRAME.borderRadius,
          border: '1.5px solid rgba(240, 201, 117, 0.28)',
          boxShadow: '0 0 60px rgba(240, 201, 117, 0.06)',
          overflow: 'hidden',
          backgroundColor: '#050707',
          transform: 'translateZ(0)',
        }}
      >
        {/* Base visual media / paper card */}
        {children}

        {/* Vintage Teal-Amber Color Grade + Soft Vignette */}
        {!isPaper ? (
          <>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(155deg, rgba(16, 48, 46, 0.34) 0%, rgba(18, 22, 20, 0.14) 48%, rgba(72, 46, 18, 0.24) 100%)',
                mixBlendMode: 'multiply',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(circle at 50% 44%, rgba(255, 198, 92, 0.08) 0%, rgba(0, 0, 0, 0.18) 58%, rgba(0, 0, 0, 0.78) 100%)',
                pointerEvents: 'none',
              }}
            />
          </>
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0) 58%, rgba(28, 20, 14, 0.36) 100%)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Opening vintage film dust & cyan/amber specks (Hook Beat 01) */}
        {filmBurn && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: dustFlicker,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 12,
                top: 120,
                width: 44,
                height: 760,
                background:
                  'linear-gradient(180deg, rgba(255,70,40,0) 0%, rgba(255,80,45,0.16) 35%, rgba(65,220,200,0.14) 72%, rgba(0,0,0,0) 100%)',
                filter: 'blur(18px)',
              }}
            />
            {[
              { x: 112, y: 740, w: 20, h: 26, c: '#7FFFD4', rot: 14 },
              { x: 405, y: 920, w: 14, h: 20, c: '#72F5DC', rot: -18 },
              { x: 245, y: 470, w: 11, h: 11, c: '#9CEEE0', rot: 8 },
              { x: 640, y: 215, w: 10, h: 14, c: '#F8A47C', rot: 22 },
              { x: 785, y: 810, w: 10, h: 13, c: '#7BE8D6', rot: -10 },
            ].map((speck, idx) => {
              const drift = Math.sin(frame * 0.25 + idx * 1.7) * 8;
              const vis = random(`${beatSeed}-dust-${grainFrame}-${idx}`) > 0.28 ? 0.8 : 0.22;
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: speck.x,
                    top: speck.y + drift,
                    width: speck.w,
                    height: speck.h,
                    backgroundColor: speck.c,
                    borderRadius: '45% 55% 60% 40%',
                    transform: `rotate(${speck.rot}deg)`,
                    filter: 'blur(2.5px)',
                    opacity: vis,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Subtle analog 35mm film grain */}
        <svg
          style={{
            position: 'absolute',
            left: -40,
            top: -40,
            width: FRAME.width + 80,
            height: FRAME.height + 80,
            opacity: isPaper ? 0.035 : 0.055,
            pointerEvents: 'none',
            transform: `translate(${grainX.toFixed(1)}px, ${grainY.toFixed(1)}px)`,
          }}
        >
          <filter id="filmGrainFilter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="2"
              seed={grainFrame % 24}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#filmGrainFilter)" />
        </svg>

        {/* Kinetic Typography Layer */}
        {overlayChildren}
      </div>

      {/* Minimal Audio Progress Bar in lower cinema margin */}
      <MinimalProgressBar
        progress={progress}
        currentSec={frame / fps}
        totalSec={durationInFrames / fps}
      />
    </div>
  );
};
