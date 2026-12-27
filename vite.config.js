import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const VOICE_SLOTS = ['mulai', 'hujan_pelangi', 'menang', 'tanam', 'bintang', 'kucing'];

function scanVoiceManifest() {
  const dir = path.resolve(process.cwd(), 'public/audio/voices');
  const files = {};
  if (fs.existsSync(dir)) {
    for (const slot of VOICE_SLOTS) {
      if (fs.existsSync(path.join(dir, `${slot}.mp3`))) {
        files[slot] = `${slot}.mp3`;
      } else if (fs.existsSync(path.join(dir, `${slot}.wav`))) {
        files[slot] = `${slot}.wav`;
      }
    }
  }
  return JSON.stringify({ files }, null, 2) + '\n';
}

function voiceManifestPlugin() {
  return {
    name: 'voice-manifest-scanner',
    buildStart() {
      const target = path.resolve(process.cwd(), 'public/audio/voices/manifest.json');
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, scanVoiceManifest(), 'utf-8');
    },
    configureServer(server) {
      server.middlewares.use('/audio/voices/manifest.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(scanVoiceManifest());
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [voiceManifestPlugin()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
