import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-primary/30 bg-primary/10 text-primary-text',
        solid: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        outline: 'border-border bg-transparent text-muted-foreground',
        muted: 'border-border/80 bg-muted text-muted-foreground',
        destructive: 'border-urgent/45 bg-urgent/10 text-urgent-text',
        urgent: 'border-transparent bg-urgent text-urgent-foreground',
        success: 'border-success/45 bg-success/10 text-success',
        warning: 'border-warning/55 bg-warning/12 text-warning-foreground',
        info: 'border-info/45 bg-info/12 text-info-text',
        manual: 'border-primary/30 bg-primary/10 text-primary-text',
        bleTest: 'border-info/45 bg-info/12 text-info-text',
        simulated: 'border-dashed border-info/55 bg-info/10 text-info-text',
        live: 'border-success/45 bg-success/10 text-success',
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
