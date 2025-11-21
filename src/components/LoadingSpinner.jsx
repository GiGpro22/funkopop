export default function LoadingSpinner({ message = 'Загрузка...' }) {
  return (
    <div className="spinner">
      <div className="spinner__ring" />
      <p>{message}</p>
    </div>
  );
}

