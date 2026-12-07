export type SceneType = 'solid' | 'image' | 'video' | 'paper';
export type MotionType = 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight' | 'drift';

export interface SceneDef {
  id: string;
  type: SceneType;
  src?: string;
  color?: string;
  brollQuery?: string;
  motion?: MotionType;
  objectPosition?: string;
  brightness?: number;
}

export type BeatPattern =
  | 'script-glow'
  | 'bold-stacked'
  | 'bold-dots'
  | 'paper-card'
  | 'lower-third-bold'
  | 'bracket-callout'
  | 'arc-top'
  | 'split-bracket'
  | 'bold-right-stack'
  | 'arc-ring'
  | 'square-frame-rapid';

export interface PaperEntry {
  heading: string;
  body: string;
  highlight?: string;
}

export interface BoldRow {
  text: string;
  color: 'white' | 'amber';
  italic?: boolean;
}

export interface BeatDisplay {
  lines?: string[];
  align?: 'left' | 'center' | 'right';
  rows?: BoldRow[];
  topWord?: string;
  bottomLeft?: string;
  bottomRight?: string;
  showDots?: boolean;
  bookTitle?: string;
  entries?: PaperEntry[];
  text?: string;
  smallWord?: string;
  midWord?: string;
  topRightWord?: string;
  bracketWord?: string;
  arcText?: string;
  leftTop?: string;
  leftBracket?: string;
  rightTop?: string;
  rightBottom?: string;
  smallTop?: string;
  bigMid?: string;
  bigBottom?: string;
  topArc?: string;
  bottomArc?: string;
  frameWord?: string;
  centerWords?: string[];
}

export interface BeatDef {
  id: string;
  sceneId: string;
  pattern: BeatPattern;
  spokenText: string;
  pauseAfterSec?: number;
  filmBurn?: boolean;
  fadeOutEnd?: boolean;
  display: BeatDisplay;
}

export interface EpisodeDef {
  slug: string;
  title: string;
  fps: number;
  voiceId: string;
  provider: string;
  languageCode: string;
  introLeadSec: number;
  outroHoldSec: number;
  scenes: SceneDef[];
  beats: BeatDef[];
}

export interface TimelineBeat {
  id: string;
  startSec: number;
  endSec: number;
  speechDurationSec: number;
  pauseAfterSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
}

export interface TimelineDef {
  episode: string;
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  audioSrc: string;
  beats: TimelineBeat[];
}

export interface PodcastEpisodeProps {
  episode: EpisodeDef;
  timeline: TimelineDef;
}
