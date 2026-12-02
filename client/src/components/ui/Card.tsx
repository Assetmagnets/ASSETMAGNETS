import { forwardRef } from 'react';
import { cn } from '../../utils';
import type { CardProps } from '../../types';

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, hover = false, glass = false, ...props }, ref) => {
    const baseStyles = 'rounded-2xl border transition-all duration-300';
    
    const variants = {
      default: 'bg-white border-warm-border shadow-card text-charcoal',
      glass: 'bg-white/95 backdrop-blur-md border-warm-border shadow-soft text-charcoal',
    };
    
    const hoverStyles = hover ? 'hover:-translate-y-1 hover:border-brand/50 hover:shadow-brand-sm cursor-pointer' : '';

    return (
      <div
        ref={ref}
        className={cn(
          baseStyles,
          glass ? variants.glass : variants.default,
          hoverStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
