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

function parseSrtTime(ts) {
  // HH:MM:SS,mmm
  const m = ts.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) throw new Error(`Invalid SRT timestamp: "${ts}"`);
  return (
    Number(m[1]) * 3600 +
    Number(m[2]) * 60 +
    Number(m[3]) +
    Number(m[4]) / 1000
  );
}

function parseSrt(srtText) {
  const blocks = srtText.trim().split(/\r?\n\r?\n+/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeLineIdx = lines[0].includes('-->') ? 0 : 1;
    const timeMatch = lines[timeLineIdx].match(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/);
    if (!timeMatch) continue;
    const startSec = parseSrtTime(timeMatch[1]);
    const endSec = parseSrtTime(timeMatch[2]);
    const text = lines.slice(timeLineIdx + 1).join(' ').trim();
    cues.push({ startSec, endSec, text });
  }
  return cues;
}

function tokenizeWords(text) {
  return text
    .replace(/<#[0-9.]+#>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function alignBeatsToSrt(beats, cues, speechAudioDuration) {
  if (cues.length === beats.length) {
    console.log(`[TTS] SRT 1:1 cue alignment (${cues.length} cues == ${beats.length} beats).`);
    return beats.map((b, i) => ({
      id: b.id,
      startSec: cues[i].startSec,
      endSec: cues[i].endSec,
    }));
  }

  console.log(
    `[TTS] SRT returned ${cues.length} cues for ${beats.length} beats — aligning via timed word stream.`
  );

  // Flatten cues into per-word timestamps weighted by character length
  const timedWords = [];
  for (const cue of cues) {
    const words = tokenizeWords(cue.text);
    if (words.length === 0) continue;
    const dur = Math.max(0.05, cue.endSec - cue.startSec);
    const totalChars = words.reduce((acc, w) => acc + Math.max(1, w.length), 0);
    let t = cue.startSec;
    for (const w of words) {
      const wDur = dur * (Math.max(1, w.length) / totalChars);
      timedWords.push({ startSec: t, endSec: t + wDur, word: w });
      t += wDur;
    }
  }

  const beatWordCounts = beats.map((b) => Math.max(1, tokenizeWords(b.spokenText).length));
  const totalBeatWords = beatWordCounts.reduce((a, b) => a + b, 0);

  if (timedWords.length === 0) {
    // Fallback proportional distribution
    let cursor = 0;
    return beats.map((b, i) => {
      const share = (beatWordCounts[i] / totalBeatWords) * speechAudioDuration;
      const res = { id: b.id, startSec: cursor, endSec: cursor + share };
      cursor += share;
      return res;
    });
  }

  const results = [];
  let wordCursor = 0;
  for (let i = 0; i < beats.length; i += 1) {
    const remainingBeatsWords = beatWordCounts.slice(i).reduce((a, b) => a + b, 0);
    const remainingTimedWords = Math.max(1, timedWords.length - wordCursor);
    const count =
      i === beats.length - 1
        ? remainingTimedWords
        : Math.max(1, Math.round((beatWordCounts[i] / remainingBeatsWords) * remainingTimedWords));

    const startIdx = Math.min(timedWords.length - 1, wordCursor);
    const endIdx = Math.min(timedWords.length - 1, wordCursor + count - 1);
    results.push({
      id: beats[i].id,
      startSec: timedWords[startIdx].startSec,
      endSec: timedWords[endIdx].endSec,
    });
    wordCursor = Math.min(timedWords.length - 1, wordCursor + count);
  }
  return results;
}

async function generateVibiTts({
  text,
  voiceId,
  provider,
  languageCode,
  apiKey,
  outMp3,
  exportTranscript = false,
  outSrt = '',
}) {
  const payload = {
    text,
    language_code: languageCode || 'vi',
    provider: provider || 'minimax',
  };
  if (exportTranscript) {
    payload.export_transcript = true;
  }

  const postRes = await fetch(`https://api.vibi.pro/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!postRes.ok) {
    const errBody = await postRes.text();
    throw new Error(`Vibi POST failed (${postRes.status}): ${errBody}`);
  }

  const job = await postRes.json();
  if (!job?.id) {
    throw new Error(`Vibi POST returned unexpected payload: ${JSON.stringify(job)}`);
  }

  const deadline = Date.now() + 120_000;
  let audioUrl = null;
  let srtUrl = null;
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
      srtUrl = statusJson.result.srt_url || null;
      break;
    }
    if (statusJson.status === 'failed') {
      throw new Error(
        `Vibi TTS task ${job.id} failed: ${statusJson.detail_error || statusJson.error || 'unknown error'}`
      );
    }
  }

  if (!audioUrl) {
    throw new Error(`Vibi TTS task ${job.id} timed out after 120s`);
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

  if (exportTranscript && outSrt) {
    if (!srtUrl) {
      throw new Error(`Expected srt_url from Vibi task ${job.id} with export_transcript=true`);
    }
    const srtRes = await fetch(srtUrl);
    if (!srtRes.ok) {
      throw new Error(`Failed downloading SRT from ${srtUrl} (${srtRes.status})`);
    }
    const srtText = await srtRes.text();
    await fs.writeFile(outSrt, srtText, 'utf8');
  }
}

function finalizeMasterAudio({ rawConcatWav, masterM4a }) {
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
}

async function generateContinuousEpisode({ ep, episode, episodeDir, publicAudioDir, apiKey, force }) {
  const audioDir = path.join(episodeDir, 'audio');
  await fs.mkdir(audioDir, { recursive: true });

  const continuousMp3 = path.join(audioDir, 'continuous.mp3');
  const continuousSrt = path.join(audioDir, 'continuous.srt');
  const cleanWav = path.join(audioDir, 'continuous_clean.wav');

  let needsFetch = force;
  if (!needsFetch) {
    try {
      const [sMp3, sSrt] = await Promise.all([fs.stat(continuousMp3), fs.stat(continuousSrt)]);
      if (sMp3.size < 1024 || sSrt.size < 20) needsFetch = true;
    } catch {
      needsFetch = true;
    }
  }

  if (needsFetch) {
    const scriptText = ep.beats
      .map((beat, idx) => {
        const pause = idx > 0 && Number(beat.pauseBeforeSec || 0) > 0 ? `<#${Number(beat.pauseBeforeSec).toFixed(2)}#>` : '';
        return `${pause}${beat.spokenText.trim()}`;
      })
      .join('\n');

    console.log(`[TTS Continuous] Generating seamless monologue (${ep.beats.length} beats, ${scriptText.length} chars)...`);
    await generateVibiTts({
      text: scriptText,
      voiceId: ep.voiceId || 'f9cfb4f0-a9dc-4961-a7dd-8642525755f3',
      provider: ep.provider || 'minimax',
      languageCode: ep.languageCode || 'vi',
      apiKey,
      outMp3: continuousMp3,
      exportTranscript: true,
      outSrt: continuousSrt,
    });
  } else {
    console.log('[TTS Continuous] Using cached continuous.mp3 & continuous.srt');
  }

  // Filter highpass and convert to 48kHz stereo WITHOUT altering internal pauses (so SRT timestamps match 1:1!)
  runFfmpeg(
    ['-i', continuousMp3, '-af', 'highpass=f=70,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo', '-ar', '48000', '-ac', '2', cleanWav],
    'continuous_clean'
  );

  const speechDur = probeDuration(cleanWav);
  const fps = ep.fps || 24;
  const introLeadSec = Number(ep.introLeadSec ?? 0.45);
  const outroHoldSec = Number(ep.outroHoldSec ?? 1.4);

  const srtRaw = await fs.readFile(continuousSrt, 'utf8');
  const cues = parseSrt(srtRaw);
  const aligned = alignBeatsToSrt(ep.beats, cues, speechDur);

  // Concatenate intro silence + continuous speech + outro silence
  const leadSil = path.join(audioDir, '_sil_lead.wav');
  const tailSil = path.join(audioDir, '_sil_tail.wav');
  runFfmpeg(
    ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-t', introLeadSec.toFixed(4), leadSil],
    'sil_lead'
  );
  runFfmpeg(
    ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-t', outroHoldSec.toFixed(4), tailSil],
    'sil_tail'
  );

  const rawConcatWav = path.join(audioDir, 'voice_raw.wav');
  runFfmpeg(
    ['-i', leadSil, '-i', cleanWav, '-i', tailSil, '-filter_complex', '[0:a][1:a][2:a]concat=n=3:v=0:a=1[outa]', '-map', '[outa]', rawConcatWav],
    'concat_continuous'
  );
  await fs.rm(leadSil, { force: true });
  await fs.rm(tailSil, { force: true });
  await fs.rm(cleanWav, { force: true });

  const masterM4a = path.join(publicAudioDir, 'voice_master.m4a');
  finalizeMasterAudio({ rawConcatWav, masterM4a });

  const finalDur = probeDuration(masterM4a);
  const totalFrames = Math.ceil(finalDur * fps);
  const minBeatFrames = Math.round(fps * 1.2);

  // Build contiguous frame timeline aligned to SRT (+ introLeadSec offset)
  const timelineBeats = aligned.map((a, idx) => {
    const startSec = idx === 0 ? 0 : Math.max(0, a.startSec + introLeadSec);
    const startFrame = idx === 0 ? 0 : Math.round(startSec * fps);
    return {
      id: a.id,
      startSec: Number(startSec.toFixed(4)),
      endSec: Number((a.endSec + introLeadSec).toFixed(4)),
      speechDurationSec: Number(Math.max(0.5, a.endSec - a.startSec).toFixed(4)),
      pauseAfterSec: Number(ep.beats[idx].pauseAfterSec ?? 0),
      durationSec: 0,
      startFrame,
      endFrame: 0,
    };
  });

  // Enforce contiguous monotonic frames with at least minBeatFrames per beat
  for (let i = 1; i < timelineBeats.length; i += 1) {
    const minStart = timelineBeats[i - 1].startFrame + minBeatFrames;
    const maxStart = totalFrames - (timelineBeats.length - i) * minBeatFrames;
    timelineBeats[i].startFrame = Math.min(maxStart, Math.max(minStart, timelineBeats[i].startFrame));
    timelineBeats[i - 1].endFrame = timelineBeats[i].startFrame;
    timelineBeats[i - 1].endSec = Number((timelineBeats[i - 1].endFrame / fps).toFixed(4));
    timelineBeats[i - 1].startSec = Number((timelineBeats[i - 1].startFrame / fps).toFixed(4));
    timelineBeats[i - 1].durationSec = Number((timelineBeats[i - 1].endSec - timelineBeats[i - 1].startSec).toFixed(4));
  }
  const last = timelineBeats[timelineBeats.length - 1];
  last.endFrame = totalFrames;
  last.startSec = Number((last.startFrame / fps).toFixed(4));
  last.endSec = Number(finalDur.toFixed(4));
  last.durationSec = Number((last.endSec - last.startSec).toFixed(4));

  for (const tb of timelineBeats) {
    console.log(`  [${tb.id}] ${tb.startSec.toFixed(2)}s -> ${tb.endSec.toFixed(2)}s (frames ${tb.startFrame}..${tb.endFrame})`);
  }

  return {
    episode,
    fps,
    totalDurationSec: Number(finalDur.toFixed(4)),
    totalFrames,
    audioSrc: `episodes/${episode}/audio/voice_master.m4a`,
    beats: timelineBeats,
  };
}

