function Loading({ size = 'default' }) {
  const sizeClass = size === 'sm' || size === 'md' ? ` ${size}` : '';

  return (
    <div className={`loading${sizeClass}`} role="status" aria-label="Se încarcă">
      <span className="loading-dots" aria-hidden="true">
        <span className="loading-dot" />
        <span className="loading-dot" />
        <span className="loading-dot" />
        <span className="loading-dot" />
        <span className="loading-dot" />
      </span>
    </div>
  );
}

export default Loading;