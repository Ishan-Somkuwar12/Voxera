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
let ble;

function encodeHexFlex(values) {
  return `F:${values.map(v => v.toString(16).toUpperCase().padStart(3, '0')).join('')}`;
}

before(() => {
  tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'voxera-ble-test-'));
  const tscBin = path.join(
    websiteDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'tsc.cmd' : 'tsc'
  );
  const typesDir = path.join(websiteDir, 'src', 'types');
  const typeFiles = fs
    .readdirSync(typesDir)
    .filter(name => name.endsWith('.ts'))
    .map(name => path.join(typesDir, name));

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
    path.join(websiteDir, 'src', 'services', 'ble.ts'),
    ...typeFiles,
  ];

  execFileSync(
    process.platform === 'win32' ? 'cmd.exe' : tscBin,
    process.platform === 'win32' ? ['/d', '/c', tscBin, ...tscArgs] : tscArgs,
    { cwd: websiteDir, stdio: 'pipe' }
  );

  ble = require(path.join(tmpOutDir, 'services', 'ble.js'));
});

after(() => {
  if (tmpOutDir && fs.existsSync(tmpOutDir)) {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

describe('BLE protocol constants and snap configuration', () => {
  it('preserves agreed ESP32 GATT identifiers and THANK YOU mapping', () => {
    assert.equal(ble.BLE_DEVICE_NAME, 'Voxera-Glove');
    assert.equal(ble.BLE_SERVICE_UUID, 'a7d40001-9f0b-4c89-b3af-6b12b5e20401');
    assert.equal(ble.BLE_CHARACTERISTIC_UUID, 'a7d40002-9f0b-4c89-b3af-6b12b5e20401');
    assert.equal(ble.BLE_TEST_HELLO_PAYLOAD, 'TEST:HELLO');

    assert.deepEqual([...ble.SNAP_GESTURE_CONFIG.bentBelow], [500, 500, 320, 50, 50]);
    assert.deepEqual([...ble.SNAP_GESTURE_CONFIG.straightVal], [620, 620, 870, 270, 660]);
    assert.deepEqual([...ble.SNAP_GESTURE_CONFIG.bentVal], [450, 280, 340, 14, 30]);
    assert.equal(ble.SNAP_GESTURE_CONFIG.tolerance, 100);
    assert.equal(ble.SNAP_GESTURE_CONFIG.stabilityCount, 3);
    assert.equal(ble.BLE_GESTURE_MAP['G:5'].label, 'THANK YOU');
  });
});

describe('Hexadecimal flex sensor telemetry decoding', () => {
  it('decodes sample resting packet F:26C26C36610E294 into straight readings', () => {
    const parsed = ble.parseBlePacket('F:26C26C36610E294');
    assert.equal(parsed.type, 'flex-telemetry');
    assert.deepEqual([...parsed.rawArray], [620, 620, 870, 270, 660]);
    assert.deepEqual([...parsed.snappedArray], [620, 620, 870, 270, 660]);
    assert.deepEqual(parsed.bendPercent, { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 });
    assert.equal(parsed.candidate.code, 'G:0');
    assert.equal(parsed.candidate.label, 'ALL FINGERS STRAIGHT');
  });

  it('decodes raw 12-bit hardware sample F:3583723D923A327 cleanly', () => {
    const parsed = ble.parseBlePacket('F:3583723D923A327');
    assert.equal(parsed.type, 'flex-telemetry');
    assert.deepEqual([...parsed.rawArray], [856, 882, 985, 570, 807]);
    assert.equal(parsed.raw.thumb, 856);
    assert.equal(parsed.raw.pinky, 807);
    assert.deepEqual([...parsed.snappedArray], [620, 620, 870, 270, 660]);
  });

  it('calculates 100% clamped bend percentages for bent snap targets', () => {
    const parsed = ble.parseBlePacket(encodeHexFlex([450, 280, 340, 14, 30]));
    assert.equal(parsed.type, 'flex-telemetry');
    assert.deepEqual(parsed.bendPercent, { thumb: 100, index: 100, middle: 100, ring: 100, pinky: 100 });
  });

  it('snaps raw readings accurately across threshold boundaries (< bent vs >= straight)', () => {
    assert.deepEqual(
      [...ble.snapRawFlexArray([499, 500, 319, 49, 50])],
      [450, 620, 340, 14, 660]
    );
    assert.deepEqual(
      [...ble.snapRawFlexArray([500, 500, 320, 50, 50])],
      [620, 620, 870, 270, 660]
    );
  });
});

describe('Gesture matching and 3-packet stability + neutral gate', () => {
  it('maps each single-finger bend in F: packets to G:0..G:5', () => {
    const expectations = [
      { vals: [620, 620, 870, 270, 660], code: 'G:0', label: 'ALL FINGERS STRAIGHT', kind: 'neutral' },
      { vals: [499, 500, 320, 50, 50], code: 'G:1', label: 'CALL THE POLICE', kind: 'gesture' },
      { vals: [500, 499, 320, 50, 50], code: 'G:2', label: 'NEED HELP', kind: 'gesture' },
      { vals: [500, 500, 319, 50, 50], code: 'G:3', label: 'I AM MUTE', kind: 'gesture' },
      { vals: [500, 500, 320, 49, 50], code: 'G:4', label: 'NEED WATER', kind: 'gesture' },
      { vals: [500, 500, 320, 50, 49], code: 'G:5', label: 'THANK YOU', kind: 'gesture' },
    ];

    for (const item of expectations) {
      const parsed = ble.parseBlePacket(encodeHexFlex(item.vals));
      assert.equal(parsed.type, 'flex-telemetry');
      assert.equal(parsed.candidate.code, item.code);
      assert.equal(parsed.candidate.label, item.label);
      assert.equal(parsed.candidate.kind, item.kind);
    }
  });

  it('returns Unknown gesture (G:X) on zero matches or multiple ambiguous matches', () => {
    const multiBent = ble.matchSnappedFlexArray([450, 280, 870, 270, 660]);
    assert.equal(multiBent.code, 'G:X');
    assert.equal(multiBent.label, 'Unknown gesture');
    assert.equal(multiBent.matchCount, 0);

    const wideToleranceConfig = { ...ble.SNAP_GESTURE_CONFIG, tolerance: 200 };
    const ambiguous = ble.matchSnappedFlexArray([620, 620, 870, 270, 660], wideToleranceConfig);
    assert.equal(ambiguous.code, 'G:X');
    assert.equal(ambiguous.label, 'Unknown gesture');
    assert.equal(ambiguous.matchCount, 2);
  });

  it('enforces 3-consecutive stability, blocks duplicates, and requires neutral return', () => {
    const tracker = ble.createSnapGestureTrackerState();
    const neutral = ble.parseBlePacket(encodeHexFlex([620, 620, 870, 270, 660])).candidate;
    const g1 = ble.parseBlePacket(encodeHexFlex([400, 620, 870, 270, 660])).candidate;
    const g5 = ble.parseBlePacket(encodeHexFlex([620, 620, 870, 270, 10])).candidate;
    const unknown = ble.parseBlePacket(encodeHexFlex([400, 200, 870, 270, 660])).candidate;

    // 3x G:1 before ever seeing neutral G:0 must stay suppressed
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).status, 'stabilizing');
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).status, 'stabilizing');
    const preNeutral = ble.stepSnapGestureTracker(tracker, g1);
    assert.equal(preNeutral.status, 'suppressed');
    assert.equal(preNeutral.reason, 'awaiting-neutral');

    // Noise interrupts partial G:0 streak
    assert.equal(ble.stepSnapGestureTracker(tracker, neutral).count, 1);
    assert.equal(ble.stepSnapGestureTracker(tracker, neutral).count, 2);
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).count, 1);

    // 3 consecutive G:0 arms neutral state
    ble.stepSnapGestureTracker(tracker, neutral);
    ble.stepSnapGestureTracker(tracker, neutral);
    const neutralStable = ble.stepSnapGestureTracker(tracker, neutral);
    assert.equal(neutralStable.status, 'neutral');
    assert.equal(neutralStable.becameNeutral, true);

    // 3 consecutive G:1 triggers CALL THE POLICE once; 4th packet is suppressed
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).status, 'stabilizing');
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).status, 'stabilizing');
    const rec1 = ble.stepSnapGestureTracker(tracker, g1);
    assert.equal(rec1.status, 'recognized');
    assert.equal(rec1.label, 'CALL THE POLICE');
    assert.equal(ble.stepSnapGestureTracker(tracker, g1).status, 'suppressed');

    // G:X x3 shows unknown without unlocking neutral
    ble.stepSnapGestureTracker(tracker, unknown);
    ble.stepSnapGestureTracker(tracker, unknown);
    assert.equal(ble.stepSnapGestureTracker(tracker, unknown).status, 'unknown');

    // G:5 x3 without returning to neutral remains suppressed
    ble.stepSnapGestureTracker(tracker, g5);
    ble.stepSnapGestureTracker(tracker, g5);
    assert.equal(ble.stepSnapGestureTracker(tracker, g5).reason, 'awaiting-neutral');

    // Returning to neutral x3 enables THANK YOU (G:5) x3
    ble.stepSnapGestureTracker(tracker, neutral);
    ble.stepSnapGestureTracker(tracker, neutral);
    assert.equal(ble.stepSnapGestureTracker(tracker, neutral).becameNeutral, true);

    ble.stepSnapGestureTracker(tracker, g5);
    ble.stepSnapGestureTracker(tracker, g5);
    const rec5 = ble.stepSnapGestureTracker(tracker, g5);
    assert.equal(rec5.status, 'recognized');
    assert.equal(rec5.code, 'G:5');
    assert.equal(rec5.label, 'THANK YOU');
  });
});

