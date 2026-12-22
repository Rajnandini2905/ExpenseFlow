import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Layers,
  Lock,
  PieChart,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Wallet,
    title: 'Income & Expense Tracking',
    description:
      'Record daily transactions with title, amount, category, date, description, and payment method in seconds.',
  },
  {
    icon: PieChart,
    title: 'Real-Time Balance Overview',
    description:
      'Your total income, total expenses, and available balance are calculated dynamically from your own database records.',
  },
  {
    icon: BarChart3,
    title: 'Interactive Analytics',
    description:
      'Understand spending trends and category breakdowns with clean, responsive monthly comparison charts.',
  },
  {
    icon: Search,
    title: 'Powerful Search & Filters',
    description:
      'Quickly locate any entry by title, type, category, or date range with sorting and paginated history.',
  },
  {
    icon: Layers,
    title: '10 Organized Categories',
    description:
      'Classify entries across Food, Shopping, Travel, Education, Entertainment, Healthcare, Bills, Salary, Freelance, and Other.',
  },
  {
    icon: Lock,
    title: 'Security-First Architecture',
    description:
      'Protected with bcrypt password hashing, HttpOnly JWT cookies, CSRF protection, rate limiting, and ownership checks.',
  },
];

function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <header className="ef-landing-nav sticky-top">
        <div className="container py-3 d-flex align-items-center justify-content-between">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="d-flex align-items-center gap-2 gap-sm-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-ef-primary d-inline-flex align-items-center gap-2">
                <span>Go to Dashboard</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ef-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-ef-primary">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow-1">
        <section className="ef-hero py-5 py-lg-6">
          <div className="container py-4 py-lg-5">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <span className="ef-hero-badge mb-3">
                  <ShieldCheck size={14} />
                  Personal Finance, Simplified
                </span>
                <h1 className="display-5 fw-bold text-navy mb-3" style={{ lineHeight: 1.15, letterSpacing: '-0.025em' }}>
                  Take full control of your daily income and expenses.
                </h1>
                <p className="lead text-ef-muted mb-4" style={{ fontSize: '1.08rem', lineHeight: 1.65 }}>
                  ExpenseFlow helps you record transactions, track your live balance, categorize spending, and explore monthly financial insights in one clean, secure dashboard.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  {isAuthenticated ? (
                    <Link to="/dashboard" className="btn btn-ef-primary btn-lg d-inline-flex align-items-center gap-2 px-4">
                      <span>Open Dashboard</span>
                      <ArrowRight size={18} />
                    </Link>
                  ) : (
                    <>
                      <Link to="/register" className="btn btn-ef-primary btn-lg d-inline-flex align-items-center gap-2 px-4">
                        <span>Create Free Account</span>
                        <ArrowRight size={18} />
                      </Link>
                      <Link to="/login" className="btn btn-ef-outline btn-lg px-4">
                        Sign In
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="col-lg-6">
                <div className="ef-card p-4 p-md-5" style={{ boxShadow: 'var(--ef-shadow-lg)' }}>
                  <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--ef-border)' }}>
                    <div>
                      <div className="small text-ef-muted fw-medium">Workspace Preview</div>
                      <div className="h5 fw-bold text-navy mb-0">Built for clarity</div>
                    </div>
                    <span className="badge rounded-pill ef-badge-income px-3 py-2">Live API Connected</span>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div className="p-3 rounded-3 d-flex align-items-center gap-3" style={{ backgroundColor: 'var(--ef-bg)' }}>
                      <span className="ef-feature-icon flex-shrink-0">
                        <Wallet size={20} />
                      </span>
                      <div>
                        <div className="fw-semibold text-navy small">Real-Time Balance Calculation</div>
                        <div className="text-ef-muted" style={{ fontSize: '0.82rem' }}>
                          Available Balance = Total Income − Total Expenses
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-3 d-flex align-items-center gap-3" style={{ backgroundColor: 'var(--ef-bg)' }}>
                      <span className="ef-feature-icon flex-shrink-0">
                        <BarChart3 size={20} />
                      </span>
                      <div>
                        <div className="fw-semibold text-navy small">Monthly Income vs Expense Reports</div>
                        <div className="text-ef-muted" style={{ fontSize: '0.82rem' }}>
                          Powered by MongoDB aggregations and Recharts
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-3 d-flex align-items-center gap-3" style={{ backgroundColor: 'var(--ef-bg)' }}>
                      <span className="ef-feature-icon flex-shrink-0">
                        <Lock size={20} />
                      </span>
                      <div>
                        <div className="fw-semibold text-navy small">Private Per-User Financial Data</div>
                        <div className="text-ef-muted" style={{ fontSize: '0.82rem' }}>
                          Strict ownership checks keep every record isolated to its owner
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-5 bg-white border-top" style={{ borderColor: 'var(--ef-border)' }}>
          <div className="container py-4">
            <div className="text-center mb-5">
              <h2 className="h2 fw-bold text-navy mb-2">Everything you need to manage personal finances</h2>
              <p className="text-ef-muted mx-auto mb-0" style={{ maxWidth: 580 }}>
                Designed as a clean, practical alternative to manual spreadsheets—every workflow connects directly to the REST API and MongoDB.
              </p>
            </div>

            <div className="row g-4">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div key={title} className="col-md-6 col-lg-4">
                  <div className="ef-card ef-card-hover p-4 h-100">
                    <div className="ef-feature-icon mb-3">
                      <Icon size={20} />
                    </div>
                    <h3 className="h6 fw-bold text-navy mb-2">{title}</h3>
                    <p className="small text-ef-muted mb-0" style={{ lineHeight: 1.6 }}>
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-4 border-top" style={{ backgroundColor: 'var(--ef-bg)', borderColor: 'var(--ef-border)' }}>
        <div className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 small text-ef-muted">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-semibold text-navy">ExpenseFlow</span>
            <span>· Personal Expense Tracker</span>
          </div>
          <div>MERN Stack · MongoDB · Express · React · Node.js</div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
