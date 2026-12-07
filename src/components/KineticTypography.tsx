import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, FRAME } from '../config/brand';
import { BeatDef } from '../types/episode';

interface KineticTypographyProps {
  beat: BeatDef;
  startFrame: number;
  endFrame: number;
}

const STRONG_SHADOW = '0 4px 18px rgba(0, 0, 0, 0.85), 0 2px 5px rgba(0, 0, 0, 0.95)';
const GOLD_GLOW =
  '0 0 22px rgba(240, 201, 117, 0.58), 0 0 46px rgba(221, 161, 66, 0.3), 0 3px 10px rgba(0, 0, 0, 0.85)';

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  beat,
  startFrame,
  endFrame,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (beat.pattern === 'paper-card') {
    return null;
  }

  const durationFrames = Math.max(1, endFrame - startFrame);

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.7 },
  });

  const fadeOutStart = Math.max(6, durationFrames - 5);
  const fadeOut = beat.fadeOutEnd
    ? 1
    : interpolate(localFrame, [fadeOutStart, durationFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const baseOpacity = Math.min(1, entrance * 1.15) * fadeOut;
  const slideUp = interpolate(entrance, [0, 1], [16, 0]);
  const scaleIn = interpolate(entrance, [0, 1], [0.95, 1]);

  const safeLayer: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    padding: '76px 64px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
    opacity: baseOpacity,
    zIndex: 30,
  };

  const { display } = beat;

  switch (beat.pattern) {
    case 'script-glow': {
      const lines = display.lines || [];
      return (
        <div style={safeLayer}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transform: `translateY(${slideUp.toFixed(1)}px) scale(${scaleIn.toFixed(3)})`,
            }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: FONTS.script,
                  fontSize: lines.length > 1 ? 74 : 78,
                  fontWeight: 700,
                  lineHeight: 1.34,
                  color: COLORS.gold,
                  textShadow: GOLD_GLOW,
                  padding: '2px 8px',
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'bold-stacked': {
      const rows = display.rows || [];
      const isLeft = display.align === 'left';
      return (
        <div
          style={{
            ...safeLayer,
            alignItems: isLeft ? 'flex-start' : 'center',
            paddingLeft: isLeft ? 74 : 64,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isLeft ? 'flex-start' : 'center',
              gap: 4,
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            {rows.map((row, idx) => (
              <div
                key={idx}
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: idx === 0 ? 74 : 80,
                  fontWeight: 900,
                  fontStyle: row.italic ? 'italic' : 'normal',
                  lineHeight: 1.08,
                  letterSpacing: '0.01em',
                  color: row.color === 'amber' ? COLORS.amber : COLORS.white,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {row.text}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'bold-dots': {
      return (
        <div style={{ ...safeLayer, alignItems: 'flex-start', paddingLeft: 74 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: 98,
                fontWeight: 900,
                lineHeight: 1.05,
                color: COLORS.amber,
                textShadow: STRONG_SHADOW,
              }}
            >
              {display.topWord}
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 20,
                alignItems: 'baseline',
                marginTop: 4,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 74,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.1,
                  color: COLORS.white,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.bottomLeft}
              </span>
              <span
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 74,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.1,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.bottomRight}
              </span>
            </div>
            {display.showDots && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 34,
                  marginTop: 44,
                  width: '100%',
                }}
              >
                {[0, 1, 2].map((d) => {
                  const dotAlpha = interpolate(
                    localFrame,
                    [d * 5, d * 5 + 8],
                    [0.2, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                  );
                  return (
                    <div
                      key={d}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        backgroundColor: COLORS.white,
                        opacity: dotAlpha,
                        boxShadow: STRONG_SHADOW,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    case 'lower-third-bold': {
      return (
        <div
          style={{
            ...safeLayer,
            justifyContent: 'flex-end',
            paddingBottom: 140,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.sansBold,
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.16,
              textAlign: 'center',
              color: COLORS.amberDeep,
              textShadow: STRONG_SHADOW,
              letterSpacing: '0.02em',
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            {display.text}
          </div>
        </div>
      );
    }

    case 'bracket-callout': {
      return (
        <div style={safeLayer}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 26,
              transform: `scale(${scaleIn.toFixed(3)})`,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 6,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 64,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.05,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.smallWord}
              </div>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 88,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.02,
                  color: COLORS.white,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.midWord}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 78,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.04,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.topRightWord}
              </div>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 124,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.0,
                  color: COLORS.white,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.bracketWord}
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'arc-top': {
      const arcAngle = interpolate(localFrame, [0, durationFrames], [-4, 4]);
      const cx = FRAME.width / 2;
      const cy = 550;
      const r = 315;
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: baseOpacity,
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          <svg
            viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}
            width={FRAME.width}
            height={FRAME.height}
            style={{
              transform: `rotate(${arcAngle.toFixed(2)}deg)`,
              transformOrigin: `${cx}px ${cy}px`,
            }}
          >
            <defs>
              <path
                id="arcTopPath"
                d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
              />
              <filter id="arcGlow">
                <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#000000" floodOpacity="0.9" />
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#F0C975" floodOpacity="0.45" />
              </filter>
            </defs>
            <text
              fill={COLORS.gold}
              fontFamily={FONTS.sansBold}
              fontSize="50"
              fontWeight="900"
              letterSpacing="5"
              filter="url(#arcGlow)"
            >
              <textPath href="#arcTopPath" startOffset="50%" textAnchor="middle">
                {display.arcText}
              </textPath>
            </text>
          </svg>
        </div>
      );
    }

    case 'split-bracket': {
      return (
        <div style={{ ...safeLayer, padding: '76px 52px' }}>
          <div
            style={{
              display: 'flex',
              width: '100%',
              justifyContent: 'space-between',
              alignItems: 'center',
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 74,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.08,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.leftTop}
              </div>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 74,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.08,
                  color: COLORS.white,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.leftBracket}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16 }}>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 62,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.08,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.rightTop}
              </div>
              <div
                style={{
                  fontFamily: FONTS.sansBold,
                  fontSize: 64,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  lineHeight: 1.08,
                  color: COLORS.amber,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.rightBottom}
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'bold-right-stack': {
      return (
        <div
          style={{
            ...safeLayer,
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            paddingBottom: 150,
            paddingRight: 64,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              textAlign: 'right',
              gap: 6,
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: 50,
                fontWeight: 900,
                lineHeight: 1.08,
                color: COLORS.amber,
                textShadow: STRONG_SHADOW,
              }}
            >
              {display.smallTop}
            </div>
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: 88,
                fontWeight: 900,
                lineHeight: 1.05,
                color: COLORS.amber,
                textShadow: STRONG_SHADOW,
              }}
            >
              {display.bigMid}
            </div>
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: 84,
                fontWeight: 900,
                lineHeight: 1.05,
                color: COLORS.white,
                textShadow: STRONG_SHADOW,
              }}
            >
              {display.bigBottom}
            </div>
          </div>
        </div>
      );
    }

    case 'arc-ring': {
      const spin = interpolate(localFrame, [0, durationFrames], [-5, 5]);
      const cx = FRAME.width / 2;
      const cy = 550;
      const r = 325;
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: baseOpacity,
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          <svg
            viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}
            width={FRAME.width}
            height={FRAME.height}
            style={{
              transform: `rotate(${spin.toFixed(2)}deg) scale(${scaleIn.toFixed(3)})`,
              transformOrigin: `${cx}px ${cy}px`,
            }}
          >
            <defs>
              <path id="ringTop" d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} />
              <path id="ringBottom" d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`} />
              <filter id="ringGoldGlow">
                <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#000000" floodOpacity="0.92" />
                <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#F0C975" floodOpacity="0.55" />
              </filter>
              <filter id="ringWhiteShadow">
                <feDropShadow dx="0" dy="4" stdDeviation="7" floodColor="#000000" floodOpacity="0.95" />
              </filter>
            </defs>
            <text
              fill={COLORS.gold}
              fontFamily={FONTS.sansBold}
              fontSize="48"
              fontWeight="900"
              letterSpacing="4"
              filter="url(#ringGoldGlow)"
            >
              <textPath href="#ringTop" startOffset="50%" textAnchor="middle">
                {display.topArc}
              </textPath>
            </text>
            <text
              fill={COLORS.white}
              fontFamily={FONTS.sansBold}
              fontSize="48"
              fontWeight="900"
              letterSpacing="4"
              filter="url(#ringWhiteShadow)"
            >
              <textPath href="#ringBottom" startOffset="50%" textAnchor="middle">
                {display.bottomArc}
              </textPath>
            </text>
          </svg>
        </div>
      );
    }

    case 'square-frame-rapid': {
      const words = display.centerWords && display.centerWords.length > 0 ? display.centerWords : ['...'];
      const slotFrames = Math.max(1, durationFrames / words.length);
      const wordIdx = Math.min(words.length - 1, Math.floor(localFrame / slotFrames));
      const wordLocalFrame = localFrame - wordIdx * slotFrames;
      const wordPop = spring({
        frame: wordLocalFrame,
        fps,
        config: { damping: 14, stiffness: 220, mass: 0.6 },
      });
      const wordScale = interpolate(wordPop, [0, 1], [0.82, 1]);

      const boxSize = 450;
      const edgeWordStyle: React.CSSProperties = {
        position: 'absolute',
        fontFamily: FONTS.sansBold,
        fontSize: 44,
        fontWeight: 900,
        letterSpacing: '0.08em',
        color: 'rgba(250, 246, 238, 0.86)',
        textShadow: '0 3px 14px rgba(0, 0, 0, 0.9)',
        whiteSpace: 'nowrap',
      };

      return (
        <div style={safeLayer}>
          <div
            style={{
              position: 'relative',
              width: boxSize,
              height: boxSize,
              border: '3px solid rgba(240, 201, 117, 0.65)',
              boxShadow: '0 0 26px rgba(0, 0, 0, 0.65), inset 0 0 26px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {/* Top edge placed cleanly outside border */}
            <div
              style={{
                ...edgeWordStyle,
                top: -64,
                left: '50%',
                transform: 'translateX(-50%)',
              }}
            >
              {display.frameWord}
            </div>
            {/* Right edge placed cleanly outside border */}
            <div
              style={{
                ...edgeWordStyle,
                right: -64,
                top: '50%',
                transform: 'translate(50%, -50%) rotate(90deg)',
              }}
            >
              {display.frameWord}
            </div>
            {/* Bottom edge placed cleanly outside border */}
            <div
              style={{
                ...edgeWordStyle,
                bottom: -64,
                left: '50%',
                transform: 'translateX(-50%) rotate(180deg)',
              }}
            >
              {display.frameWord}
            </div>
            {/* Left edge placed cleanly outside border */}
            <div
              style={{
                ...edgeWordStyle,
                left: -64,
                top: '50%',
                transform: 'translate(-50%, -50%) rotate(-90deg)',
              }}
            >
              {display.frameWord}
            </div>

            {/* Rapid center word stepping along audio */}
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: words[wordIdx].length > 8 ? 58 : 72,
                fontWeight: 900,
                textAlign: 'center',
                lineHeight: 1.08,
                color: COLORS.amber,
                textShadow: STRONG_SHADOW,
                padding: '0 24px',
                transform: `scale(${wordScale.toFixed(3)})`,
              }}
            >
              {words[wordIdx]}
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
