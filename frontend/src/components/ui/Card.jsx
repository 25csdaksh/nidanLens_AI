import './Card.css';

export function Card({ children, title, subtitle, action, interactive = false, className = '', ...props }) {
  return (
    <div
      className={`nl-card ${interactive ? 'nl-card--interactive' : ''} ${className}`.trim()}
      {...props}
    >
      {(title || action) && (
        <div className="nl-card__header">
          <div>
            {title && <h3 className="nl-card__title">{title}</h3>}
            {subtitle && <p className="nl-card__subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
