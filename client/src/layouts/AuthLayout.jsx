import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, BarChart3, Wallet } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';

const HIGHLIGHTS = [
  {
    icon: Wallet,
    text: 'Track daily income and expenses across 10 organized categories.',
  },
  {
    icon: BarChart3,
    text: 'Visualize cash flow and monthly spending trends with live charts.',
  },
  {
    icon: ShieldCheck,
    text: 'Protected with bcrypt password hashing and HttpOnly JWT sessions.',
  },
];

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="ef-auth-page row g-0">
      <div className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 ef-auth-brand-panel">
        <div>
          <Link to="/">
            <BrandLogo size="lg" light />
          </Link>
        </div>

        <div className="my-auto py-4">
          <h2 className="fw-bold display-6 mb-3" style={{ lineHeight: 1.2 }}>
            Clarity for every dollar you earn and spend.
          </h2>
          <p className="mb-4" style={{ color: '#cbd5e1', maxWidth: 400 }}>
            ExpenseFlow brings transactions, balance tracking, and spending analytics together in one clean workspace.
          </p>
          <div className="d-flex flex-column gap-3">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <div key={text} className="d-flex align-items-start gap-3">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: 'rgba(165, 180, 252, 0.16)',
                    color: '#c7d2fe',
                  }}
                >
                  <Icon size={18} />
                </span>
                <span className="small" style={{ color: '#e2e8f0', lineHeight: 1.55 }}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 small" style={{ color: '#94a3b8' }}>
          <CheckCircle2 size={15} />
          <span>Built on the MERN Stack · MongoDB, Express, React &amp; Node.js</span>
        </div>
      </div>

      <div className="col-12 col-lg-7 d-flex flex-column align-items-center justify-content-center p-4 p-md-5">
        <div className="d-lg-none mb-4">
          <Link to="/">
            <BrandLogo size="lg" />
          </Link>
        </div>

        <div className="ef-auth-card p-4 p-md-5">
          <div className="mb-4">
            <h1 className="h4 fw-bold text-navy mb-1">{title}</h1>
            <p className="small text-ef-muted mb-0">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
