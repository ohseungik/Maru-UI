import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { getInitials } from './getInitials';
import styles from './Avatar.module.css';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Who is shown. Used as the accessible name and for the initials. */
  name: string;
  /** Address of the picture. Without it, or if it does not load, the initials are shown. */
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  /**
   * Hides the avatar from assistive tech. For when the name is written next to it, so it is not
   * read twice.
   */
  decorative?: boolean;
}

/** A person's picture, falling back to their initials. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size = 'md', decorative = false, className, ...rest },
  ref,
) {
  // Remember which address failed, so a new `src` gets its own chance.
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = useRef<HTMLImageElement>(null);
  const showImage = Boolean(src) && src !== failedSrc;

  // A server-rendered image can fail before React is listening for it.
  useEffect(() => {
    const element = image.current;
    if (element?.complete && element.naturalWidth === 0) setFailedSrc(src);
  }, [src]);

  return (
    <span
      {...rest}
      ref={ref}
      className={cx(styles.root, className)}
      data-size={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {showImage ? (
        <img
          ref={image}
          className={styles.image}
          src={src}
          alt=""
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
});
