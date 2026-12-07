import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { episode: '', force: false };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--episode' && argv[i + 1]) {
      args.episode = argv[++i];
    } else if (argv[i] === '--force') {
      args.force = true;
    }
  }
  return args;
}

function runFfmpeg(args, label) {
  const res = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    encoding: 'utf8',
  });
  if (res.status !== 0) {
    throw new Error(`FFmpeg failed (${label}): ${res.stderr || res.stdout}`);
  }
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
  const val = parseFloat(res.stdout.trim());
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid duration probed for ${filePath}: "${res.stdout.trim()}"`);
  }
  return val;
}

async function generateVibiTts({ text, voiceId, provider, languageCode, apiKey, outMp3 }) {
  const postRes = await fetch(`https://api.vibi.pro/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      language_code: languageCode || 'vi',
      provider: provider || 'minimax',
    }),
  });

  if (!postRes.ok) {
    const errBody = await postRes.text();
    throw new Error(`Vibi POST failed (${postRes.status}): ${errBody}`);
  }

  const job = await postRes.json();
  if (!job?.id) {
    throw new Error(`Vibi POST returned unexpected payload: ${JSON.stringify(job)}`);
  }

  const deadline = Date.now() + 90_000;
  let audioUrl = null;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    const pollRes = await fetch(`https://api.vibi.pro/v1/history/${job.id}`, {
      headers: { 'xi-api-key': apiKey },
    });
    if (!pollRes.ok) {
      const errBody = await pollRes.text();
      throw new Error(`Vibi poll failed (${pollRes.status}): ${errBody}`);
    }
    const statusJson = await pollRes.json();
    if (statusJson.status === 'completed' && statusJson.result?.audio_url) {
      audioUrl = statusJson.result.audio_url;
      break;
    }
    if (statusJson.status === 'failed') {
      throw new Error(
        `Vibi TTS task ${job.id} failed: ${statusJson.detail_error || statusJson.error || 'unknown error'}`
      );
    }
  }

  if (!audioUrl) {
    throw new Error(`Vibi TTS task ${job.id} timed out after 90s`);
  }

  const audioRes = await fetch(audioUrl);
  if (!audioRes.ok) {
    throw new Error(`Failed downloading audio from ${audioUrl} (${audioRes.status})`);
  }
  const buf = Buffer.from(await audioRes.arrayBuffer());
  if (buf.length < 512) {
    throw new Error(`Downloaded MP3 is too small (${buf.length} bytes)`);
  }
  await fs.writeFile(outMp3, buf);
}

