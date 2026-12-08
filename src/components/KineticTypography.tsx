import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, FRAME, THEME_PALETTES, ThemePalette } from '../config/brand';
import { BeatDef } from '../types/episode';

interface KineticTypographyProps {
  beat: BeatDef;
  startFrame: number;
  endFrame: number;
  palette?: ThemePalette;
}

const STRONG_SHADOW = '0 4px 18px rgba(0, 0, 0, 0.88), 0 2px 6px rgba(0, 0, 0, 0.96)';

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  beat,
  startFrame,
  endFrame,
  palette = THEME_PALETTES['vintage-teal'],
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (beat.pattern === 'paper-card') {
    return null;
  }

  const GOLD_GLOW = `0 0 22px ${palette.glowRgba}, 0 0 46px ${palette.glowSecondaryRgba}, 0 3px 10px rgba(0, 0, 0, 0.85)`;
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
                  color: palette.gold,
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
                  color: row.color === 'amber' ? palette.amber : palette.white,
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
                color: palette.amber,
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
                  color: palette.white,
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
                  color: palette.amber,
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
                        backgroundColor: palette.white,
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
              color: palette.amberDeep,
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
                  color: palette.amber,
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
                  color: palette.white,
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
                  color: palette.amber,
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
                  color: palette.white,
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
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={palette.gold} floodOpacity="0.45" />
              </filter>
            </defs>
            <text
              fill={palette.gold}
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
                  color: palette.amber,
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
                  color: palette.white,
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
                  color: palette.amber,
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
                  color: palette.amber,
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
                color: palette.amber,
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
                color: palette.amber,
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
                color: palette.white,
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
                <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={palette.gold} floodOpacity="0.55" />
              </filter>
              <filter id="ringWhiteShadow">
                <feDropShadow dx="0" dy="4" stdDeviation="7" floodColor="#000000" floodOpacity="0.95" />
              </filter>
            </defs>
            <text
              fill={palette.gold}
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
              fill={palette.white}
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
              border: `3px solid ${palette.hairline}`,
              boxShadow: '0 0 26px rgba(0, 0, 0, 0.65), inset 0 0 26px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div style={{ ...edgeWordStyle, top: -64, left: '50%', transform: 'translateX(-50%)' }}>
              {display.frameWord}
            </div>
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

            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: words[wordIdx].length > 8 ? 58 : 72,
                fontWeight: 900,
                textAlign: 'center',
                lineHeight: 1.08,
                color: palette.amber,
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

    case 'typewriter-journal': {
      const fullText = display.typedText || '';
      const chars = Array.from(fullText);
      const revealSpan = Math.max(12, Math.round(durationFrames * 0.68));
      const revealedCount = Math.min(
        chars.length,
        Math.max(1, Math.floor((localFrame / revealSpan) * chars.length))
      );
      const visibleText = chars.slice(0, revealedCount).join('');
      const cursorOn = Math.floor(localFrame / 8) % 2 === 0;

      const phrase = display.underlinePhrase || '';
      const phraseStart = phrase ? fullText.indexOf(phrase) : -1;
      const phraseEnd = phraseStart >= 0 ? phraseStart + phrase.length : -1;

      let contentNode: React.ReactNode = visibleText;
      if (phraseStart >= 0 && revealedCount > phraseStart) {
        const before = visibleText.slice(0, phraseStart);
        const mid = visibleText.slice(phraseStart, Math.min(revealedCount, phraseEnd));
        const after = revealedCount > phraseEnd ? visibleText.slice(phraseEnd) : '';
        contentNode = (
          <>
            {before}
            <span
              style={{
                color: palette.gold,
                borderBottom: `3px solid ${palette.gold}`,
                paddingBottom: 2,
              }}
            >
              {mid}
            </span>
            {after}
          </>
        );
      }

      return (
        <div style={{ ...safeLayer, alignItems: 'flex-start', padding: '90px 82px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              maxWidth: 816,
              backgroundColor: 'rgba(6, 8, 12, 0.36)',
              borderLeft: `3px solid ${palette.gold}`,
              padding: '28px 34px',
              borderRadius: 12,
              backdropFilter: 'blur(4px)',
            }}
          >
            {display.journalDate && (
              <div
                style={{
                  fontFamily: FONTS.sansBody,
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  color: palette.gold,
                  textTransform: 'uppercase',
                  opacity: 0.9,
                }}
              >
                {display.journalDate}
              </div>
            )}
            <div
              style={{
                fontFamily: FONTS.serifBook,
                fontSize: 44,
                fontWeight: 400,
                lineHeight: 1.5,
                color: palette.white,
                textShadow: STRONG_SHADOW,
              }}
            >
              {contentNode}
              <span
                style={{
                  display: 'inline-block',
                  width: 3,
                  height: 44,
                  marginLeft: 6,
                  verticalAlign: 'middle',
                  backgroundColor: palette.gold,
                  opacity: cursorOn ? 0.95 : 0.15,
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    case 'cinema-letterbox-quote': {
      const barSlide = interpolate(entrance, [0, 1], [175, 0]);
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: fadeOut,
            zIndex: 30,
          }}
        >
          {/* Matte black top cinema bar */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 175,
              backgroundColor: '#000000',
              transform: `translateY(-${barSlide.toFixed(1)}px)`,
              borderBottom: `1px solid ${palette.hairline}`,
            }}
          />
          {/* Matte black bottom cinema bar */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 175,
              backgroundColor: '#000000',
              transform: `translateY(${barSlide.toFixed(1)}px)`,
              borderTop: `1px solid ${palette.hairline}`,
            }}
          />

          {/* Lower-strip centered literary cinema subtitle */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              padding: '205px 76px 218px 76px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'center',
              textAlign: 'center',
              gap: 18,
              opacity: Math.min(1, entrance * 1.15),
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.serifBook,
                fontStyle: 'italic',
                fontSize: 44,
                fontWeight: 600,
                lineHeight: 1.44,
                color: palette.white,
                textShadow: '0 4px 24px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.95)',
              }}
            >
              {display.quote}
            </div>
            {display.attribution && (
              <div
                style={{
                  fontFamily: FONTS.sansBody,
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  color: palette.gold,
                  textTransform: 'uppercase',
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.attribution}
              </div>
            )}
          </div>
        </div>
      );
    }

    case 'floating-scatter': {
      const anchors = [
        { top: 110, left: 72, dy: -14 },
        { top: 170, right: 78, dy: 14 },
        { top: 440, left: 68, dy: 12 },
        { bottom: 165, left: 82, dy: -12 },
        { bottom: 120, right: 74, dy: 16 },
      ];
      const echoes = display.echoWords || [];
      return (
        <div style={safeLayer}>
          {/* Drifting blurred background thought echoes */}
          {echoes.slice(0, anchors.length).map((word, idx) => {
            const pos = anchors[idx];
            const driftY = interpolate(localFrame, [0, durationFrames], [0, pos.dy]);
            const echoOpacity = interpolate(localFrame, [idx * 3, idx * 3 + 12], [0, 0.28], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  top: pos.top,
                  bottom: pos.bottom,
                  left: pos.left,
                  right: pos.right,
                  fontFamily: FONTS.serifBook,
                  fontStyle: 'italic',
                  fontSize: 32,
                  color: palette.white,
                  opacity: echoOpacity,
                  filter: 'blur(0.9px)',
                  transform: `translateY(${driftY.toFixed(1)}px)`,
                }}
              >
                {word}
              </div>
            );
          })}

          {/* Crisp foreground focal thought */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 14,
              maxWidth: 800,
              padding: '24px 32px',
              background: 'radial-gradient(circle, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0) 75%)',
              transform: `scale(${scaleIn.toFixed(3)})`,
            }}
          >
            {display.focusTop && (
              <div
                style={{
                  fontFamily: FONTS.sansBody,
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: palette.gold,
                  textShadow: STRONG_SHADOW,
                }}
              >
                {display.focusTop}
              </div>
            )}
            <div
              style={{
                fontFamily: FONTS.sansBold,
                fontSize: 74,
                fontWeight: 900,
                fontStyle: 'italic',
                lineHeight: 1.15,
                color: palette.white,
                textShadow: STRONG_SHADOW,
              }}
            >
              {display.focusMain}
            </div>
          </div>
        </div>
      );
    }

    case 'highlight-sweep': {
      const sweepPct = interpolate(localFrame, [8, 34], [0, 100], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return (
        <div style={safeLayer}>
          <div
            style={{
              maxWidth: 820,
              textAlign: 'center',
              fontFamily: FONTS.serifBook,
              fontSize: 48,
              fontWeight: 400,
              lineHeight: 1.56,
              color: palette.white,
              textShadow: STRONG_SHADOW,
              transform: `translateY(${slideUp.toFixed(1)}px)`,
            }}
          >
            {display.prefix}
            {display.highlightPhrase && (
              <span
                style={{
                  fontWeight: 700,
                  color: palette.white,
                  padding: '3px 12px',
                  borderRadius: 8,
                  backgroundImage: `linear-gradient(90deg, ${palette.glowSecondaryRgba}, ${palette.glowRgba})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left center',
                  backgroundSize: `${sweepPct.toFixed(1)}% 92%`,
                }}
              >
                {display.highlightPhrase}
              </span>
            )}
            {display.suffix}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
