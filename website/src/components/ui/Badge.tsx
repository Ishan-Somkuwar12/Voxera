import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary/10 text-primary-text',
        solid: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'border-border bg-transparent text-muted-foreground',
        muted: 'border-transparent bg-muted text-muted-foreground',
        destructive: 'border-urgent/30 bg-urgent/10 text-urgent-text',
        urgent: 'border-transparent bg-urgent text-urgent-foreground',
        success: 'border-success/25 bg-success/10 text-success',
        warning: 'border-warning/35 bg-warning/10 text-warning-foreground',
        manual: 'border-transparent bg-primary/10 text-primary-text',
        bleTest: 'border-primary/40 bg-accent text-primary-text',
        simulated: 'border-dashed border-warning/45 bg-warning/10 text-warning-foreground',
        live: 'border-success/30 bg-success/10 text-success',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
