import './Input.css';

export function Input({ label, id, error, className = '', ...props }) {
  return (
    <div className={`nl-field ${className}`.trim()}>
      {label && (
        <label htmlFor={id} className="nl-field__label">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`nl-field__input ${error ? 'nl-field__input--error' : ''}`.trim()}
        {...props}
      />
      {error && <span className="nl-field__error">{error}</span>}
    </div>
  );
}
