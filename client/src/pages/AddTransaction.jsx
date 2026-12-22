import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import TransactionForm from '../components/transactions/TransactionForm';
import { transactionService } from '../services/transactionService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

function AddTransaction() {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await transactionService.create(payload);
      toast.success('Transaction added successfully.');
      navigate('/transactions');
    } catch (error) {
      setServerError(getErrorMessage(error, 'Failed to add transaction.'));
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
        <h2 className="h5 fw-bold text-navy mb-1">Add New Transaction</h2>
        <p className="small text-ef-muted mb-4">
          Record an income or expense entry to keep your balance and analytics up to date.
        </p>

        <TransactionForm
          submitLabel="Add Transaction"
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/transactions')}
        />
      </div>
    </div>
  );
}

export default AddTransaction;
