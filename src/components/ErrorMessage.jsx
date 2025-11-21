export default function ErrorMessage({ error, onDismiss }) {
  if (!error) return null;

  return (
    <div className="alert alert--error">
      <span>{error}</span>
      {onDismiss && (
        <button type="button" className="alert__close" onClick={onDismiss} aria-label="Закрыть сообщение">
          ×
        </button>
      )}
    </div>
  );
}

