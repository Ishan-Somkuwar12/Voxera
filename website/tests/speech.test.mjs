import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { after, before, describe, it } from 'node:test';

const websiteDir = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(websiteDir, '..');

let tmpOutDir;
let speechMod;

before(async () => {
  tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'voxera-speech-test-'));
  const tscBin = path.join(
    websiteDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'tsc.cmd' : 'tsc'
  );

  const tscArgs = [
    '--ignoreConfig',
    '--rootDir',
    path.join(websiteDir, 'src'),
    '--module',
    'es2022',
    '--moduleResolution',
    'bundler',
    '--target',
    'es2022',
    '--lib',
    'es2022,dom',
    '--skipLibCheck',
    '--outDir',
    tmpOutDir,
    path.join(websiteDir, 'src', 'hooks', 'useSpeech.ts'),
    path.join(websiteDir, 'src', 'types', 'index.ts'),
  ];

  execFileSync(
    process.platform === 'win32' ? 'cmd.exe' : tscBin,
    process.platform === 'win32' ? ['/d', '/s', '/c', tscBin, ...tscArgs] : tscArgs,
    { cwd: websiteDir, stdio: 'pipe' }
  );

  // Provide lightweight ESM package root + React hook stub in temp test dir
  fs.writeFileSync(path.join(tmpOutDir, 'package.json'), JSON.stringify({ type: 'module' }));
  const reactDir = path.join(tmpOutDir, 'node_modules', 'react');
  fs.mkdirSync(reactDir, { recursive: true });
  fs.writeFileSync(
    path.join(reactDir, 'package.json'),
    JSON.stringify({ name: 'react', type: 'module', main: './index.js' })
  );
  fs.writeFileSync(
    path.join(reactDir, 'index.js'),
    'export const useCallback = fn => fn;\n' +
      'export const useEffect = () => {};\n' +
      'export const useMemo = fn => fn();\n' +
      'export const useRef = v => ({ current: v });\n' +
      'export const useState = v => [typeof v === "function" ? v() : v, () => {}];\n'
  );

  speechMod = await import(pathToFileURL(path.join(tmpOutDir, 'hooks', 'useSpeech.js')).href);
});

after(() => {
  if (tmpOutDir && fs.existsSync(tmpOutDir)) {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

describe('Web Speech voice selection, casing, and license hygiene', () => {
  it('prefers local English natural voices over remote fallback voices', () => {
    const voices = [
      { name: 'Remote Voice', lang: 'en-US', localService: false, default: true, voiceURI: 'remote-us' },
      { name: 'Microsoft Zira - English (United States)', lang: 'en_US', localService: true, default: false, voiceURI: 'ms-zira' },
      { name: 'French Local', lang: 'fr-FR', localService: true, default: false, voiceURI: 'fr-local' },
    ];

    const picked = speechMod.resolveBestSpeechVoice(voices, 'en-US');
    assert.equal(picked?.voiceURI, 'ms-zira');
  });

  it('honors explicit voiceURI selection when present and falls back when missing', () => {
    const voices = [
      { name: 'Voice A', lang: 'en-US', localService: true, default: true, voiceURI: 'a' },
      { name: 'Voice B', lang: 'en-GB', localService: true, default: false, voiceURI: 'b' },
    ];

    assert.equal(speechMod.resolveBestSpeechVoice(voices, 'en-US', 'b')?.voiceURI, 'b');
    assert.equal(speechMod.resolveBestSpeechVoice(voices, 'en-US', 'missing')?.voiceURI, 'a');
    assert.equal(speechMod.resolveBestSpeechVoice([], 'en-US'), null);
  });

  it('normalizes uppercase hardware phrase labels for natural speech cadence', () => {
    assert.equal(speechMod.toNaturalSpeechCase('CALL THE POLICE'), 'Call the police');
    assert.equal(speechMod.toNaturalSpeechCase('THANK YOU'), 'Thank you');
    assert.equal(speechMod.toNaturalSpeechCase('Hello'), 'Hello');
  });

  it('uses custom SVG mark, ships third-party notices, and contains no unverified MP3s', () => {
    assert.equal(fs.existsSync(path.join(websiteDir, 'public', 'audio')), false);
    assert.equal(fs.existsSync(path.join(websiteDir, 'public', 'THIRD_PARTY_NOTICES.txt')), true);
    assert.equal(fs.existsSync(path.join(repoRoot, 'LICENSE')), true);
    assert.equal(fs.existsSync(path.join(repoRoot, 'THIRD_PARTY_NOTICES.md')), true);

    const faviconSvg = fs.readFileSync(path.join(websiteDir, 'public', 'favicon.svg'), 'utf8');
    assert.match(faviconSvg, /#4F46E5/);
  });
});
