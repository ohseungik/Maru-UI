import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Card.module.css';

export type CardSectionProps = HTMLAttributes<HTMLDivElement>;

/** The top of a `Card`: usually its heading. */
export const CardHeader = forwardRef<HTMLDivElement, CardSectionProps>(function CardHeader(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx(styles.header, className)} />;
});

/** The main content of a `Card`. */
export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(function CardBody(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx(styles.body, className)} />;
});

/** The bottom of a `Card`: usually its actions. */
export const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(function CardFooter(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx(styles.footer, className)} />;
});
