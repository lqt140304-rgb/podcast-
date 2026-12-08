import React, { useMemo } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { KineticTypography } from '../components/KineticTypography';
import { PaperExcerptCard } from '../components/PaperExcerptCard';
import { SceneMedia } from '../components/SceneMedia';
import { SquircleStage } from '../components/SquircleStage';
import { THEME_PALETTES } from '../config/brand';
import { PodcastEpisodeProps } from '../types/episode';

interface SceneSpan {
  sceneId: string;
  startFrame: number;
  endFrame: number;
}

export const PodcastEpisode: React.FC<PodcastEpisodeProps> = ({ episode, timeline }) => {
  const frame = useCurrentFrame();
  const palette = THEME_PALETTES[episode.theme || 'vintage-teal'] || THEME_PALETTES['vintage-teal'];

  const timelineMap = useMemo(() => {
    const map = new Map<string, (typeof timeline.beats)[number]>();
    for (const tb of timeline.beats) {
      map.set(tb.id, tb);
    }
    return map;
  }, [timeline]);

  const sceneMap = useMemo(() => {
    const map = new Map<string, (typeof episode.scenes)[number]>();
    for (const sc of episode.scenes) {
      map.set(sc.id, sc);
    }
    return map;
  }, [episode]);

  // Group consecutive beats sharing the same sceneId so background motion stays smooth & continuous
  const sceneSpans = useMemo<SceneSpan[]>(() => {
    const spans: SceneSpan[] = [];
    for (let i = 0; i < episode.beats.length; i += 1) {
      const beat = episode.beats[i];
      const tb = timelineMap.get(beat.id);
      if (!tb) continue;
      const startFrame = i === 0 ? 0 : tb.startFrame;
      const endFrame = tb.endFrame;
      const last = spans[spans.length - 1];
      if (last && last.sceneId === beat.sceneId) {
        last.endFrame = endFrame;
      } else {
        spans.push({ sceneId: beat.sceneId, startFrame, endFrame });
      }
    }
    return spans;
  }, [episode.beats, timelineMap]);

  // Active beat at current frame (defaults to beat 0 during intro lead)
  const activeBeatIndex = useMemo(() => {
    for (let i = 0; i < episode.beats.length; i += 1) {
      const tb = timelineMap.get(episode.beats[i].id);
      if (!tb) continue;
      const start = i === 0 ? 0 : tb.startFrame;
      if (frame >= start && frame < tb.endFrame) {
        return i;
      }
    }
    return Math.max(0, episode.beats.length - 1);
  }, [episode.beats, frame, timelineMap]);

  const activeBeat = episode.beats[activeBeatIndex];
  const activeScene = activeBeat ? sceneMap.get(activeBeat.sceneId) : undefined;
  const activeSceneSpan = sceneSpans.find(
    (sp) => activeBeat && sp.sceneId === activeBeat.sceneId && frame >= sp.startFrame && frame < sp.endFrame
  );

  // Brief soft light-leak sheen across the first 10 frames of non-opening scene cuts
  const lightLeakIntensity =
    activeSceneSpan && activeSceneSpan.startFrame > 0 && activeScene?.type !== 'paper'
      ? interpolate(
          frame - activeSceneSpan.startFrame,
          [0, 4, 11],
          [0, 0.22, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  // Subtle fade to black over final 0.8s
  const outroFadeStart = Math.max(0, timeline.totalFrames - Math.round(timeline.fps * 0.8));
  const outroBlackOpacity = interpolate(
    frame,
    [outroFadeStart, timeline.totalFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#000' }}>
      <Audio src={staticFile(timeline.audioSrc)} />

      <SquircleStage
        isPaper={activeScene?.type === 'paper'}
        filmBurn={Boolean(activeBeat?.filmBurn)}
        beatSeed={activeBeat?.id || 'ep'}
        theme={episode.theme}
        brand={episode.brand}
        lightLeakIntensity={lightLeakIntensity}
        overlayChildren={episode.beats.map((beat, idx) => {
          const tb = timelineMap.get(beat.id);
          if (!tb) return null;
          const startFrame = idx === 0 ? 0 : tb.startFrame;
          const dur = Math.max(1, tb.endFrame - startFrame);
          return (
            <Sequence key={beat.id} from={startFrame} durationInFrames={dur} layout="none">
              <KineticTypography
                beat={beat}
                startFrame={startFrame}
                endFrame={tb.endFrame}
                palette={palette}
              />
            </Sequence>
          );
        })}
      >
        {sceneSpans.map((span, idx) => {
          const scene = sceneMap.get(span.sceneId);
          if (!scene) return null;
          const dur = Math.max(1, span.endFrame - span.startFrame);

          if (scene.type === 'paper') {
            return (
              <Sequence
                key={`${span.sceneId}-${idx}`}
                from={span.startFrame}
                durationInFrames={dur}
                layout="none"
              >
                <PaperExcerptCard
                  bookTitle={activeBeat?.display.bookTitle}
                  entries={activeBeat?.display.entries || []}
                  startFrame={activeSceneSpan?.startFrame ?? span.startFrame}
                  endFrame={activeSceneSpan?.endFrame ?? span.endFrame}
                  palette={palette}
                />
              </Sequence>
            );
          }

          return (
            <Sequence
              key={`${span.sceneId}-${idx}`}
              from={span.startFrame}
              durationInFrames={dur}
              layout="none"
            >
              <SceneMedia
                scene={scene}
                spanStartFrame={span.startFrame}
                spanEndFrame={span.endFrame}
              />
            </Sequence>
          );
        })}
      </SquircleStage>

      {outroBlackOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            opacity: outroBlackOpacity,
            pointerEvents: 'none',
            zIndex: 80,
          }}
        />
      )}
    </div>
  );
};
