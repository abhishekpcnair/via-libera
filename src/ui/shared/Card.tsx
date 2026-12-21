import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

export type CardTone = 'plain' | 'check' | 'help';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** plain = --panel; check = --giallo-w ("check this"); help = --blu-w. */
  tone?: CardTone;
  as?: 'section' | 'div' | 'article' | 'aside';
}

export function Card({ tone = 'plain', as: Tag = 'section', className, ...rest }: CardProps) {
  const cls = [styles.card, styles[tone], className ?? ''].filter(Boolean).join(' ');
  return <Tag className={cls} {...rest} />;
}
