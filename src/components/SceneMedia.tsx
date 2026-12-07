import React from 'react';
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { SceneDef } from '../types/episode';

interface SceneMediaProps {
  scene: SceneDef;
  spanStartFrame: number;
  spanEndFrame: number;
}

export const SceneMedia: React.FC<SceneMediaProps> = ({
  scene,
  spanStartFrame,
  spanEndFrame,
}) => {
  const localFrame = useCurrentFrame();
  const duration = Math.max(1, spanEndFrame - spanStartFrame);
  const progress = Math.min(1, Math.max(0, localFrame) / duration);

  // Smooth 9-frame crossfade into scene (except frame 0)
  const fadeIn =
    spanStartFrame === 0
      ? 1
      : interpolate(localFrame, [0, 9], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  if (scene.type === 'solid') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: scene.color || '#050707',
          opacity: fadeIn,
        }}
      />
    );
  }

  let scale = 1.06;
  let translateX = 0;
  let translateY = 0;

  switch (scene.motion || 'zoomIn') {
    case 'zoomIn':
      scale = interpolate(progress, [0, 1], [1.03, 1.12]);
      break;
    case 'zoomOut':
      scale = interpolate(progress, [0, 1], [1.13, 1.04]);
      break;
    case 'panLeft':
      scale = 1.1;
      translateX = interpolate(progress, [0, 1], [22, -22]);
      break;
    case 'panRight':
      scale = 1.1;
      translateX = interpolate(progress, [0, 1], [-22, 22]);
      break;
    case 'drift':
      scale = interpolate(progress, [0, 1], [1.05, 1.11]);
      translateY = interpolate(progress, [0, 1], [12, -12]);
      break;
  }

  const brightness = scene.brightness ?? 0.72;
  const mediaStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: scene.objectPosition || '50% 50%',
    transform: `scale(${scale.toFixed(4)}) translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`,
    filter: `brightness(${brightness}) contrast(1.06) saturate(0.84)`,
  };

  if (scene.type === 'video' && scene.src) {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity: fadeIn }}>
        <OffthreadVideo src={staticFile(scene.src)} muted style={mediaStyle} />
      </div>
    );
  }

  if (scene.type === 'image' && scene.src) {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity: fadeIn }}>
        <Img src={staticFile(scene.src)} style={mediaStyle} />
      </div>
    );
  }

  return null;
};
