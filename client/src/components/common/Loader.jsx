function Loader({ text = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center gap-2 ${
        fullScreen ? 'min-vh-100' : 'py-5'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className="spinner-border"
        style={{ color: 'var(--ef-primary)', width: '2rem', height: '2rem' }}
      />
      <span className="small text-ef-muted fw-medium">{text}</span>
    </div>
  );
}

export default Loader;
