import { Wallet } from 'lucide-react';

function BrandLogo({ size = 'md', light = false }) {
  const iconSize = size === 'lg' ? 22 : 18;
  const markSize = size === 'lg' ? 42 : 36;

  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className="ef-brand-mark" style={{ width: markSize, height: markSize }}>
        <Wallet size={iconSize} strokeWidth={2.2} />
      </span>
      <span className="ef-brand-text" style={light ? { color: '#ffffff' } : undefined}>
        Expense<span style={{ color: light ? '#a5b4fc' : 'var(--ef-primary)' }}>Flow</span>
      </span>
    </span>
  );
}

export default BrandLogo;
