import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PlusCircle,
  BarChart3,
  User,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/transactions/add', label: 'Add Transaction', icon: PlusCircle },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES = [
  { match: '/dashboard', title: 'Dashboard' },
  { match: '/transactions/add', title: 'Add Transaction' },
  { match: '/transactions/edit/', title: 'Edit Transaction' },
  { match: '/transactions', title: 'Transactions' },
  { match: '/analytics', title: 'Analytics' },
  { match: '/profile', title: 'User Profile' },
  { match: '/settings', title: 'Settings' },
];

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentPage =
    PAGE_TITLES.find((item) => location.pathname.startsWith(item.match))?.title || 'ExpenseFlow';

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('You have been logged out safely.');
      navigate('/login');
    } catch {
      toast.error('Unable to log out right now. Please try again.');
    }
  };

  return (
    <div className="ef-shell">
      {sidebarOpen && (
        <div
          className="ef-sidebar-backdrop d-lg-none"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`ef-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          className="d-flex align-items-center justify-content-between px-4 border-bottom"
          style={{ height: 'var(--ef-topbar-height)', borderColor: 'var(--ef-border)' }}
        >
          <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
            <BrandLogo />
          </Link>
          <button
            type="button"
            className="btn btn-sm p-1 border-0 text-ef-muted d-lg-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-grow-1 p-3 d-flex flex-column gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/transactions'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `ef-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top" style={{ borderColor: 'var(--ef-border)' }}>
          <div className="d-flex align-items-center gap-2 px-2 py-2 mb-2">
            <span className="ef-avatar">{getInitials(user?.name)}</span>
            <div className="min-w-0 flex-grow-1">
              <div className="small fw-semibold text-navy text-truncate">{user?.name || 'User'}</div>
              <div className="text-ef-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                {user?.email || ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ef-outline w-100 d-flex align-items-center justify-content-center gap-2 btn-sm py-2"
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="ef-main">
        <header className="ef-topbar px-3 px-lg-4 d-flex align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-ef-outline p-2 d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="h5 fw-bold text-navy mb-0">{currentPage}</h1>
          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">
            <Link
              to="/transactions/add"
              className="btn btn-ef-primary btn-sm d-inline-flex align-items-center gap-2"
            >
              <PlusCircle size={16} />
              <span className="d-none d-sm-inline">Add Transaction</span>
            </Link>
            <Link to="/profile" className="ef-avatar" title="View profile">
              {getInitials(user?.name)}
            </Link>
          </div>
        </header>

        <main className="ef-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
