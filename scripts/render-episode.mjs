import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { episode: '', stillFrames: [], out: '' };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--episode' && argv[i + 1]) {
      args.episode = argv[++i];
    } else if (argv[i] === '--frame' && argv[i + 1]) {
      args.stillFrames.push(Number(argv[++i]));
    } else if (argv[i] === '--frames' && argv[i + 1]) {
      const list = argv[++i]
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n));
      args.stillFrames.push(...list);
    } else if (argv[i] === '--out' && argv[i + 1]) {
      args.out = argv[++i];
    }
  }
  return args;
}

async function main() {
  const { episode, stillFrames, out } = parseArgs(process.argv);
  if (!episode) {
    console.error('Usage: node scripts/render-episode.mjs --episode <slug> [--frame <n> | --frames n1,n2,...] [--out <path>]');
    process.exit(1);
  }

  const rootDir = process.cwd();
  const epDir = path.join(rootDir, 'episodes', episode);
  const episodeJson = JSON.parse(await fs.readFile(path.join(epDir, 'episode.json'), 'utf8'));
  const timelineJson = JSON.parse(await fs.readFile(path.join(epDir, 'timeline.json'), 'utf8'));

  const tmpDir = path.join(rootDir, 'tmp');
  await fs.mkdir(tmpDir, { recursive: true });
  const propsPath = path.join(tmpDir, `${episode}_props.json`);
  await fs.writeFile(propsPath, JSON.stringify({ episode: episodeJson, timeline: timelineJson }));

  await fs.mkdir(path.join(rootDir, 'out'), { recursive: true });

  if (stillFrames.length > 0) {
    // Bundle once so rendering multiple QA stills takes seconds instead of re-bundling per frame
    const bundleDir = path.join(tmpDir, 'remotion_bundle');
    const bundleRes = spawnSync(
      'npx',
      ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundleDir}`],
      { stdio: 'inherit' }
    );
    if (bundleRes.status !== 0) process.exit(bundleRes.status || 1);

    for (const f of stillFrames) {
      const stillOut =
        stillFrames.length === 1 && out
          ? path.resolve(rootDir, out)
          : path.join(tmpDir, `${episode}_frame_${String(f).padStart(4, '0')}.png`);
      const res = spawnSync(
        'npx',
        [
          'remotion',
          'still',
          bundleDir,
          'PodcastEpisode',
          stillOut,
          `--frame=${f}`,
          `--props=${propsPath}`,
          '--browser-executable=/usr/bin/google-chrome',
          '--image-format=png',
        ],
        { stdio: 'inherit' }
      );
      if (res.status !== 0) process.exit(res.status || 1);
      console.log(`[Render] Still saved to ${stillOut}`);
    }
    return;
  }

  const outMp4 = out ? path.resolve(rootDir, out) : path.join(rootDir, 'out', `${episode}.mp4`);
  const res = spawnSync(
    'npx',
    [
      'remotion',
      'render',
      'src/index.ts',
      'PodcastEpisode',
      outMp4,
      `--props=${propsPath}`,
      '--browser-executable=/usr/bin/google-chrome',
      '--codec=h264',
      '--crf=21',
      '--pixel-format=yuv420p',
      '--audio-codec=aac',
      '--audio-bitrate=192k',
    ],
    { stdio: 'inherit' }
  );

  if (res.status !== 0) process.exit(res.status || 1);
  console.log(`[Render] Episode rendered cleanly: ${outMp4}`);
}

main().catch((err) => {
  console.error('[Render] Error:', err);
  process.exit(1);
});
