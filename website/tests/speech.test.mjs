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

// Minimal stateful React + browser speechSynthesis harness for lifecycle tests
function createHookHarness() {
  const stateSlots = [];
  const refSlots = [];
  let stateCursor = 0;
  let refCursor = 0;

  globalThis.__voxeraReactStub = {
    resetCursor() {
      stateCursor = 0;
      refCursor = 0;
    },
    useState(initial) {
      const idx = stateCursor++;
      if (!(idx in stateSlots)) {
        stateSlots[idx] = typeof initial === 'function' ? initial() : initial;
      }
      const setState = valOrFn => {
        stateSlots[idx] = typeof valOrFn === 'function' ? valOrFn(stateSlots[idx]) : valOrFn;
      };
      return [stateSlots[idx], setState];
    },
    useRef(initial) {
      const idx = refCursor++;
      if (!(idx in refSlots)) {
        refSlots[idx] = { current: initial };
      }
      return refSlots[idx];
    },
  };

  return {
    render(hookFn) {
      stateCursor = 0;
      refCursor = 0;
      return hookFn();
    },
  };
}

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
      'export const useRef = v => globalThis.__voxeraReactStub ? globalThis.__voxeraReactStub.useRef(v) : ({ current: v });\n' +
      'export const useState = v => globalThis.__voxeraReactStub ? globalThis.__voxeraReactStub.useState(v) : [typeof v === "function" ? v() : v, () => {}];\n'
  );

  speechMod = await import(pathToFileURL(path.join(tmpOutDir, 'hooks', 'useSpeech.js')).href);
});

after(() => {
  delete globalThis.__voxeraReactStub;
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
    assert.match(faviconSvg, /#1A54D1/);
  });
});

describe('Speech chunking and lifecycle state handling', () => {
  it('splits long phrases cleanly on sentence and clause boundaries while preserving punctuation', () => {
    assert.deepEqual(speechMod.splitTextIntoSpeechChunks('   '), []);
    assert.deepEqual(
      speechMod.splitTextIntoSpeechChunks('Need water please.'),
      ['Need water please.']
    );

    const longSentenceText =
      'Hello everyone, thank you for meeting today. I am using my Voxera glove; please wait one moment while I adjust my hand! Can someone bring a glass of water?';
    const chunks = speechMod.splitTextIntoSpeechChunks(longSentenceText, 75);
    assert.ok(chunks.length >= 3);
    assert.ok(chunks.every(c => c.length <= 75));
    assert.equal(chunks.join(' '), longSentenceText);
    assert.ok(chunks.some(c => c.endsWith('.') || c.endsWith('!') || c.endsWith('?')));

    const unbrokenWord = 'x'.repeat(110);
    const wordChunks = speechMod.splitTextIntoSpeechChunks(unbrokenWord, 50);
    assert.equal(wordChunks.length, 3);
    assert.equal(wordChunks.join(''), unbrokenWord);
  });

  it('tracks starting/speaking/completed/stopped/error states and invalidates stale callbacks', async () => {
    const prevWindow = globalThis.window;
    const prevUtterance = globalThis.SpeechSynthesisUtterance;
    const spokenUtterances = [];
    let cancelCalls = 0;

    class MockUtterance {
      constructor(text) {
        this.text = text;
        this.rate = 1;
        this.pitch = 1;
        this.volume = 1;
        this.lang = '';
        this.voice = null;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
      }
    }

    const mockSynth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => [
        { name: 'Local English', lang: 'en-US', localService: true, default: true, voiceURI: 'loc-en' },
      ],
      speak: u => {
        mockSynth.speaking = true;
        spokenUtterances.push(u);
      },
      cancel: () => {
        cancelCalls++;
        mockSynth.speaking = false;
        mockSynth.pending = false;
      },
      resume: () => {},
    };

    const pendingTimers = new Set();
    const trackedSetTimeout = (fn, ms) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        fn();
      }, ms);
      pendingTimers.add(id);
      return id;
    };
    const trackedClearTimeout = id => {
      pendingTimers.delete(id);
      clearTimeout(id);
    };

    globalThis.SpeechSynthesisUtterance = MockUtterance;
    globalThis.window = {
      speechSynthesis: mockSynth,
      setTimeout: trackedSetTimeout,
      clearTimeout: trackedClearTimeout,
    };

    try {
      const harness = createHookHarness();
      const baseSettings = {
        language: 'en-US',
        voiceURI: '',
        rate: 1.1,
        pitch: 1.2,
        volume: 0.9,
        autoSpeak: true,
        engine: 'webspeech',
      };

      // 1. Empty text sets error cleanly
      let api = harness.render(() => speechMod.useSpeech());
      api.speak('   ', baseSettings);
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'error');
      assert.match(api.speechError, /Enter or select a phrase/);

      // 2. Normal speech lifecycle starting -> speaking -> completed with pitch/rate/volume
      api.speak('First phrase', baseSettings);
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'starting');
      assert.equal(api.isLoading, true);
      assert.equal(spokenUtterances.length, 1);
      assert.equal(spokenUtterances[0].rate, 1.1);
      assert.equal(spokenUtterances[0].pitch, 1.2);
      assert.equal(spokenUtterances[0].volume, 0.9);

      spokenUtterances[0].onstart?.();
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'speaking');
      assert.equal(api.isSpeaking, true);

      // 3. Preemptive second speak cancels first and invalidates old utterance's onend
      const firstUtterance = spokenUtterances[0];
      api.speak('Second phrase', baseSettings);
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(cancelCalls >= 1, true);
      assert.equal(api.speechStatus, 'starting');
      assert.equal(api.lastSpokenAttempt?.text, 'Second phrase');

      // Simulate stale onend arriving from cancelled first utterance
      firstUtterance.onend?.();
      api = harness.render(() => speechMod.useSpeech());
      assert.notEqual(api.speechStatus, 'completed');
      assert.equal(api.lastSpokenAttempt?.text, 'Second phrase');

      // Wait settle timer (120ms) for Second phrase to submit
      await new Promise(r => setTimeout(r, 150));
      assert.equal(spokenUtterances.length, 2);
      assert.equal(spokenUtterances[1].text, 'Second phrase');

      spokenUtterances[1].onstart?.();
      mockSynth.speaking = false;
      spokenUtterances[1].onend?.();
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'completed');
      assert.equal(api.lastSpokenText, 'Second phrase');

      // 4. Multi-chunk Stop cancels remaining chunks immediately
      const veryLong = `${'Sentence one with punctuation. '.repeat(8)}`;
      const countBeforeLong = spokenUtterances.length;
      api.speak(veryLong, baseSettings);
      await new Promise(r => setTimeout(r, 20));
      const chunk0 = spokenUtterances[countBeforeLong];
      assert.ok(chunk0);
      chunk0.onstart?.();
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'speaking');

      api.stop();
      api = harness.render(() => speechMod.useSpeech());
      assert.equal(api.speechStatus, 'stopped');
      assert.equal(api.isSpeaking, false);
      assert.equal(pendingTimers.size, 0);

      // Stale chunk end cannot queue chunk 1 after stop
      mockSynth.speaking = false;
      chunk0.onend?.();
      await new Promise(r => setTimeout(r, 50));
      assert.equal(spokenUtterances.length, countBeforeLong + 1);
    } finally {
      for (const id of pendingTimers) {
        clearTimeout(id);
      }
      pendingTimers.clear();
      globalThis.window = prevWindow;
      globalThis.SpeechSynthesisUtterance = prevUtterance;
    }
  });
});
