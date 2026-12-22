import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Save, ShieldCheck, Sliders } from 'lucide-react';
import { CURRENCY_OPTIONS, DEFAULT_PREFERENCES } from '../utils/constants';
import { getPreferences, savePreferences } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

function Settings() {
  const toast = useToast();
  const [prefs, setPrefs] = useState(getPreferences);

  const handleSave = (e) => {
    e.preventDefault();
    savePreferences(prefs);
    toast.success('Display preferences saved.');
  };

  const handleReset = () => {
    const reset = savePreferences({ ...DEFAULT_PREFERENCES });
    setPrefs(reset);
    toast.info('Preferences reset to defaults.');
  };

  return (
    <div className="container-fluid px-0" style={{ maxWidth: 860 }}>
      <div className="mb-4">
        <h2 className="h5 fw-bold text-navy mb-1">Settings</h2>
        <p className="small text-ef-muted mb-0">
          Customize how amounts and transactions are displayed in your browser.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ef-card p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Sliders size={18} className="text-ef-primary" />
              <h3 className="h6 fw-bold text-navy mb-0">Display Preferences</h3>
            </div>

            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label htmlFor="pref-currency" className="ef-label">
                  Display currency format
                </label>
                <select
                  id="pref-currency"
                  className="form-select ef-input"
                  value={prefs.currency}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, currency: e.target.value }))}
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="form-text small">
                  Updates formatting across cards, tables, and charts (does not convert stored amounts).
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="pref-page-size" className="ef-label">
                  Default transactions per page
                </label>
                <select
                  id="pref-page-size"
                  className="form-select ef-input"
                  value={prefs.defaultPageSize}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, defaultPageSize: Number(e.target.value) }))
                  }
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size} transactions
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label htmlFor="pref-sort" className="ef-label">
                  Default transaction sort order
                </label>
                <select
                  id="pref-sort"
                  className="form-select ef-input"
                  value={prefs.defaultSort}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, defaultSort: e.target.value }))}
                >
                  <option value="latest">Latest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="btn btn-ef-primary d-inline-flex align-items-center gap-2"
                >
                  <Save size={16} />
                  <span>Save Preferences</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ef-outline d-inline-flex align-items-center gap-2"
                  onClick={handleReset}
                >
                  <RotateCcw size={16} />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <ShieldCheck size={18} className="text-ef-primary" />
              <h3 className="h6 fw-bold text-navy mb-0">Account &amp; Security</h3>
            </div>
            <ul className="list-unstyled small text-ef-muted d-flex flex-column gap-2 mb-4">
              <li>• Passwords are hashed server-side with bcrypt (12 salt rounds).</li>
              <li>• Sessions use signed JWT tokens inside HttpOnly cookies.</li>
              <li>• State-changing API calls are protected with double-submit CSRF tokens.</li>
              <li>• Every transaction query is strictly scoped to your user account.</li>
            </ul>

            <Link
              to="/profile"
              className="btn btn-ef-outline w-100 d-inline-flex align-items-center justify-content-center gap-2"
            >
              <span>Manage Profile &amp; Password</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
