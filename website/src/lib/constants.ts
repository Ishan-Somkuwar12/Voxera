import type { HardwareSupportTier } from '../types';

export interface GestureDefinition {
  id: string;
  label: string;
  description: string;
  category:
    | 'Urgent'
    | 'Greeting'
    | 'Response'
    | 'Polite'
    | 'Basic Needs'
    | 'Action'
    | 'Affirmative'
    | 'Negative'
    | 'Emotion';
  hardwareSupport: HardwareSupportTier;
  singleGloveNote?: string;
  fingerFlex: {
    thumb: number;
    index: number;
    middle: number;
    ring: number;
    pinky: number;
  };
}

// Prioritized: urgent assistance, core greetings/responses, basic needs, then secondary phrases.
// Flex-sensor only architecture. Physical calibration is pending future milestones.
export const SUPPORTED_GESTURES: GestureDefinition[] = [
  {
    id: 'i-need-help',
    label: 'I Need Help',
    description: 'Thumb extended straight upward while index through pinky are curled.',
    category: 'Urgent',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Flex-sensor candidate (distinct low thumb bend, high 4-finger bend).',
    fingerFlex: { thumb: 10, index: 88, middle: 90, ring: 92, pinky: 90 },
  },
  {
    id: 'hello',
    label: 'Hello',
    description: 'Open palm with all five fingers extended straight.',
    category: 'Greeting',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Flex-sensor candidate (low bend across all 5 fingers).',
    fingerFlex: { thumb: 12, index: 15, middle: 10, ring: 14, pinky: 12 },
  },
  {
    id: 'thank-you',
    label: 'Thank You',
    description: 'Flat open hand with four fingers extended and thumb slightly relaxed.',
    category: 'Polite',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Flex-sensor candidate (shares low bend profile with open-palm poses).',
    fingerFlex: { thumb: 24, index: 16, middle: 14, ring: 16, pinky: 18 },
  },
  {
    id: 'yes',
    label: 'Yes',
    description: 'Closed fist with all five fingers flexed inward.',
    category: 'Response',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Flex-sensor candidate (high bend across all 5 fingers).',
    fingerFlex: { thumb: 85, index: 92, middle: 94, ring: 90, pinky: 88 },
  },
  {
    id: 'no',
    label: 'No',
    description: 'Index and middle fingers bent toward thumb while ring and pinky remain extended.',
    category: 'Response',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Flex-sensor candidate (thumb/index/middle bend vs relaxed ring/pinky).',
    fingerFlex: { thumb: 65, index: 80, middle: 82, ring: 15, pinky: 12 },
  },
  {
    id: 'water',
    label: 'Water',
    description: 'Index, middle, and ring fingers extended (W-pose) with thumb and pinky bent.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Flex-only pose feasible; requires calibration thresholds.',
    fingerFlex: { thumb: 70, index: 15, middle: 12, ring: 16, pinky: 85 },
  },
  {
    id: 'food',
    label: 'Food',
    description: 'All fingertips pinched together at mid-to-high bend.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Flex-only pose; may overlap with closed-fist readings.',
    fingerFlex: { thumb: 75, index: 78, middle: 80, ring: 82, pinky: 80 },
  },
  {
    id: 'stop',
    label: 'Stop',
    description: 'Flat open palm with fingers pressed straight together.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Flex-only overlap with Hello (no orientation sensor).',
    fingerFlex: { thumb: 15, index: 12, middle: 10, ring: 12, pinky: 15 },
  },
  {
    id: 'please',
    label: 'Please',
    description: 'Flat open hand with slight thumb curl.',
    category: 'Polite',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Motion normally used in signing is not captured by flex sensors alone.',
    fingerFlex: { thumb: 30, index: 18, middle: 18, ring: 20, pinky: 22 },
  },
  {
    id: 'sorry',
    label: 'Sorry',
    description: 'Loose fist posture across all five fingers.',
    category: 'Polite',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Flex-only overlap with Yes (no motion sensor).',
    fingerFlex: { thumb: 78, index: 82, middle: 85, ring: 80, pinky: 78 },
  },
  {
    id: 'hot',
    label: 'Hot',
    description: 'Half-curved claw handshape across all five fingers.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Mid-range flex across all 5 sensors.',
    fingerFlex: { thumb: 45, index: 48, middle: 50, ring: 52, pinky: 55 },
  },
  {
    id: 'good',
    label: 'Good',
    description: 'Relaxed flat handshape with slight uniform curl.',
    category: 'Affirmative',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Overlaps with Thank You / Hello under flex-only sensing.',
    fingerFlex: { thumb: 18, index: 15, middle: 15, ring: 18, pinky: 18 },
  },
  {
    id: 'bad',
    label: 'Bad',
    description: 'Slightly cupped hand posture.',
    category: 'Negative',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Normally relies on palm flip orientation, outside single-glove flex sensing.',
    fingerFlex: { thumb: 30, index: 22, middle: 20, ring: 25, pinky: 28 },
  },
  {
    id: 'go',
    label: 'Go',
    description: 'Index finger extended while thumb, middle, ring, and pinky remain curled.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Distinct single-finger extension on flex sensors.',
    fingerFlex: { thumb: 60, index: 10, middle: 85, ring: 90, pinky: 90 },
  },
  {
    id: 'come',
    label: 'Come',
    description: 'Index finger half-bent while remaining fingers stay curled.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Relies on dynamic index bend pulse.',
    fingerFlex: { thumb: 55, index: 38, middle: 88, ring: 90, pinky: 92 },
  },
  {
    id: 'more',
    label: 'More',
    description: 'Pinched fingertips posture (single-glove adaptation of two-hand tap).',
    category: 'Basic Needs',
    hardwareSupport: 'planned',
    singleGloveNote: 'Traditional sign uses two hands; single-glove variant unvalidated.',
    fingerFlex: { thumb: 70, index: 72, middle: 75, ring: 75, pinky: 75 },
  },
  {
    id: 'cold',
    label: 'Cold',
    description: 'Tightly clenched fist posture.',
    category: 'Basic Needs',
    hardwareSupport: 'planned',
    singleGloveNote: 'Traditional sign uses both arms/motion; indistinguishable from Yes via flex alone.',
    fingerFlex: { thumb: 88, index: 92, middle: 94, ring: 95, pinky: 92 },
  },
  {
    id: 'happy',
    label: 'Happy',
    description: 'Open palm handshape.',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Requires chest motion & expression; cannot be isolated by flex sensors alone.',
    fingerFlex: { thumb: 15, index: 12, middle: 12, ring: 14, pinky: 15 },
  },
  {
    id: 'sad',
    label: 'Sad',
    description: 'Slightly relaxed open fingers.',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Requires downward hand/facial context; unvalidated for flex-only glove.',
    fingerFlex: { thumb: 30, index: 28, middle: 28, ring: 30, pinky: 32 },
  },
  {
    id: 'love',
    label: 'Love',
    description: 'Cross-chest fist gesture (requires two hands/arms in standard signing).',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Two-handed sign — not distinguishable with a single flex-sensor glove.',
    fingerFlex: { thumb: 80, index: 85, middle: 88, ring: 88, pinky: 85 },
  },
];