async function main() {
  const { episode, force } = parseArgs(process.argv);
  if (!episode) {
    console.error('Usage: node scripts/generate-tts.mjs --episode <slug> [--force]');
    process.exit(1);
  }

  const apiKey = process.env.VIBI_XI_API_KEY;
  if (!apiKey) {
    console.error('Missing VIBI_XI_API_KEY environment variable. Please set it before running TTS generation.');
    process.exit(1);
  }

  const rootDir = process.cwd();
  const episodeDir = path.join(rootDir, 'episodes', episode);
  const episodePath = path.join(episodeDir, 'episode.json');
  const ep = JSON.parse(await fs.readFile(episodePath, 'utf8'));

  const beatsAudioDir = path.join(episodeDir, 'audio', 'beats');
  const publicAudioDir = path.join(rootDir, 'public', 'episodes', episode, 'audio');
  await fs.mkdir(beatsAudioDir, { recursive: true });
  await fs.mkdir(publicAudioDir, { recursive: true });

  const fps = ep.fps || 24;
  const voiceId = ep.voiceId || 'f9cfb4f0-a9dc-4961-a7dd-8642525755f3';
  const provider = ep.provider || 'minimax';
  const languageCode = ep.languageCode || 'vi';
  const introLeadSec = Number(ep.introLeadSec ?? 0.45);
  const outroHoldSec = Number(ep.outroHoldSec ?? 1.4);

  const beatRecords = [];
  for (const beat of ep.beats) {
    const rawMp3 = path.join(beatsAudioDir, `${beat.id}.mp3`);
    const cleanWav = path.join(beatsAudioDir, `${beat.id}_clean.wav`);

    let needsFetch = force;
    if (!needsFetch) {
      try {
        const stat = await fs.stat(rawMp3);
        if (stat.size < 1024) needsFetch = true;
      } catch {
        needsFetch = true;
      }
    }

    if (needsFetch) {
      console.log(`[TTS] Generating beat ${beat.id}: "${beat.spokenText}"`);
      await generateVibiTts({
        text: beat.spokenText,
        voiceId,
        provider,
        languageCode,
        apiKey,
        outMp3: rawMp3,
      });
    } else {
      console.log(`[TTS] Using cached MP3 for beat ${beat.id}`);
    }

    // Trim excessive leading/trailing dead silence (> -48 dB) cleanly to 48kHz stereo WAV
    runFfmpeg(
      [
        '-i',
        rawMp3,
        '-af',
        'highpass=f=70,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_duration=0.04:start_threshold=-48dB,areverse,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo',
        '-ar',
        '48000',
        '-ac',
        '2',
        cleanWav,
      ],
      `clean_${beat.id}`
    );

    const speechDur = probeDuration(cleanWav);
    const pauseAfterSec = Number(beat.pauseAfterSec ?? 0.35);
    beatRecords.push({
      id: beat.id,
      cleanWav,
      speechDurationSec: speechDur,
      pauseAfterSec,
    });
  }

  // Create silence segments as needed and concatenate cleanly via FFmpeg filter_complex
  const concatInputs = [];
  const tempSilences = [];
  let silenceIdx = 0;

  const makeSilence = (durSec) => {
    const p = path.join(beatsAudioDir, `_sil_${silenceIdx++}.wav`);
    runFfmpeg(
      [
        '-f',
        'lavfi',
        '-i',
        'anullsrc=channel_layout=stereo:sample_rate=48000',
        '-t',
        durSec.toFixed(4),
        p,
      ],
      `silence_${silenceIdx}`
    );
    tempSilences.push(p);
    return p;
  };

  if (introLeadSec > 0) {
    concatInputs.push(makeSilence(introLeadSec));
  }

  let cursorSec = introLeadSec;
  const timelineBeats = [];

  for (const rec of beatRecords) {
    const startSec = cursorSec;
    concatInputs.push(rec.cleanWav);
    cursorSec += rec.speechDurationSec;

    if (rec.pauseAfterSec > 0) {
      concatInputs.push(makeSilence(rec.pauseAfterSec));
      cursorSec += rec.pauseAfterSec;
    }

    const endSec = cursorSec;
    const startFrame = Math.round(startSec * fps);
    const endFrame = Math.round(endSec * fps);

    timelineBeats.push({
      id: rec.id,
      startSec: Number(startSec.toFixed(4)),
      endSec: Number(endSec.toFixed(4)),
      speechDurationSec: Number(rec.speechDurationSec.toFixed(4)),
      pauseAfterSec: rec.pauseAfterSec,
      durationSec: Number((endSec - startSec).toFixed(4)),
      startFrame,
      endFrame,
    });
  }

  if (outroHoldSec > 0) {
    concatInputs.push(makeSilence(outroHoldSec));
    cursorSec += outroHoldSec;
  }

  const rawConcatWav = path.join(episodeDir, 'audio', 'voice_raw.wav');
  const ffmpegConcatArgs = [];
  for (const inp of concatInputs) {
    ffmpegConcatArgs.push('-i', inp);
  }
  const streamRefs = concatInputs.map((_, idx) => `[${idx}:a]`).join('');
  ffmpegConcatArgs.push(
    '-filter_complex',
    `${streamRefs}concat=n=${concatInputs.length}:v=0:a=1[outa]`,
    '-map',
    '[outa]',
    rawConcatWav
  );
  runFfmpeg(ffmpegConcatArgs, 'concat_voice');

  // Remove temp silence files
  for (const s of tempSilences) {
    await fs.rm(s, { force: true });
  }

  // Two-pass loudnorm to -11 LUFS / TP -1.0 dBFS
  const pass1 = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-i',
      rawConcatWav,
      '-af',
      'loudnorm=I=-11:TP=-1.0:LRA=4:print_format=json',
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8' }
  );
  if (pass1.status !== 0) {
    throw new Error(`loudnorm pass 1 failed: ${pass1.stderr}`);
  }
  const jsonMatch = pass1.stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  const masterM4a = path.join(publicAudioDir, 'voice_master.m4a');

  if (jsonMatch) {
    const stats = JSON.parse(jsonMatch[0]);
    const loudnormFilter = [
      `loudnorm=I=-11:TP=-1.0:LRA=4`,
      `measured_I=${stats.input_i}`,
      `measured_TP=${stats.input_tp}`,
      `measured_LRA=${stats.input_lra}`,
      `measured_thresh=${stats.input_thresh}`,
      `offset=${stats.target_offset}`,
      `linear=true`,
    ].join(':');
    runFfmpeg(
      ['-i', rawConcatWav, '-af', loudnormFilter, '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', masterM4a],
      'loudnorm_pass2'
    );
  } else {
    runFfmpeg(
      ['-i', rawConcatWav, '-af', 'loudnorm=I=-11:TP=-1.0:LRA=4', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', masterM4a],
      'loudnorm_single_pass'
    );
  }

  const finalDur = probeDuration(masterM4a);
  const totalFrames = Math.ceil(finalDur * fps);
  // Make sure last beat covers cleanly to totalFrames if needed
  if (timelineBeats.length > 0) {
    timelineBeats[timelineBeats.length - 1].endFrame = totalFrames;
    timelineBeats[timelineBeats.length - 1].endSec = Number(finalDur.toFixed(4));
    timelineBeats[timelineBeats.length - 1].durationSec = Number(
      (finalDur - timelineBeats[timelineBeats.length - 1].startSec).toFixed(4)
    );
  }

  const timeline = {
    episode,
    fps,
    totalDurationSec: Number(finalDur.toFixed(4)),
    totalFrames,
    audioSrc: `episodes/${episode}/audio/voice_master.m4a`,
    beats: timelineBeats,
  };

  await fs.writeFile(path.join(episodeDir, 'timeline.json'), JSON.stringify(timeline, null, 2));
  await fs.writeFile(
    path.join(rootDir, 'public', 'episodes', episode, 'timeline.json'),
    JSON.stringify(timeline, null, 2)
  );

  console.log(
    `[TTS] Done! ${timelineBeats.length} beats, total ${timeline.totalDurationSec}s (${totalFrames} frames @ ${fps}fps).`
  );
  console.log(`[TTS] Mastered voiceover: public/${timeline.audioSrc}`);
}

main().catch((err) => {
  console.error('[TTS] Error:', err);
  process.exit(1);
});
