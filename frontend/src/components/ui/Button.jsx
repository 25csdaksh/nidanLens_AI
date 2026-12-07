import './Button.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`nl-btn nl-btn--${variant} nl-btn--${size} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