async function generatePerBeatEpisode({ ep, episode, episodeDir, publicAudioDir, apiKey, force }) {
  const beatsAudioDir = path.join(episodeDir, 'audio', 'beats');
  await fs.mkdir(beatsAudioDir, { recursive: true });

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

  const concatInputs = [];
  const tempSilences = [];
  let silenceIdx = 0;

  const makeSilence = (durSec) => {
    const p = path.join(beatsAudioDir, `_sil_${silenceIdx++}.wav`);
    runFfmpeg(
      ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-t', durSec.toFixed(4), p],
      `silence_${silenceIdx}`
    );
    tempSilences.push(p);
    return p;
  };

  if (introLeadSec > 0) concatInputs.push(makeSilence(introLeadSec));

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
    timelineBeats.push({
      id: rec.id,
      startSec: Number(startSec.toFixed(4)),
      endSec: Number(endSec.toFixed(4)),
      speechDurationSec: Number(rec.speechDurationSec.toFixed(4)),
      pauseAfterSec: rec.pauseAfterSec,
      durationSec: Number((endSec - startSec).toFixed(4)),
      startFrame: Math.round(startSec * fps),
      endFrame: Math.round(endSec * fps),
    });
  }

  if (outroHoldSec > 0) concatInputs.push(makeSilence(outroHoldSec));

  const rawConcatWav = path.join(episodeDir, 'audio', 'voice_raw.wav');
  const ffmpegConcatArgs = [];
  for (const inp of concatInputs) ffmpegConcatArgs.push('-i', inp);
  const streamRefs = concatInputs.map((_, idx) => `[${idx}:a]`).join('');
  ffmpegConcatArgs.push('-filter_complex', `${streamRefs}concat=n=${concatInputs.length}:v=0:a=1[outa]`, '-map', '[outa]', rawConcatWav);
  runFfmpeg(ffmpegConcatArgs, 'concat_voice');

  for (const s of tempSilences) await fs.rm(s, { force: true });

  const masterM4a = path.join(publicAudioDir, 'voice_master.m4a');
  finalizeMasterAudio({ rawConcatWav, masterM4a });

  const finalDur = probeDuration(masterM4a);
  const totalFrames = Math.ceil(finalDur * fps);
  if (timelineBeats.length > 0) {
    timelineBeats[timelineBeats.length - 1].endFrame = totalFrames;
    timelineBeats[timelineBeats.length - 1].endSec = Number(finalDur.toFixed(4));
    timelineBeats[timelineBeats.length - 1].durationSec = Number(
      (finalDur - timelineBeats[timelineBeats.length - 1].startSec).toFixed(4)
    );
  }

  return {
    episode,
    fps,
    totalDurationSec: Number(finalDur.toFixed(4)),
    totalFrames,
    audioSrc: `episodes/${episode}/audio/voice_master.m4a`,
    beats: timelineBeats,
  };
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

  const publicAudioDir = path.join(rootDir, 'public', 'episodes', episode, 'audio');
  await fs.mkdir(publicAudioDir, { recursive: true });

  const timeline =
    ep.narrationMode === 'continuous'
      ? await generateContinuousEpisode({ ep, episode, episodeDir, publicAudioDir, apiKey, force })
      : await generatePerBeatEpisode({ ep, episode, episodeDir, publicAudioDir, apiKey, force });

  await fs.writeFile(path.join(episodeDir, 'timeline.json'), JSON.stringify(timeline, null, 2));
  await fs.writeFile(
    path.join(rootDir, 'public', 'episodes', episode, 'timeline.json'),
    JSON.stringify(timeline, null, 2)
  );

  console.log(
    `[TTS] Done! ${timeline.beats.length} beats, total ${timeline.totalDurationSec}s (${timeline.totalFrames} frames @ ${timeline.fps}fps).`
  );
  console.log(`[TTS] Mastered voiceover: public/${timeline.audioSrc}`);
}

main().catch((err) => {
  console.error('[TTS] Error:', err);
  process.exit(1);
});
