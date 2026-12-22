import { cn } from '../../lib/utils';
import type { FingerSensors } from '../../types';

interface HandPostureSvgProps {
  fingerFlex?: FingerSensors;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  showLabels?: boolean;
  className?: string;
}

const NEUTRAL_FLEX: FingerSensors = {
  thumb: 0,
  index: 0,
  middle: 0,
  ring: 0,
  pinky: 0,
};

const FINGER_CONFIG = [
  { key: 'index', short: 'I', label: 'Index', x: 34, baseY: 56, maxLen: 42 },
  { key: 'middle', short: 'M', label: 'Middle', x: 52, baseY: 53, maxLen: 46 },
  { key: 'ring', short: 'R', label: 'Ring', x: 70, baseY: 56, maxLen: 42 },
  { key: 'pinky', short: 'L', label: 'Little', x: 88, baseY: 63, maxLen: 34 },
] as const;

/**
 * Schematic 5-finger hand silhouette driven strictly by normalized 0..100 flex percentages.
 * Uses CSS variables only so it adapts cleanly across light and dark themes.
 */
export function HandPostureSvg({
  fingerFlex,
  size = 'md',
  active = false,
  showLabels = false,
  className,
}: HandPostureSvgProps) {
  const flex = fingerFlex ?? NEUTRAL_FLEX;
  const hasTelemetry = Boolean(fingerFlex);

  const dims =
    size === 'sm'
      ? 'h-16 w-14'
      : size === 'lg'
        ? 'h-40 w-36'
        : 'h-24 w-20';

  const thumbBend = Math.max(0, Math.min(100, flex.thumb));
  // Thumb rotates inward across palm as bend rises (0 -> -34deg open, 100 -> 26deg tucked)
  const thumbAngle = -34 + (thumbBend / 100) * 60;
  const thumbIsBent = thumbBend >= 45;

  return (
    <svg
      viewBox="0 0 120 130"
      fill="none"
      aria-hidden="true"
      className={cn(dims, 'shrink-0 select-none', className)}
    >
      {/* Palm core */}
      <rect
        x="27"
        y="55"
        width="68"
        height="52"
        rx="16"
        fill="hsl(var(--muted))"
        stroke={active ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
        strokeWidth="2"
        className="transition-colors duration-200"
      />

      {/* Wrist cuff hint */}
      <rect
        x="40"
        y="109"
        width="42"
        height="11"
        rx="4"
        fill="hsl(var(--secondary))"
        stroke="hsl(var(--border))"
        strokeWidth="1.5"
      />

      {/* Articulated four main fingers */}
      {FINGER_CONFIG.map(f => {
        const bend = Math.max(0, Math.min(100, flex[f.key]));
        const visibleHeight = Math.max(12, f.maxLen * (1 - (bend / 100) * 0.68));
        const topY = f.baseY - visibleHeight;
        const isBent = bend >= 45;

        return (
          <g key={f.key}>
            {/* Ghost extended guide rail */}
            <rect
              x={f.x - 5}
              y={f.baseY - f.maxLen}
              width="10"
              height={f.maxLen}
              rx="5"
              fill="hsl(var(--background))"
              stroke="hsl(var(--border))"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            {/* Dynamic finger segment reflecting current bend */}
            <rect
              x={f.x - 5}
              y={topY}
              width="10"
              height={visibleHeight}
              rx="5"
              fill={
                !hasTelemetry
                  ? 'hsl(var(--secondary))'
                  : isBent
                    ? 'hsl(var(--primary))'
                    : 'hsl(var(--card))'
              }
              stroke={
                !hasTelemetry
                  ? 'hsl(var(--border))'
                  : isBent
                    ? 'hsl(var(--primary))'
                    : 'hsl(var(--input))'
              }
              strokeWidth="1.8"
              className="transition-all duration-200 ease-out"
            />
            {/* Knuckle fold line when bent */}
            {hasTelemetry && isBent && (
              <line
                x1={f.x - 3}
                y1={topY + 6}
                x2={f.x + 3}
                y2={topY + 6}
                stroke="hsl(var(--primary-foreground))"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
            {showLabels && (
              <text
                x={f.x}
                y="76"
                textAnchor="middle"
                fill="hsl(var(--muted-foreground))"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="600"
              >
                {f.short}
              </text>
            )}
          </g>
        );
      })}

      {/* Articulated thumb */}
      <g
        transform={`rotate(${thumbAngle.toFixed(1)} 28 84)`}
        className="transition-transform duration-200 ease-out"
      >
        <rect
          x="19"
          y="53"
          width="11"
          height="33"
          rx="5.5"
          fill={
            !hasTelemetry
              ? 'hsl(var(--secondary))'
              : thumbIsBent
                ? 'hsl(var(--primary))'
                : 'hsl(var(--card))'
          }
          stroke={
            !hasTelemetry
              ? 'hsl(var(--border))'
              : thumbIsBent
                ? 'hsl(var(--primary))'
                : 'hsl(var(--input))'
          }
          strokeWidth="1.8"
          className="transition-colors duration-200 ease-out"
        />
      </g>
      {showLabels && (
        <text
          x="21"
          y="97"
          textAnchor="middle"
          fill="hsl(var(--muted-foreground))"
          fontSize="8.5"
          fontFamily="monospace"
          fontWeight="600"
        >
          T
        </text>
      )}
    </svg>
  );
}
