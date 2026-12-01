import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded font-medium text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:opacity-90 active:opacity-80 shadow-xs',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70',
        outline: 'border border-border bg-card text-foreground hover:bg-muted active:bg-muted/80',
        ghost: 'bg-transparent text-foreground hover:bg-muted active:bg-muted/80',
        destructive: 'bg-destructive text-destructive-foreground hover:opacity-90 active:opacity-80',
        urgent: 'bg-urgent text-urgent-foreground hover:opacity-90 active:opacity-80 shadow-xs',
        'urgent-outline': 'border border-urgent/45 bg-card text-urgent-text hover:bg-urgent/10',
        success: 'bg-success text-success-foreground hover:opacity-90 active:opacity-80',
        muted: 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground',
      },
      size: {
        sm: 'h-9 px-3 text-xs rounded-sm',
        md: 'h-10 px-4',
        lg: 'h-11 px-5 text-base',
        xl: 'h-12 px-6 text-base',
        touch: 'min-h-[44px] px-4 py-2 text-sm',
        icon: 'h-10 w-10',
        'icon-sm': 'h-9 w-9',
        'icon-touch': 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
