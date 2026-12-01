export interface GestureDefinition {
  id: string;
  label: string;
  description: string;
  category: 'Greeting' | 'Polite' | 'Response' | 'Urgent' | 'Affirmative' | 'Negative' | 'Basic Needs' | 'Action' | 'Emotion';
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

export const SUPPORTED_GESTURES: GestureDefinition[] = [
  {
    id: 'hello',
    label: 'Hello',
    description: 'Open palm facing outward with gentle wave motion',
    category: 'Greeting',
    fingerFlex: { thumb: 12, index: 15, middle: 10, ring: 14, pinky: 12 },
    imu: { pitch: 14, roll: -8, yaw: 3 }
  },
  {
    id: 'thank-you',
    label: 'Thank You',
    description: 'Flat hand touching chin, extending smoothly forward',
    category: 'Polite',
    fingerFlex: { thumb: 20, index: 18, middle: 16, ring: 18, pinky: 20 },
    imu: { pitch: -22, roll: 5, yaw: 0 }
  },
  {
    id: 'yes',
    label: 'Yes',
    description: 'Closed fist bobbing up and down mimicking a head nod',
    category: 'Response',
    fingerFlex: { thumb: 85, index: 92, middle: 94, ring: 90, pinky: 88 },
    imu: { pitch: 35, roll: -2, yaw: 1 }
  },
  {
    id: 'no',
    label: 'No',
    description: 'Index and middle fingers snapping closed onto the thumb',
    category: 'Response',
    fingerFlex: { thumb: 65, index: 80, middle: 82, ring: 15, pinky: 12 },
    imu: { pitch: 5, roll: -18, yaw: 12 }
  },
  {
    id: 'i-need-help',
    label: 'I Need Help',
    description: 'Thumbs-up fist rested on supporting flat hand, lifted together',
    category: 'Urgent',
    fingerFlex: { thumb: 10, index: 88, middle: 90, ring: 92, pinky: 90 },
    imu: { pitch: 28, roll: 0, yaw: -4 }
  },
  {
    id: 'please',
    label: 'Please',
    description: 'Flat hand moving in clockwise circles over upper chest',
    category: 'Polite',
    fingerFlex: { thumb: 25, index: 18, middle: 18, ring: 20, pinky: 22 },
    imu: { pitch: -10, roll: 45, yaw: 25 }
  },
  {
    id: 'sorry',
    label: 'Sorry',
    description: 'Loose fist rubbing circular motion over upper chest',
    category: 'Polite',
    fingerFlex: { thumb: 78, index: 82, middle: 85, ring: 80, pinky: 78 },
    imu: { pitch: -8, roll: 40, yaw: 20 }
  },
  {
    id: 'good',
    label: 'Good',
    description: 'Flat hand moving from chin down toward resting palm',
    category: 'Affirmative',
    fingerFlex: { thumb: 18, index: 15, middle: 15, ring: 18, pinky: 18 },
    imu: { pitch: -15, roll: 10, yaw: -2 }
  },
  {
    id: 'bad',
    label: 'Bad',
    description: 'Flat hand starts at chin and flips palm-downward',
    category: 'Negative',
    fingerFlex: { thumb: 30, index: 22, middle: 20, ring: 25, pinky: 28 },
    imu: { pitch: -40, roll: -60, yaw: 15 }
  },
  {
    id: 'water',
    label: 'Water',
    description: 'W-handshape (index, middle, ring extended) tapping chin twice',
    category: 'Basic Needs',
    fingerFlex: { thumb: 70, index: 15, middle: 12, ring: 16, pinky: 85 },
    imu: { pitch: 18, roll: -12, yaw: 6 }
  },
  {
    id: 'food',
    label: 'Food',
    description: 'All fingertips pinched together, tapping mouth gently',
    category: 'Basic Needs',
    fingerFlex: { thumb: 75, index: 78, middle: 80, ring: 82, pinky: 80 },
    imu: { pitch: 25, roll: 12, yaw: 8 }
  },
  {
    id: 'more',
    label: 'More',
    description: 'Both pinched hands repeatedly tapping fingertips together',
    category: 'Basic Needs',
    fingerFlex: { thumb: 70, index: 72, middle: 75, ring: 75, pinky: 75 },
    imu: { pitch: 0, roll: 30, yaw: -15 }
  },
  {
    id: 'stop',
    label: 'Stop',
    description: 'Open hand slicing firmly edge-down into the palm of other hand',
    category: 'Action',
    fingerFlex: { thumb: 15, index: 12, middle: 10, ring: 12, pinky: 15 },
    imu: { pitch: -30, roll: 85, yaw: 0 }
  },
  {
    id: 'go',
    label: 'Go',
    description: 'Index fingers pointing straight forward and rolling outward',
    category: 'Action',
    fingerFlex: { thumb: 60, index: 10, middle: 85, ring: 90, pinky: 90 },
    imu: { pitch: 10, roll: -15, yaw: 45 }
  },
  {
    id: 'come',
    label: 'Come',
    description: 'Extended index finger curling repeatedly toward the body',
    category: 'Action',
    fingerFlex: { thumb: 55, index: 35, middle: 88, ring: 90, pinky: 92 },
    imu: { pitch: -10, roll: 15, yaw: -30 }
  },
  {
    id: 'love',
    label: 'Love',
    description: 'Both arms crossed over chest with closed fists hugging',
    category: 'Emotion',
    fingerFlex: { thumb: 80, index: 85, middle: 88, ring: 88, pinky: 85 },
    imu: { pitch: -5, roll: 70, yaw: -60 }
  },
  {
    id: 'happy',
    label: 'Happy',
    description: 'Flat open hands brushing upward against chest with smiles',
    category: 'Emotion',
    fingerFlex: { thumb: 15, index: 12, middle: 12, ring: 14, pinky: 15 },
    imu: { pitch: 20, roll: 25, yaw: 10 }
  },
  {
    id: 'sad',
    label: 'Sad',
    description: 'Open hands drooping downward slowly in front of face',
    category: 'Emotion',
    fingerFlex: { thumb: 30, index: 28, middle: 28, ring: 30, pinky: 32 },
    imu: { pitch: -45, roll: 0, yaw: 0 }
  },
  {
    id: 'hot',
    label: 'Hot',
    description: 'Curved claw hand flicking away from mouth as if blowing heat',
    category: 'Basic Needs',
    fingerFlex: { thumb: 45, index: 48, middle: 50, ring: 52, pinky: 55 },
    imu: { pitch: -15, roll: -45, yaw: 30 }
  },
  {
    id: 'cold',
    label: 'Cold',
    description: 'Closed fists shivering and shaking near shoulders',
    category: 'Basic Needs',
    fingerFlex: { thumb: 88, index: 92, middle: 94, ring: 95, pinky: 92 },
    imu: { pitch: 10, roll: 20, yaw: -20 }
  },
];

export const DEMO_GESTURES = [
  { id: 'hello', label: 'Hello', confidence: 0.98, latencyMs: 24, hotkey: '1' },
  { id: 'thank-you', label: 'Thank You', confidence: 0.96, latencyMs: 28, hotkey: '2' },
  { id: 'yes', label: 'Yes', confidence: 0.99, latencyMs: 18, hotkey: '3' },
  { id: 'no', label: 'No', confidence: 0.97, latencyMs: 22, hotkey: '4' },
  { id: 'i-need-help', label: 'I Need Help', confidence: 0.95, latencyMs: 31, hotkey: '5' },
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
