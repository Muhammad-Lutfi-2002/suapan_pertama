import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 select-none rounded-pill font-semibold',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-soft',
    'active:scale-[0.97] active:duration-75 motion-reduce:transition-none motion-reduce:active:scale-100',
    'disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none',
    'aria-disabled:pointer-events-none aria-disabled:opacity-50',
    '[&_svg]:shrink-0',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-primary text-white shadow-cta hover:bg-primary-hover active:bg-primary-hover',
        secondary:
          'bg-surface text-ink border border-line-strong hover:border-primary hover:text-primary hover:bg-primary-soft/50 active:bg-primary-soft',
        soft: 'bg-primary-soft text-primary hover:bg-rose-soft active:bg-rose-soft',
        ghost: 'bg-transparent text-ink hover:bg-tint active:bg-sunken',
        danger: 'bg-brick text-white shadow-sm hover:brightness-95 active:brightness-90',
        marketplace:
          'bg-surface text-ink border border-line hover:border-terracotta hover:text-terracotta active:bg-terracotta-soft',
        link: 'bg-transparent text-primary underline-offset-4 hover:underline h-auto min-h-0 px-0',
      },
      size: {
        // 44px adalah target sentuh minimum; 48px untuk aksi utama di ponsel.
        sm: 'min-h-11 px-4 text-[0.8125rem]',
        md: 'min-h-12 px-5 text-sm sm:min-h-11',
        lg: 'min-h-13 px-6 text-base',
        icon: 'h-11 w-11 min-h-11 p-0',
        'icon-sm': 'h-11 w-11 min-h-11 p-0 sm:h-9 sm:w-9 sm:min-h-0',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {
  loading?: boolean;
  /** Menampilkan umpan balik sukses sesaat (ikon centang + hijau daun). */
  success?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    fullWidth,
    loading = false,
    success = false,
    disabled,
    children,
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-state={loading ? 'loading' : success ? 'success' : undefined}
      className={cn(
        buttonVariants({ variant, size, fullWidth }),
        success && 'bg-leaf text-white shadow-sm hover:bg-leaf-strong',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : success ? (
        <Check className="h-4 w-4 animate-pop" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
});

export interface ButtonLinkProps extends LinkProps, ButtonVariantProps {}

export function ButtonLink({ className, variant, size, fullWidth, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size, fullWidth }), className)} {...props} />;
}

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'>,
    Omit<ButtonVariantProps, 'fullWidth'> {
  label: string;
  loading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, variant = 'ghost', size = 'icon', label, children, type = 'button', loading, disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : children}
    </button>
  );
});
