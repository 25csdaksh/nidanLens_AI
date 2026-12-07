import './Badge.css';

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={`nl-badge nl-badge--${variant} ${className}`.trim()}>
      {children}
    </span>
  );
}