// Manual quick phrases usable in Communication Mode without wearing the glove
export const QUICK_PHRASES = [
  { id: 'i-need-help', label: 'I Need Help', urgent: true },
  { id: 'hello', label: 'Hello', urgent: false },
  { id: 'thank-you', label: 'Thank You', urgent: false },
  { id: 'yes', label: 'Yes', urgent: false },
  { id: 'no', label: 'No', urgent: false },
  { id: 'please', label: 'Please', urgent: false },
  { id: 'water', label: 'Water', urgent: false },
  { id: 'stop', label: 'Stop', urgent: false },
] as const;

// Simulated diagnostic presets (used in Demo Mode — values are simulated, not measured)
export const DEMO_GESTURES = [
  { id: 'hello', label: 'Hello', simulatedConfidence: 0.98, simulatedLatencyMs: 24, hotkey: '1' },
  { id: 'thank-you', label: 'Thank You', simulatedConfidence: 0.96, simulatedLatencyMs: 28, hotkey: '2' },
  { id: 'yes', label: 'Yes', simulatedConfidence: 0.99, simulatedLatencyMs: 18, hotkey: '3' },
  { id: 'no', label: 'No', simulatedConfidence: 0.97, simulatedLatencyMs: 22, hotkey: '4' },
  { id: 'i-need-help', label: 'I Need Help', simulatedConfidence: 0.95, simulatedLatencyMs: 31, hotkey: '5' },
] as const;

// Simulated hardware-protocol presets mirroring ESP32 G:0..G:5 finger calibration
export const BLE_DEMO_GESTURES = [
  {
    code: 'G:1',
    label: 'CALL THE POLICE',
    note: 'Thumb bent',
    fingerFlex: { thumb: 96, index: 4, middle: 2, ring: 5, pinky: 3 },
  },
  {
    code: 'G:2',
    label: 'NEED HELP',
    note: 'Index bent',
    fingerFlex: { thumb: 18, index: 95, middle: 4, ring: 6, pinky: 4 },
  },
  {
    code: 'G:3',
    label: 'I AM MUTE',
    note: 'Middle bent',
    fingerFlex: { thumb: 12, index: 3, middle: 96, ring: 8, pinky: 2 },
  },
  {
    code: 'G:4',
    label: 'NEED WATER',
    note: 'Ring bent',
    fingerFlex: { thumb: 8, index: 3, middle: 4, ring: 95, pinky: 5 },
  },
  {
    code: 'G:5',
    label: 'THANK YOU',
    note: 'Little bent',
    fingerFlex: { thumb: 7, index: 2, middle: 5, ring: 12, pinky: 96 },
  },
] as const;

export const LANGUAGE_OPTIONS = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'es-ES', label: 'Spanish (Español)' },
  { value: 'fr-FR', label: 'French (Français)' },
  { value: 'de-DE', label: 'German (Deutsch)' },
  { value: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { value: 'ja-JP', label: 'Japanese (日本語)' },
  { value: 'zh-CN', label: 'Chinese (Simplified 简体)' },
  { value: 'ar-SA', label: 'Arabic (العربية)' },
  { value: 'pt-BR', label: 'Portuguese (Brasil)' },
] as const;
