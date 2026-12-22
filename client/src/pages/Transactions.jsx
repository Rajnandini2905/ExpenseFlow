import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeftRight, PlusCircle, RefreshCw } from 'lucide-react';
import { transactionService } from '../services/transactionService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import { formatCurrency, getPreferences } from '../utils/formatters';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import Pagination from '../components/common/Pagination';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';

function getInitialFilters() {
  const prefs = getPreferences();
  return {
    search: '',
    type: '',
    category: '',
    startDate: '',
    endDate: '',
    sort: prefs.defaultSort || 'latest',
  };
}

function Transactions() {
  const prefs = useMemo(() => getPreferences(), []);
  const toast = useToast();

  const [filters, setFilters] = useState(getInitialFilters);
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: prefs.defaultPageSize || 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 350);

  const hasActiveFilters = Boolean(
    filters.search || filters.type || filters.category || filters.startDate || filters.endDate
  );

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await transactionService.list({
        search: debouncedSearch.trim(),
        type: filters.type,
        category: filters.category,
        startDate: filters.startDate,
        endDate: filters.endDate,
        sort: filters.sort,
        page,
        limit: prefs.defaultPageSize || 10,
      });
      setTransactions(response.transactions || []);
      setPagination(
        response.pagination || {
          total: 0,
          page,
          limit: prefs.defaultPageSize || 10,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load transactions.'));
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filters.type,
    filters.category,
    filters.startDate,
    filters.endDate,
    filters.sort,
    page,
    prefs.defaultPageSize,
  ]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      type: '',
      category: '',
      startDate: '',
      endDate: '',
      sort: prefs.defaultSort || 'latest',
    });
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await transactionService.remove(pendingDelete._id);
      toast.success(`Deleted "${pendingDelete.title}".`);
      setPendingDelete(null);

      // If the last row on a later page was deleted, step back one page
      if (transactions.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchTransactions();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete transaction.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <p className="text-ef-muted small mb-0">
            Search, filter, update, and manage every income and expense record in your account.
          </p>
        </div>
        <Link
          to="/transactions/add"
          className="btn btn-ef-primary d-inline-flex align-items-center gap-2 align-self-start"
        >
          <PlusCircle size={17} />
          <span>Add Transaction</span>
        </Link>
      </div>

      <TransactionFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="ef-card p-3 p-md-4">
        {loading ? (
          <Loader text="Loading transactions..." />
        ) : error ? (
          <div className="text-center py-5 px-3">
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
            <h5 className="fw-semibold text-navy mb-2">Unable to load transactions</h5>
            <p className="small text-ef-muted mb-3">{error}</p>
            <button
              type="button"
              className="btn btn-ef-outline btn-sm d-inline-flex align-items-center gap-2"
              onClick={fetchTransactions}
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title={hasActiveFilters ? 'No matching transactions' : 'No transactions yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting or clearing your search and filter criteria.'
                : 'Start tracking your finances by adding your first income or expense entry.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" className="btn btn-ef-outline" onClick={handleResetFilters}>
                  Clear Filters
                </button>
              ) : (
                <Link to="/transactions/add" className="btn btn-ef-primary">
                  Add Your First Transaction
                </Link>
              )
            }
          />
        ) : (
          <>
            <TransactionTable
              transactions={transactions}
              onDeleteClick={(tx) => setPendingDelete(tx)}
            />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Delete Transaction"
        message={
          pendingDelete
            ? `Are you sure you want to permanently delete "${pendingDelete.title}" (${formatCurrency(pendingDelete.amount)})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default Transactions;