describe('Direct BLE command packets, malformed input, and UTF-8 helpers', () => {
  it('parses TEST:HELLO, custom TEST messages, and lowercase G packets', () => {
    const hello = ble.parseBlePacket('TEST:HELLO');
    assert.deepEqual(hello, { type: 'ble-test', rawPayload: 'TEST:HELLO', label: 'Hello' });

    const g1 = ble.parseBlePacket('g:1');
    assert.equal(g1.type, 'gesture');
    assert.equal(g1.code, 'G:1');
    assert.equal(g1.label, 'CALL THE POLICE');

    const g5 = ble.parseBlePacket('G:5');
    assert.equal(g5.label, 'THANK YOU');

    const gx = ble.parseBlePacket('g:x');
    assert.equal(gx.gestureKind, 'unknown');
  });

  it('rejects empty and malformed packets cleanly', () => {
    for (const bad of ['', '   ', 'F:123', 'F:GGGGGGGGGGGGGGG', 'F:26C 26C 366 10E 294', 'G:9', 'HELLO']) {
      const parsed = ble.parseBlePacket(bad);
      assert.equal(parsed.type, 'malformed', `Expected malformed for ${JSON.stringify(bad)}`);
    }
  });

  it('strips trailing null bytes when decoding BLE UTF-8 DataViews', () => {
    const bytes = new Uint8Array([...Buffer.from('G:5\0\0\n', 'utf8')]);
    const view = new DataView(bytes.buffer);
    assert.equal(ble.decodeBleUtf8(view), 'G:5');
  });
});

