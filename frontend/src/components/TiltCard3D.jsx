import { useRef } from 'react';

/**
 * Interactive 3D perspective card that tracks pointer coordinates to apply
 * subtle 3D tilt, elevation, and specular cursor sheen.
 */
export function TiltCard3D({
  as: Component = 'div',
  children,
  className = '',
  style = {},
  maxTilt = 5.5,
  disabled = false,
  ...rest
}) {
  const cardRef = useRef(null);

  const canTilt = () => {
    if (disabled || typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia?.('(hover: none)').matches;
    return !reduced && !coarsePointer;
  };

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el || !canTilt()) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = ((px - 0.5) * 2 * maxTilt).toFixed(2);
    const rotateX = ((0.5 - py) * 2 * maxTilt).toFixed(2);

    el.style.setProperty('--rx', `${rotateX}deg`);
    el.style.setProperty('--ry', `${rotateY}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glow-opacity', '1');
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glow-opacity', '0');
  };

  return (
    <Component
      ref={cardRef}
      className={`tilt-card-3d ${className}`.trim()}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      <div className="tilt-card-glare" aria-hidden="true" />
      <div className="tilt-card-content">{children}</div>
    </Component>
  );
}

