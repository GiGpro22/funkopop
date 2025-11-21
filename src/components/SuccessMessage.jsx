export default function SuccessMessage({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="alert alert--success">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="alert__close" onClick={onDismiss} aria-label="Закрыть сообщение">
          ×
        </button>
      )}
    </div>
  );
}

