import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { episode: '', bgm: '', bgmDb: -24, out: '' };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--episode' && argv[i + 1]) {
      args.episode = argv[++i];
    } else if (argv[i] === '--bgm' && argv[i + 1]) {
      args.bgm = argv[++i];
    } else if (argv[i] === '--bgm-db' && argv[i + 1]) {
      args.bgmDb = Number(argv[++i]);
    } else if (argv[i] === '--out' && argv[i + 1]) {
      args.out = argv[++i];
    }
  }
  return args;
}

function probeDuration(filePath) {
  const res = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe failed for ${filePath}: ${res.stderr}`);
  }
  return parseFloat(res.stdout.trim());
}

async function main() {
  const { episode, bgm, bgmDb, out } = parseArgs(process.argv);
  if (!episode || !bgm) {
    console.error('Usage: node scripts/mix-bgm.mjs --episode <slug> --bgm <path/to/bgm.mp3> [--bgm-db -24] [--out out/file.mp4]');
    process.exit(1);
  }

  const rootDir = process.cwd();
  const inVideo = path.join(rootDir, 'out', `${episode}.mp4`);
  const outVideo = out ? path.resolve(rootDir, out) : path.join(rootDir, 'out', `${episode}_with_bgm.mp4`);
  const bgmPath = path.resolve(rootDir, bgm);

  await fs.access(inVideo);
  await fs.access(bgmPath);
  await fs.mkdir(path.dirname(outVideo), { recursive: true });

  const duration = probeDuration(inVideo);
  const fadeOutStart = Math.max(0.5, duration - 2.5).toFixed(3);
  const dbValue = Number.isFinite(bgmDb) ? bgmDb : -24;

  // Voice [0:a] splits into sidechain trigger [sc] + main voice [v];
  // BGM [1:a] is looped, trimmed, faded in/out, attenuated by bgmDb, gently sidechain-ducked by voice, then mixed + limited.
  const filterComplex = [
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[voice][sc]`,
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${duration.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=1.5,afade=t=out:st=${fadeOutStart}:d=2.5,volume=${dbValue}dB[bgm_lvl]`,
    `[bgm_lvl][sc]sidechaincompress=threshold=0.02:ratio=3:attack=40:release=450[bgm_duck]`,
    `[voice][bgm_duck]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,alimiter=limit=-1dB[aout]`,
  ].join(';');

  const res = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      inVideo,
      '-stream_loop',
      '-1',
      '-i',
      bgmPath,
      '-filter_complex',
      filterComplex,
      '-map',
      '0:v:0',
      '-map',
      '[aout]',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      '-shortest',
      outVideo,
    ],
    { encoding: 'utf8' }
  );

  if (res.status !== 0) {
    throw new Error(`FFmpeg mix failed: ${res.stderr}`);
  }

  console.log(`[Mix] Created ${outVideo} (BGM at ${dbValue} dB with soft voice ducking, duration ${duration.toFixed(2)}s).`);
}

main().catch((err) => {
  console.error('[Mix] Error:', err);
  process.exit(1);
});
