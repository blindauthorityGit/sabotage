// Run only with explicitly approved assets and a private Vercel Blob token.
// node --env-file=.env.local scripts/upload-promo.mjs /path/to/package.json /path/to/result.json
import {put} from '@vercel/blob';
import {createReadStream} from 'node:fs';
import {readFile, writeFile, stat, open, mkdtemp, rm} from 'node:fs/promises';
import {basename, extname, join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
const [configPath, outputPath] = process.argv.slice(2);
if (!configPath || !outputPath || !process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Provide package.json, output.json and BLOB_READ_WRITE_TOKEN.');
const pack = JSON.parse(await readFile(configPath, 'utf8'));
if (!/^[a-z0-9-]+$/.test(pack.id) || !Array.isArray(pack.files) || !pack.files.length) throw new Error('Invalid package config');
const types = {'.wav': 'audio/wav', '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'};
async function wavInfo(path) {
  const file = await open(path, 'r');
  try {
    const h = Buffer.alloc(12); await file.read(h, 0, 12, 0);
    if (h.toString('ascii', 0, 4) !== 'RIFF' || h.toString('ascii', 8, 12) !== 'WAVE') throw new Error('Expected standard RIFF WAV: ' + basename(path));
    let position = 12, format, bytes, length = (await file.stat()).size;
    while (position + 8 <= length) {
      const chunk = Buffer.alloc(8); await file.read(chunk, 0, 8, position);
      const size = chunk.readUInt32LE(4), name = chunk.toString('ascii', 0, 4);
      if (position + 8 + size > length) throw new Error('Truncated WAV');
      if (name === 'fmt ') { const b = Buffer.alloc(Math.min(size, 40)); await file.read(b, 0, b.length, position + 8); if (b.length < 16) throw new Error('Invalid WAV format'); format = {sampleRate: b.readUInt32LE(4), byteRate: b.readUInt32LE(8), bitDepth: b.readUInt16LE(14)}; }
      if (name === 'data') bytes = size;
      position += 8 + size + size % 2;
    }
    if (!format?.byteRate || !bytes) throw new Error('Missing WAV format/data');
    const seconds = Math.floor(bytes / format.byteRate);
    return {sampleRate: format.sampleRate, bitDepth: format.bitDepth, duration: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`};
  } finally { await file.close(); }
}
// Validate every input before uploading anything.
const names = new Set(), ids = new Set();
const inputs = [];
for (const file of pack.files) {
  const filename = basename(file.localPath), contentType = types[extname(filename).toLowerCase()];
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._ -]{0,180}$/.test(filename) || !/^[a-z0-9-]+$/.test(file.id) || !contentType || names.has(filename) || ids.has(file.id)) throw new Error('Unsupported or duplicate file: ' + filename);
  names.add(filename); ids.add(file.id);
  const sizeBytes = (await stat(file.localPath)).size;
  const audio = contentType === 'audio/wav' ? await wavInfo(file.localPath) : {};
  if (contentType === 'audio/wav' && (audio.sampleRate < 44100 || audio.bitDepth < 16)) throw new Error('Review low-resolution WAV before promo distribution: ' + filename);
  inputs.push({...file, filename, contentType, sizeBytes, ...audio});
}
if (!inputs.some(file => file.contentType === 'audio/wav')) throw new Error('A promo package must include an approved WAV.');
const directory = await mkdtemp(join(tmpdir(), 'sabotage-promo-'));
try {
  const zipPath = join(directory, pack.id + '-promo.zip');
  execFileSync('/usr/bin/zip', ['-j', zipPath, ...inputs.map(file => file.localPath)], {stdio: 'ignore'});
  inputs.push({id: pack.id + '-complete-package', label: 'Complete promo package · ZIP', filename: basename(zipPath), localPath: zipPath, contentType: 'application/zip', sizeBytes: (await stat(zipPath)).size});
  const files = [];
  for (const {localPath, ...file} of inputs) {
    const blob = await put(`promo/${pack.id}/${file.filename}`, createReadStream(localPath), {access: 'private', addRandomSuffix: true, multipart: true, contentType: file.contentType});
    files.push({...file, blobPath: blob.pathname});
  }
  await writeFile(outputPath, JSON.stringify([{...pack, files}], null, 2) + '\n', {mode: 0o600});
  console.log('Private package uploaded. Review the output and merge it into server-only PROMO_PACKAGES_JSON.');
} finally { await rm(directory, {recursive: true, force: true}); }
