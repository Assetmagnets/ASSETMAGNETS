import { forwardRef } from 'react';
import { cn } from '../../utils';
import type { ButtonProps } from '../../types';

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    children, 
    variant = 'primary', 
    size = 'md', 
    disabled = false, 
    loading = false, 
    onClick, 
    type = 'button', 
    className, 
    ...props 
  }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold font-heading tracking-wide transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';
    
    const variants = {
      primary: 'bg-brand-700 text-white hover:bg-brand-800 focus:ring-brand shadow-sm hover:shadow-brand-sm transform hover:-translate-y-0.5 active:translate-y-0',
      secondary: 'bg-charcoal-dark text-white hover:bg-charcoal focus:ring-charcoal shadow-sm hover:shadow-md transform hover:-translate-y-0.5 active:translate-y-0',
      outline: 'border border-warm-border dark:border-gray-700 bg-white dark:bg-charcoal-dark text-charcoal dark:text-white hover:border-brand hover:text-brand dark:hover:border-brand dark:hover:text-brand shadow-sm transition-colors',
      ghost: 'text-slateText dark:text-gray-300 hover:bg-warm-bg dark:hover:bg-charcoal hover:text-charcoal dark:hover:text-white focus:ring-brand',
    };
    
    const sizes = {
      sm: 'px-3.5 py-1.5 text-xs rounded-lg',
      md: 'px-5 py-2.5 text-sm rounded-xl',
      lg: 'px-7 py-3.5 text-base rounded-xl',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={onClick}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2.5 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
