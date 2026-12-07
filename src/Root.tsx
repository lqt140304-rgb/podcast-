import React from 'react';
import { Composition } from 'remotion';

import '@fontsource/dancing-script/600.css';
import '@fontsource/dancing-script/700.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/montserrat/700-italic.css';
import '@fontsource/montserrat/800-italic.css';
import '@fontsource/montserrat/900-italic.css';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/lora/400.css';
import '@fontsource/lora/600.css';
import '@fontsource/lora/400-italic.css';

import defaultEpisode from '../episodes/ep01-truong-thanh-im-lang/episode.json';
import { PodcastEpisode } from './compositions/PodcastEpisode';
import { CANVAS_H, CANVAS_W } from './config/brand';
import { EpisodeDef, PodcastEpisodeProps, TimelineDef } from './types/episode';

const fallbackTimeline: TimelineDef = {
  episode: defaultEpisode.slug,
  fps: defaultEpisode.fps || 24,
  totalDurationSec: 60,
  totalFrames: 60 * (defaultEpisode.fps || 24),
  audioSrc: `episodes/${defaultEpisode.slug}/audio/voice_master.m4a`,
  beats: defaultEpisode.beats.map((b, idx) => ({
    id: b.id,
    startSec: idx * 4,
    endSec: (idx + 1) * 4,
    speechDurationSec: 3.6,
    pauseAfterSec: 0.4,
    durationSec: 4,
    startFrame: idx * 4 * 24,
    endFrame: (idx + 1) * 4 * 24,
  })),
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PodcastEpisode"
      component={PodcastEpisode as unknown as React.ComponentType<Record<string, unknown>>}
      width={CANVAS_W}
      height={CANVAS_H}
      fps={defaultEpisode.fps || 24}
      durationInFrames={fallbackTimeline.totalFrames}
      defaultProps={{
        episode: defaultEpisode as EpisodeDef,
        timeline: fallbackTimeline,
      }}
      calculateMetadata={({ props }) => {
        const p = props as unknown as PodcastEpisodeProps;
        const fps = p.timeline?.fps || p.episode?.fps || 24;
        const durationInFrames = Math.max(1, p.timeline?.totalFrames || 240);
        return {
          fps,
          durationInFrames,
          width: CANVAS_W,
          height: CANVAS_H,
        };
      }}
    />
  );
};
