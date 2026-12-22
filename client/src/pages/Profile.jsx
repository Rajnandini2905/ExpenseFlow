import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { formatDate, getInitials } from '../utils/formatters';
import ConfirmModal from '../components/common/ConfirmModal';

function Profile() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordServerError, setPasswordServerError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [showFields, setShowFields] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  // Logout confirmation
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Full name is required.');
      return;
    }
    if (trimmed.length < 2) {
      setNameError('Full name must be at least 2 characters.');
      return;
    }

    setNameError('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const response = await userService.updateProfile({ name: trimmed });
      setUser(response.user);
      toast.success('Profile name updated successfully.');
    } catch (error) {
      setProfileError(getErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePasswordForm = () => {
    const errs = {};
    if (!passwordForm.currentPassword) {
      errs.currentPassword = 'Current password is required.';
    }
    if (!passwordForm.newPassword) {
      errs.newPassword = 'New password is required.';
    } else if (passwordForm.newPassword.length < 8) {
      errs.newPassword = 'New password must be at least 8 characters long.';
    } else if (
      !/[A-Z]/.test(passwordForm.newPassword) ||
      !/[a-z]/.test(passwordForm.newPassword) ||
      !/\d/.test(passwordForm.newPassword)
    ) {
      errs.newPassword = 'Include uppercase, lowercase, and at least one number.';
    } else if (passwordForm.newPassword === passwordForm.currentPassword) {
      errs.newPassword = 'New password must be different from your current password.';
    }

    if (!passwordForm.confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordChange = (e) => {
    const { name: field, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (passwordServerError) setPasswordServerError('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setPasswordServerError('');
    setSavingPassword(true);
    try {
      await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Your password has been updated securely.');
    } catch (error) {
      setPasswordServerError(getErrorMessage(error, 'Failed to change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogoutConfirm = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('You have been logged out safely.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Unable to log out right now.');
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  const toggleVisibility = (key) => {
    setShowFields((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="container-fluid px-0" style={{ maxWidth: 960 }}>
      {/* Account Summary Header */}
      <div className="ef-card p-4 mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="ef-avatar"
              style={{ width: 64, height: 64, fontSize: '1.35rem' }}
            >
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 className="h5 fw-bold text-navy mb-1">{user?.name || 'User'}</h2>
              <div className="d-flex flex-wrap align-items-center gap-3 small text-ef-muted">
                <span className="d-inline-flex align-items-center gap-1">
                  <Mail size={14} />
                  {user?.email || '—'}
                </span>
                {user?.createdAt && (
                  <span className="d-inline-flex align-items-center gap-1">
                    <Calendar size={14} />
                    Member since {formatDate(user.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ef-outline d-inline-flex align-items-center gap-2 align-self-start align-self-sm-center"
            onClick={() => setConfirmLogout(true)}
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Profile Details Form */}
        <div className="col-lg-6">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <UserIcon size={18} className="text-ef-primary" />
              <h3 className="h6 fw-bold text-navy mb-0">Profile Information</h3>
            </div>
            <p className="small text-ef-muted mb-4">
              Update your display name. Your registered email address is used for authentication and cannot be changed here.
            </p>

            {profileError && (
              <div className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small" role="alert">
                <AlertCircle size={16} className="flex-shrink-0 mt-1" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="profile-name" className="ef-label">
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className={`form-control ef-input ${nameError ? 'is-invalid' : ''}`}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                    if (profileError) setProfileError('');
                  }}
                />
                {nameError && <div className="invalid-feedback d-block">{nameError}</div>}
              </div>

              <div className="mb-4">
                <label htmlFor="profile-email" className="ef-label">
                  Registered email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-control ef-input bg-light"
                  value={user?.email || ''}
                  readOnly
                  disabled
                />
              </div>

              <button
                type="submit"
                className="btn btn-ef-primary d-inline-flex align-items-center gap-2"
                disabled={savingProfile || name.trim() === (user?.name || '').trim()}
              >
                {savingProfile ? (
                  <>
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="col-lg-6">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Lock size={18} className="text-ef-primary" />
              <h3 className="h6 fw-bold text-navy mb-0">Change Password</h3>
            </div>
            <p className="small text-ef-muted mb-4">
              Your password is securely hashed using bcrypt. Enter your current password to set a new one.
            </p>

            {passwordServerError && (
              <div className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small" role="alert">
                <AlertCircle size={16} className="flex-shrink-0 mt-1" />
                <span>{passwordServerError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="current-password" className="ef-label">
                  Current password
                </label>
                <div className="position-relative">
                  <input
                    id="current-password"
                    name="currentPassword"
                    type={showFields.current ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`form-control ef-input pe-5 ${passwordErrors.currentPassword ? 'is-invalid' : ''}`}
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                  />
                  <button
                    type="button"
                    className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 p-1 border-0 text-ef-muted"
                    onClick={() => toggleVisibility('current')}
                    aria-label={showFields.current ? 'Hide current password' : 'Show current password'}
                  >
                    {showFields.current ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <div className="invalid-feedback d-block">{passwordErrors.currentPassword}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="new-password" className="ef-label">
                  New password
                </label>
                <div className="position-relative">
                  <input
                    id="new-password"
                    name="newPassword"
                    type={showFields.next ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`form-control ef-input pe-5 ${passwordErrors.newPassword ? 'is-invalid' : ''}`}
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                  />
                  <button
                    type="button"
                    className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 p-1 border-0 text-ef-muted"
                    onClick={() => toggleVisibility('next')}
                    aria-label={showFields.next ? 'Hide new password' : 'Show new password'}
                  >
                    {showFields.next ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {passwordErrors.newPassword ? (
                  <div className="invalid-feedback d-block">{passwordErrors.newPassword}</div>
                ) : (
                  <div className="form-text small">8+ characters with uppercase, lowercase, and a number.</div>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="confirm-new-password" className="ef-label">
                  Confirm new password
                </label>
                <div className="position-relative">
                  <input
                    id="confirm-new-password"
                    name="confirmPassword"
                    type={showFields.confirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`form-control ef-input pe-5 ${passwordErrors.confirmPassword ? 'is-invalid' : ''}`}
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                  />
                  <button
                    type="button"
                    className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 p-1 border-0 text-ef-muted"
                    onClick={() => toggleVisibility('confirm')}
                    aria-label={showFields.confirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showFields.confirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <div className="invalid-feedback d-block">{passwordErrors.confirmPassword}</div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-ef-primary d-inline-flex align-items-center gap-2"
                disabled={savingPassword}
              >
                {savingPassword ? (
                  <>
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmLogout}
        title="Log out of ExpenseFlow"
        message="Are you sure you want to end your current session?"
        confirmLabel="Log out"
        variant="primary"
        loading={loggingOut}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}

export default Profile;
