function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-5 px-3">
      {Icon && (
        <div
          className="ef-feature-icon mx-auto mb-3"
          style={{ width: 52, height: 52, borderRadius: 14 }}
        >
          <Icon size={24} />
        </div>
      )}
      <h5 className="fw-semibold text-navy mb-2">{title}</h5>
      {description && (
        <p className="text-ef-muted small mb-4 mx-auto" style={{ maxWidth: 420 }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export default EmptyState;