describe('VoxeraBleClient mocked browser lifecycle (no physical hardware)', () => {
  it('handles connect, batched notifications, unexpected disconnect, reconnect, and manual disconnect', async () => {
    const prevWindowDesc = Object.getOwnPropertyDescriptor(globalThis, 'window');
    const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

    const listeners = new Map();
    let gattConnected = false;
    let notifStarted = false;

    const characteristic = {
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      async startNotifications() {
        notifStarted = true;
      },
      async stopNotifications() {
        notifStarted = false;
      },
      async readValue() {
        const bytes = new Uint8Array([...Buffer.from('TEST:HELLO', 'utf8')]);
        return new DataView(bytes.buffer);
      },
    };

    const gatt = {
      get connected() {
        return gattConnected;
      },
      async connect() {
        gattConnected = true;
        return {
          async getPrimaryService() {
            return {
              async getCharacteristic() {
                return characteristic;
              },
            };
          },
        };
      },
      disconnect() {
        gattConnected = false;
      },
    };

    const deviceListeners = new Map();
    const device = {
      name: 'Voxera-Glove',
      gatt,
      addEventListener(type, fn) {
        if (!deviceListeners.has(type)) deviceListeners.set(type, new Set());
        deviceListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        deviceListeners.get(type)?.delete(fn);
      },
    };

    Object.defineProperty(globalThis, 'window', {
      value: { isSecureContext: true },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        bluetooth: {
          async requestDevice() {
            return device;
          },
        },
      },
      configurable: true,
    });

    try {
      const states = [];
      const messages = [];
      const client = new ble.VoxeraBleClient();

      await client.connect({
        onStateChange: (state, info) => states.push({ state, info }),
        onMessage: (text, transport) => messages.push({ text, transport }),
      });

      assert.equal(notifStarted, true);
      assert.equal(states[0].state, 'connecting');
      assert.equal(states[1].state, 'connected');
      assert.deepEqual(messages[0], { text: 'TEST:HELLO', transport: 'read' });

      // Simulate batched notify packet
      const batchBytes = new Uint8Array([...Buffer.from('F:26C26C36610E294\nG:0', 'utf8')]);
      const notifyEvt = { target: { value: new DataView(batchBytes.buffer) } };
      for (const fn of listeners.get('characteristicvaluechanged') ?? []) fn(notifyEvt);

      assert.deepEqual(messages.slice(1), [
        { text: 'F:26C26C36610E294', transport: 'notify' },
        { text: 'G:0', transport: 'notify' },
      ]);

      // Simulate unexpected drop
      gattConnected = false;
      for (const fn of deviceListeners.get('gattserverdisconnected') ?? []) fn({});
      assert.equal(states.at(-1).state, 'disconnected');
      assert.equal(states.at(-1).info.unexpectedDisconnect, true);
      assert.equal(states.at(-1).info.canReconnect, true);

      // Clean manual disconnect after reconnect
      await client.reconnect({
        onStateChange: (state, info) => states.push({ state, info }),
        onMessage: (text, transport) => messages.push({ text, transport }),
      });
      await client.disconnect();
      assert.equal(states.at(-1).state, 'disconnected');
      assert.equal(states.at(-1).info.unexpectedDisconnect, false);
    } finally {
      if (prevWindowDesc) {
        Object.defineProperty(globalThis, 'window', prevWindowDesc);
      } else {
        delete globalThis.window;
      }
      if (prevNavDesc) {
        Object.defineProperty(globalThis, 'navigator', prevNavDesc);
      } else {
        delete globalThis.navigator;
      }
    }
  });
});
