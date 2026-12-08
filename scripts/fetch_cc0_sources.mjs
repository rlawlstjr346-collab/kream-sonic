import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'assets', 'raw');
const MANIFEST_PATH = path.join(ROOT, 'sources-manifest.json');

const SOURCES = {
  audio: [
    {
      id: 'subway',
      filename: 'subway.ogg',
      title: 'File:Complete train ride 4 minutes.ogg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Complete_train_ride_4_minutes.ogg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Complete_train_ride_4_minutes.ogg',
      license: 'Public domain',
      author: 'Wikimedia Commons contributor',
      description: 'Real stereo interior commuter train riding noise with low-frequency rail vibration and mid/high track friction',
    },
    {
      id: 'cafe',
      filename: 'cafe.ogg',
      title: 'File:Restaurant ambience.ogg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Restaurant_ambience.ogg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Restaurant_ambience.ogg',
      license: 'Public domain',
      author: 'stephan',
      description: 'Real indoor cafe and restaurant crowd chatter with tableware clinks and ambient murmur',
    },
    {
      id: 'cabin',
      filename: 'cabin.flac',
      title: 'File:Floatplane flies past Knox Mountain.flac',
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Floatplane_flies_past_Knox_Mountain.flac',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Floatplane_flies_past_Knox_Mountain.flac',
      license: 'CC0 1.0',
      author: 'Wikimedia Commons contributor',
      description: 'Real aircraft turbine and engine continuous low-frequency cruise drone (CC0 lossless FLAC)',
    },
    {
      id: 'music',
      filename: 'music.mp3',
      title: 'File:Polygondwanaland.mp3',
      url: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Polygondwanaland.mp3',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Polygondwanaland.mp3',
      license: 'Public domain',
      author: 'King Gizzard & the Lizard Wizard',
      description: 'Public domain full-range stereo studio recording with vocals, percussion, bass, and acoustic/electric instruments',
    },
  ],
  images: [
    {
      skuId: '348143',
      filename: '348143.jpg',
      title: 'File:Apple airpods max 1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Apple_airpods_max_1.jpg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Apple_airpods_max_1.jpg',
      license: 'CC BY-SA 3.0 de',
      author: 'Arne Müseler',
      note: 'Studio product photograph of Apple AirPods Max',
    },
    {
      skuId: '539228',
      filename: '539228.jpg',
      title: 'File:Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg',
      license: 'CC BY 4.0',
      author: 'www.digitalpush.net',
      note: 'CC-licensed front-facing studio photograph representing Sony WH-1000X matte-black over-ear ANC silhouette',
    },
    {
      skuId: '699225',
      filename: '699225.jpg',
      title: 'File:Bose QuietComfort 25 Acoustic Noise Cancelling Headphones.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones.jpg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones.jpg',
      license: 'CC BY-SA 3.0',
      author: 'Florian Fuchs',
      note: 'CC-licensed studio cutout photograph representing Bose QuietComfort over-ear ANC silhouette',
    },
    {
      skuId: '508272',
      filename: '508272.jpg',
      title: 'File:Macro headphones laptop (Unsplash).jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Macro_headphones_laptop_%28Unsplash%29.jpg',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Macro_headphones_laptop_(Unsplash).jpg',
      license: 'CC0 1.0',
      author: 'Álvaro Bernal',
      note: 'CC0 studio macro photograph of Bang & Olufsen Beoplay brushed-aluminum over-ear headphones',
    },
  ],
};

async function downloadFile(item, skipExisting = false) {
  const outPath = path.join(RAW_DIR, item.filename);
  if (skipExisting && fs.existsSync(outPath)) {
    const buf = fs.readFileSync(outPath);
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    return {
      ...item,
      localRawPath: path.relative(ROOT, outPath),
      bytes: buf.length,
      sha256,
      fetchedAt: new Date().toISOString(),
    };
  }
  const res = await fetch(item.url, {
    headers: {
      'User-Agent': 'SonicAcousticLab/1.0 (https://kream-sonic.local; educational-research)',
    },
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${item.url}: HTTP ${res.status}`);
  }
  const arrayBuf = await res.arrayBuffer();
  const buf = Buffer.from(arrayBuf);
  fs.writeFileSync(outPath, buf);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  return {
    ...item,
    localRawPath: path.relative(ROOT, outPath),
    bytes: buf.length,
    sha256,
    fetchedAt: new Date().toISOString(),
  };
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const manifest = {
    generatedAt: new Date().toISOString(),
    notes: 'All raw audio field recordings and studio product photographs downloaded from Wikimedia Commons under CC0 / Public Domain / CC-BY licenses.',
    audio: [],
    images: [],
  };

  for (const item of SOURCES.audio) {
    console.log(`Checking/downloading audio [${item.id}]: ${item.title}...`);
    manifest.audio.push(await downloadFile(item, true));
  }
  for (const item of SOURCES.images) {
    console.log(`Downloading image [${item.skuId}]: ${item.title}...`);
    manifest.images.push(await downloadFile(item, item.skuId === '348143'));
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Done! Manifest written to ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
