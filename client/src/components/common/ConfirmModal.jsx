import { AlertTriangle, X } from 'lucide-react';

function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show" onClick={!loading ? onCancel : undefined} />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 14 }}>
            <div className="modal-header border-0 pb-0">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor:
                      variant === 'danger' ? 'var(--ef-danger-soft)' : 'var(--ef-primary-soft)',
                    color: variant === 'danger' ? 'var(--ef-danger)' : 'var(--ef-primary)',
                  }}
                >
                  <AlertTriangle size={18} />
                </span>
                <h5 id="confirm-modal-title" className="modal-title fw-semibold text-navy mb-0">
                  {title}
                </h5>
              </div>
              <button
                type="button"
                className="btn btn-sm p-1 border-0 text-ef-muted"
                onClick={onCancel}
                disabled={loading}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body text-ef-muted pt-3">{message}</div>
            <div className="modal-footer border-0 pt-0 gap-2">
              <button
                type="button"
                className="btn btn-ef-outline"
                onClick={onCancel}
                disabled={loading}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-ef-primary'}`}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? 'Processing...' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ConfirmModal;
