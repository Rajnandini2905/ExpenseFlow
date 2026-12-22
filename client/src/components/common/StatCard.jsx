function StatCard({ label, value, subtitle, icon: Icon, tone = 'primary' }) {
  const palette = {
    primary: { bg: 'var(--ef-primary-soft)', color: 'var(--ef-primary)' },
    success: { bg: 'var(--ef-success-soft)', color: 'var(--ef-success)' },
    danger: { bg: 'var(--ef-danger-soft)', color: 'var(--ef-danger)' },
    blue: { bg: '#eff6ff', color: 'var(--ef-accent-blue)' },
  };
  const colors = palette[tone] || palette.primary;

  return (
    <div className="ef-card ef-card-hover p-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <span className="small fw-semibold text-ef-muted">{label}</span>
        {Icon && (
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{ width: 40, height: 40, backgroundColor: colors.bg, color: colors.color }}
          >
            <Icon size={20} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="h4 fw-bold text-navy mb-1" style={{ letterSpacing: '-0.02em' }}>
        {value}
      </div>
      {subtitle && <div className="small text-ef-muted">{subtitle}</div>}
    </div>
  );
}

export default StatCard;
