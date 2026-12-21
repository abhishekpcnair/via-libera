import { forwardRef, type ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'filled' | 'outlined' | 'text' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** One filled button per screen (UI-SPEC section 4). */
  variant?: ButtonVariant;
  /** Full column width. */
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'outlined', block = false, className, type = 'button', ...rest },
  ref,
) {
  const cls = [styles.btn, styles[variant], block ? styles.block : '', className ?? ''].filter(Boolean).join(' ');
  return <button ref={ref} type={type} className={cls} {...rest} />;
});
