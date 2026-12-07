import fs from 'node:fs/promises';
import path from 'node:path';

const WIKI_USER_AGENT = 'PodcastStudioBot/1.0 (https://github.com/lqt140304-rgb/podcast-)';

function parseArgs(argv) {
  const args = { episode: '', overwrite: false };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--episode' && argv[i + 1]) {
      args.episode = argv[++i];
    } else if (argv[i] === '--overwrite') {
      args.overwrite = true;
    }
  }
  return args;
}

async function searchPexelsVideo(query, apiKey) {
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=5&orientation=portrait`;
  const res = await fetch(url, { headers: { Authorization: apiKey } });
  if (!res.ok) {
    throw new Error(`Pexels API error (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  for (const video of data.videos || []) {
    const hdFile =
      video.video_files?.find((f) => f.width >= 720 && f.file_type === 'video/mp4') ||
      video.video_files?.[0];
    if (hdFile?.link) {
      return { url: hdFile.link, source: 'pexels', type: 'video', ext: 'mp4', id: video.id };
    }
  }
  return null;
}

async function searchPixabayVideo(query, apiKey) {
  const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&per_page=5`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Pixabay API error (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  for (const hit of data.hits || []) {
    const pick = hit.videos?.medium?.url || hit.videos?.large?.url || hit.videos?.small?.url;
    if (pick) {
      return { url: pick, source: 'pixabay', type: 'video', ext: 'mp4', id: hit.id };
    }
  }
  return null;
}

async function searchWikimediaUnsplashPhoto(query) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: `incategory:Images_from_Unsplash ${query}`,
    gsrnamespace: '6',
    gsrlimit: '6',
    prop: 'imageinfo',
    iiprop: 'url|size',
    iiurlwidth: '1280',
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
    headers: { 'User-Agent': WIKI_USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Wikimedia API error (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (info?.thumburl && (info.width || 0) >= 800) {
      return {
        url: info.thumburl,
        source: 'wikimedia-unsplash-cc0',
        type: 'image',
        ext: 'jpg',
        id: page.title,
      };
    }
  }
  return null;
}

async function downloadFile(url, destPath, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Download failed (${res.status}) for ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(destPath, buf);
}

async function main() {
  const { episode, overwrite } = parseArgs(process.argv);
  if (!episode) {
    console.error('Usage: node scripts/fetch-broll.mjs --episode <slug> [--overwrite]');
    process.exit(1);
  }

  const pexelsKey = process.env.PEXELS_API_KEY || '';
  const pixabayKey = process.env.PIXABAY_API_KEY || '';
  if (!pexelsKey && !pixabayKey) {
    console.log(
      '[B-roll] PEXELS_API_KEY / PIXABAY_API_KEY not set — falling back to keyless CC0 Unsplash photos on Wikimedia Commons.'
    );
  }

  const rootDir = process.cwd();
  const episodePath = path.join(rootDir, 'episodes', episode, 'episode.json');
  const ep = JSON.parse(await fs.readFile(episodePath, 'utf8'));
  const mediaDir = path.join(rootDir, 'public', 'episodes', episode, 'media');
  await fs.mkdir(mediaDir, { recursive: true });

  let updated = false;
  for (const scene of ep.scenes || []) {
    if (!scene.brollQuery || scene.type === 'solid' || scene.type === 'paper') continue;

    const currentPublicPath = scene.src ? path.join(rootDir, 'public', scene.src) : '';
    let hasLocal = false;
    if (currentPublicPath) {
      try {
        const st = await fs.stat(currentPublicPath);
        if (st.size > 1024) hasLocal = true;
      } catch {
        hasLocal = false;
      }
    }

    if (hasLocal && !overwrite) {
      console.log(`[B-roll] Scene ${scene.id} already has media (${scene.src}), skipping.`);
      continue;
    }

    let match = null;
    if (pexelsKey) {
      match = await searchPexelsVideo(scene.brollQuery, pexelsKey);
    }
    if (!match && pixabayKey) {
      match = await searchPixabayVideo(scene.brollQuery, pixabayKey);
    }
    if (!match) {
      match = await searchWikimediaUnsplashPhoto(scene.brollQuery);
    }

    if (!match) {
      console.warn(`[B-roll] No stock media found for ${scene.id} query="${scene.brollQuery}"`);
      continue;
    }

    const relPath = `episodes/${episode}/media/${scene.id}.${match.ext}`;
    const destPath = path.join(rootDir, 'public', relPath);
    console.log(`[B-roll] Downloading ${match.source} (${match.id}) -> public/${relPath}`);
    await downloadFile(
      match.url,
      destPath,
      match.source === 'wikimedia-unsplash-cc0' ? { 'User-Agent': WIKI_USER_AGENT } : {}
    );
    scene.type = match.type;
    scene.src = relPath;
    updated = true;

    if (match.source === 'wikimedia-unsplash-cc0') {
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  if (updated) {
    await fs.writeFile(episodePath, JSON.stringify(ep, null, 2));
    console.log(`[B-roll] Updated ${episodePath} with downloaded stock media.`);
  }
}

main().catch((err) => {
  console.error('[B-roll] Error:', err);
  process.exit(1);
});
