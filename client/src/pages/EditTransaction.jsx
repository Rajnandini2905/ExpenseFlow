import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import TransactionForm from '../components/transactions/TransactionForm';
import Loader from '../components/common/Loader';
import { transactionService } from '../services/transactionService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

function EditTransaction() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setLoadError('');
      try {
        const response = await transactionService.getById(id);
        if (active) setTransaction(response.transaction);
      } catch (err) {
        if (active) {
          setLoadError(getErrorMessage(err, 'Transaction not found or inaccessible.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await transactionService.update(id, payload);
      toast.success('Transaction updated successfully.');
      navigate('/transactions');
    } catch (error) {
      setServerError(getErrorMessage(error, 'Failed to update transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid px-0" style={{ maxWidth: 760 }}>
      <div className="mb-3">
        <Link to="/transactions" className="small fw-medium text-ef-muted d-inline-flex align-items-center gap-1">
          <ArrowLeft size={15} />
          <span>Back to transactions</span>
        </Link>
      </div>

      <div className="ef-card p-4 p-md-5">
        {loading ? (
          <Loader text="Loading transaction..." />
        ) : loadError ? (
          <div className="text-center py-4">
            <div
              className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
              style={{
                width: 48,
                height: 48,
                backgroundColor: 'var(--ef-danger-soft)',
                color: 'var(--ef-danger)',
              }}
            >
              <AlertCircle size={22} />
            </div>
            <h5 className="fw-semibold text-navy mb-2">Could not load transaction</h5>
            <p className="small text-ef-muted mb-3">{loadError}</p>
            <Link to="/transactions" className="btn btn-ef-outline btn-sm">
              Return to Transactions
            </Link>
          </div>
        ) : (
          <>
            <h2 className="h5 fw-bold text-navy mb-1">Edit Transaction</h2>
            <p className="small text-ef-muted mb-4">
              Update the details below and save to recalculate your dashboard totals.
            </p>
            <TransactionForm
              initialValues={transaction}
              submitLabel="Save Changes"
              submitting={submitting}
              serverError={serverError}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/transactions')}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default EditTransaction;
