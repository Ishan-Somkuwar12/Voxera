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
  imu: {
    pitch: number;
    roll: number;
    yaw: number;
  };
}

// Prioritized: urgent assistance, core greetings/responses, basic needs, then secondary phrases.
// None are physically calibrated on ESP32 hardware until Phase 3 testing.
export const SUPPORTED_GESTURES: GestureDefinition[] = [
  {
    id: 'i-need-help',
    label: 'I Need Help',
    description: 'Thumb extended upward with remaining fingers curled into a fist, raised firmly.',
    category: 'Urgent',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Single-glove candidate (flex + upward IMU pitch).',
    fingerFlex: { thumb: 10, index: 88, middle: 90, ring: 92, pinky: 90 },
    imu: { pitch: 28, roll: 0, yaw: -4 },
  },
  {
    id: 'hello',
    label: 'Hello',
    description: 'Open palm with all five fingers extended and a gentle side-to-side wrist wave.',
    category: 'Greeting',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Single-glove candidate (low flex + wrist roll/yaw oscillation).',
    fingerFlex: { thumb: 12, index: 15, middle: 10, ring: 14, pinky: 12 },
    imu: { pitch: 14, roll: -8, yaw: 3 },
  },
  {
    id: 'thank-you',
    label: 'Thank You',
    description: 'Flat open hand extending smoothly forward and slightly downward from upper chest/chin height.',
    category: 'Polite',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Single-glove candidate (open palm + forward pitch sweep).',
    fingerFlex: { thumb: 20, index: 18, middle: 16, ring: 18, pinky: 20 },
    imu: { pitch: -22, roll: 5, yaw: 0 },
  },
  {
    id: 'yes',
    label: 'Yes',
    description: 'Closed fist bobbing upward and downward from the wrist.',
    category: 'Response',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Single-glove candidate (high flex across all fingers + pitch nod).',
    fingerFlex: { thumb: 85, index: 92, middle: 94, ring: 90, pinky: 88 },
    imu: { pitch: 35, roll: -2, yaw: 1 },
  },
  {
    id: 'no',
    label: 'No',
    description: 'Index and middle fingers bent toward thumb while ring and pinky remain relaxed.',
    category: 'Response',
    hardwareSupport: 'primary-target',
    singleGloveNote: 'Single-glove candidate (thumb/index/middle flex distinction).',
    fingerFlex: { thumb: 65, index: 80, middle: 82, ring: 15, pinky: 12 },
    imu: { pitch: 5, roll: -18, yaw: 12 },
  },
  {
    id: 'water',
    label: 'Water',
    description: 'Index, middle, and ring fingers extended (W-pose) with thumb and pinky bent.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Single-hand pose feasible; requires Phase 3 threshold tuning.',
    fingerFlex: { thumb: 70, index: 15, middle: 12, ring: 16, pinky: 85 },
    imu: { pitch: 18, roll: -12, yaw: 6 },
  },
  {
    id: 'food',
    label: 'Food',
    description: 'All fingertips pinched together with a gentle repeated wrist tilt.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Single-hand pose; may overlap with closed-fist flex readings.',
    fingerFlex: { thumb: 75, index: 78, middle: 80, ring: 82, pinky: 80 },
    imu: { pitch: 25, roll: 12, yaw: 8 },
  },
  {
    id: 'stop',
    label: 'Stop',
    description: 'Flat open palm held upright facing forward with firm wrist lock.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Adapted to single-glove pose (replaces two-hand chop).',
    fingerFlex: { thumb: 15, index: 12, middle: 10, ring: 12, pinky: 15 },
    imu: { pitch: -30, roll: 85, yaw: 0 },
  },
  {
    id: 'please',
    label: 'Please',
    description: 'Flat open hand tracing a slow circular motion.',
    category: 'Polite',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Circular IMU trajectory needs Phase 3 motion filtering.',
    fingerFlex: { thumb: 25, index: 18, middle: 18, ring: 20, pinky: 22 },
    imu: { pitch: -10, roll: 45, yaw: 25 },
  },
  {
    id: 'sorry',
    label: 'Sorry',
    description: 'Closed fist rotating slowly in a small circle.',
    category: 'Polite',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Requires IMU rotation distinction from Yes.',
    fingerFlex: { thumb: 78, index: 82, middle: 85, ring: 80, pinky: 78 },
    imu: { pitch: -8, roll: 40, yaw: 20 },
  },
  {
    id: 'hot',
    label: 'Hot',
    description: 'Half-curved fingers flicking outward from a closed wrist.',
    category: 'Basic Needs',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Mid-range flex + quick pitch/roll snap.',
    fingerFlex: { thumb: 45, index: 48, middle: 50, ring: 52, pinky: 55 },
    imu: { pitch: -15, roll: -45, yaw: 30 },
  },
  {
    id: 'good',
    label: 'Good',
    description: 'Flat open hand tilting smoothly forward and downward.',
    category: 'Affirmative',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Single-hand motion; overlaps slightly with Thank You.',
    fingerFlex: { thumb: 18, index: 15, middle: 15, ring: 18, pinky: 18 },
    imu: { pitch: -15, roll: 10, yaw: -2 },
  },
  {
    id: 'bad',
    label: 'Bad',
    description: 'Open hand rotating sharply palm-downward via wrist flip.',
    category: 'Negative',
    hardwareSupport: 'experimental',
    singleGloveNote: 'High negative roll flip on MPU6050.',
    fingerFlex: { thumb: 30, index: 22, middle: 20, ring: 25, pinky: 28 },
    imu: { pitch: -40, roll: -60, yaw: 15 },
  },
  {
    id: 'go',
    label: 'Go',
    description: 'Index finger extended forward while middle, ring, and pinky remain curled.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Single-hand point adaptation.',
    fingerFlex: { thumb: 60, index: 10, middle: 85, ring: 90, pinky: 90 },
    imu: { pitch: 10, roll: -15, yaw: 45 },
  },
  {
    id: 'come',
    label: 'Come',
    description: 'Index finger beckoning inward from extended to half-bent.',
    category: 'Action',
    hardwareSupport: 'experimental',
    singleGloveNote: 'Dynamic index flex pulse.',
    fingerFlex: { thumb: 55, index: 35, middle: 88, ring: 90, pinky: 92 },
    imu: { pitch: -10, roll: 15, yaw: -30 },
  },
  {
    id: 'more',
    label: 'More',
    description: 'Pinched fingertips pulsing forward (single-glove adaptation of two-hand tap).',
    category: 'Basic Needs',
    hardwareSupport: 'planned',
    singleGloveNote: 'Traditional sign uses two hands; single-glove variant unvalidated.',
    fingerFlex: { thumb: 70, index: 72, middle: 75, ring: 75, pinky: 75 },
    imu: { pitch: 0, roll: 30, yaw: -15 },
  },
  {
    id: 'cold',
    label: 'Cold',
    description: 'Closed fist held with rapid side-to-side shaking vibration.',
    category: 'Basic Needs',
    hardwareSupport: 'planned',
    singleGloveNote: 'Traditional sign uses both arms; high-frequency IMU jitter unvalidated.',
    fingerFlex: { thumb: 88, index: 92, middle: 94, ring: 95, pinky: 92 },
    imu: { pitch: 10, roll: 20, yaw: -20 },
  },
  {
    id: 'happy',
    label: 'Happy',
    description: 'Open palm sweeping upward twice in gentle arcs.',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Uses single-hand upward sweep (no facial/chest sensor).',
    fingerFlex: { thumb: 15, index: 12, middle: 12, ring: 14, pinky: 15 },
    imu: { pitch: 20, roll: 25, yaw: 10 },
  },
  {
    id: 'sad',
    label: 'Sad',
    description: 'Relaxed open hand lowering slowly downward.',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Single-hand downward drift only; unvalidated.',
    fingerFlex: { thumb: 30, index: 28, middle: 28, ring: 30, pinky: 32 },
    imu: { pitch: -45, roll: 0, yaw: 0 },
  },
  {
    id: 'love',
    label: 'Love',
    description: 'Cross-chest fist gesture (requires two hands/arms in standard signing).',
    category: 'Emotion',
    hardwareSupport: 'planned',
    singleGloveNote: 'Two-handed sign — not reliably distinguishable with one glove.',
    fingerFlex: { thumb: 80, index: 85, middle: 88, ring: 88, pinky: 85 },
    imu: { pitch: -5, roll: 70, yaw: -60 },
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

// Simulated diagnostic presets (used only in Diagnostics Mode — values are simulated, not measured)
export const DEMO_GESTURES = [
  { id: 'hello', label: 'Hello', simulatedConfidence: 0.98, simulatedLatencyMs: 24, hotkey: '1' },
  { id: 'thank-you', label: 'Thank You', simulatedConfidence: 0.96, simulatedLatencyMs: 28, hotkey: '2' },
  { id: 'yes', label: 'Yes', simulatedConfidence: 0.99, simulatedLatencyMs: 18, hotkey: '3' },
  { id: 'no', label: 'No', simulatedConfidence: 0.97, simulatedLatencyMs: 22, hotkey: '4' },
  { id: 'i-need-help', label: 'I Need Help', simulatedConfidence: 0.95, simulatedLatencyMs: 31, hotkey: '5' },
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

export const ELEVENLABS_PRESET_VOICES = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Calm & Natural)' },
  { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi (Empathetic & Clear)' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (Warm Assistive)' },
  { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni (Smooth & Crisp)' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (Youthful & Expressive)' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh (Resonant & Friendly)' },
] as const;
