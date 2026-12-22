import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { after, before, describe, it } from 'node:test';

const require = createRequire(import.meta.url);
const websiteDir = path.resolve(import.meta.dirname, '..');

let tmpOutDir;
let personalMod;
let historyMod;
let constantsMod;

before(() => {
  tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'voxera-personal-test-'));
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
    'commonjs',
    '--target',
    'es2020',
    '--lib',
    'es2020,dom',
    '--esModuleInterop',
    '--skipLibCheck',
    '--outDir',
    tmpOutDir,
    path.join(websiteDir, 'src', 'lib', 'personalPhrases.ts'),
    path.join(websiteDir, 'src', 'lib', 'historyStorage.ts'),
    path.join(websiteDir, 'src', 'lib', 'constants.ts'),
    path.join(websiteDir, 'src', 'types', 'index.ts'),
  ];

  execFileSync(
    process.platform === 'win32' ? 'cmd.exe' : tscBin,
    process.platform === 'win32' ? ['/d', '/c', tscBin, ...tscArgs] : tscArgs,
    { cwd: websiteDir, stdio: 'pipe' }
  );

  personalMod = require(path.join(tmpOutDir, 'lib', 'personalPhrases.js'));
  historyMod = require(path.join(tmpOutDir, 'lib', 'historyStorage.js'));
  constantsMod = require(path.join(tmpOutDir, 'lib', 'constants.js'));
});

after(() => {
  if (tmpOutDir && fs.existsSync(tmpOutDir)) {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

describe('Personal phrases CRUD, categories, favourites, and recovery', () => {
  it('keeps built-in QUICK_PHRASES immutable while toggling favourites', () => {
    const beforeSnapshot = JSON.stringify(constantsMod.QUICK_PHRASES);
    let state = {
      version: personalMod.PERSONAL_PHRASES_VERSION,
      customPhrases: [],
      favouriteIds: [],
    };

    state = personalMod.toggleFavouritePhrase(state, 'water');
    assert.deepEqual(state.favouriteIds, ['water']);
    state = personalMod.toggleFavouritePhrase(state, 'i-need-help');
    assert.deepEqual(state.favouriteIds, ['water', 'i-need-help']);
    state = personalMod.toggleFavouritePhrase(state, 'water');
    assert.deepEqual(state.favouriteIds, ['i-need-help']);
    state = personalMod.toggleFavouritePhrase(state, 'does-not-exist');
    assert.deepEqual(state.favouriteIds, ['i-need-help']);

    assert.equal(JSON.stringify(constantsMod.QUICK_PHRASES), beforeSnapshot);
  });

  it('adds, updates, prevents duplicates, and deletes with full undo restoration', () => {
    let state = {
      version: personalMod.PERSONAL_PHRASES_VERSION,
      customPhrases: [],
      favouriteIds: [],
    };

    // Empty / duplicate against built-in rejects cleanly
    const emptyRes = personalMod.addCustomPhrase(state, '   ', 'daily');
    assert.equal(emptyRes.ok, false);
    const builtInDup = personalMod.addCustomPhrase(state, '  thank you  ', 'core');
    assert.equal(builtInDup.ok, false);

    // Valid adds with normalization
    const first = personalMod.addCustomPhrase(state, '  Check   battery   level  ', 'needs');
    assert.equal(first.ok, true);
    assert.equal(first.phrase.label, 'Check battery level');
    assert.equal(first.phrase.category, 'needs');
    state = first.nextState;

    const second = personalMod.addCustomPhrase(state, 'Call my brother', 'people');
    assert.equal(second.ok, true);
    state = second.nextState;

    // Duplicate against existing custom rejects case-insensitively
    const customDup = personalMod.addCustomPhrase(state, 'call my brother', 'people');
    assert.equal(customDup.ok, false);

    // Favourite the first phrase then edit its category/text
    state = personalMod.toggleFavouritePhrase(state, first.phrase.id);
    assert.equal(state.favouriteIds.includes(first.phrase.id), true);

    const edited = personalMod.updateCustomPhrase(
      state,
      first.phrase.id,
      'Check glove battery now',
      'urgent'
    );
    assert.equal(edited.ok, true);
    assert.equal(edited.phrase.category, 'urgent');
    state = edited.nextState;

    // Delete and undo restores exact index + favourite status
    const { nextState, deleted } = personalMod.removeCustomPhrase(state, first.phrase.id);
    assert.ok(deleted);
    assert.equal(deleted.wasFavourite, true);
    assert.equal(nextState.customPhrases.length, 1);
    assert.equal(nextState.favouriteIds.includes(first.phrase.id), false);

    const restoredState = personalMod.restoreCustomPhrase(nextState, deleted);
    assert.equal(restoredState.customPhrases.length, 2);
    assert.equal(restoredState.customPhrases[deleted.index].label, 'Check glove battery now');
    assert.equal(restoredState.favouriteIds.includes(first.phrase.id), true);
  });

  it('recovers valid custom phrases and favourites from partially corrupted JSON', () => {
    const rawCorruptPayload = JSON.stringify({
      version: 99,
      customPhrases: [
        'bad-primitive',
        { id: '', label: 'missing id', category: 'daily' },
        { id: 'water', label: 'collides with built-in id', category: 'daily' },
        {
          id: 'c-valid-1',
          label: '  Please wait  ',
          category: 'not-a-category',
          createdAt: 'bad-date',
        },
        {
          id: 'c-valid-2',
          label: 'Call doctor',
          category: 'urgent',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
      ],
      favouriteIds: ['water', 'c-valid-2', 'dangling-id', 123, 'water'],
    });

    const { state, recoveredFromCorruption } = personalMod.parsePersonalPhrases(rawCorruptPayload);
    assert.equal(recoveredFromCorruption, true);
    assert.equal(state.version, personalMod.PERSONAL_PHRASES_VERSION);
    assert.equal(state.customPhrases.length, 2);
    assert.equal(state.customPhrases[0].label, 'Please wait');
    assert.equal(state.customPhrases[0].category, 'daily');
    assert.equal(state.customPhrases[1].category, 'urgent');
    assert.deepEqual(state.favouriteIds, ['water', 'c-valid-2']);

    const unparseable = personalMod.parsePersonalPhrases('{broken json');
    assert.equal(unparseable.recoveredFromCorruption, true);
    assert.deepEqual(unparseable.state.customPhrases, []);
    assert.deepEqual(unparseable.state.favouriteIds, []);
  });
});

describe('History storage versioning and corruption recovery', () => {
  it('supports legacy arrays and versioned envelopes while ignoring malformed entries', () => {
    const legacy = JSON.stringify([
      {
        id: 'h1',
        text: 'Hello',
        source: 'manual',
        timestamp: '2026-12-20T09:00:00.000Z',
      },
      { id: 'bad-source', text: 'Nope', source: 'cloud', timestamp: '2026-12-20T09:00:00.000Z' },
      null,
    ]);

    const legacyParsed = historyMod.parseStoredHistory(legacy);
    assert.equal(legacyParsed.length, 1);
    assert.equal(legacyParsed[0].text, 'Hello');
    assert.ok(legacyParsed[0].timestamp instanceof Date);

    const versioned = historyMod.serializeStoredHistory(legacyParsed);
    const reparsed = historyMod.parseStoredHistory(versioned);
    assert.equal(reparsed.length, 1);
    assert.equal(reparsed[0].id, 'h1');
    assert.deepEqual(historyMod.parseStoredHistory('not-json'), []);
  });
});
