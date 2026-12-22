import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

function TransactionTable({ transactions = [], onDeleteClick, showActions = true }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr className="small text-uppercase text-ef-muted" style={{ letterSpacing: '0.04em' }}>
            <th className="ps-3 py-3 border-bottom-0">Title</th>
            <th className="py-3 border-bottom-0">Category</th>
            <th className="py-3 border-bottom-0 d-none d-md-table-cell">Payment</th>
            <th className="py-3 border-bottom-0">Date</th>
            <th className="py-3 border-bottom-0 text-end">Amount</th>
            {showActions && <th className="pe-3 py-3 border-bottom-0 text-end">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <tr key={tx._id}>
                <td className="ps-3 py-3">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                      style={{
                        width: 34,
                        height: 34,
                        backgroundColor: isIncome ? 'var(--ef-success-soft)' : 'var(--ef-danger-soft)',
                        color: isIncome ? 'var(--ef-success)' : 'var(--ef-danger)',
                      }}
                    >
                      {isIncome ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                    </span>
                    <div className="min-w-0">
                      <div className="fw-semibold text-navy small text-truncate" style={{ maxWidth: 240 }}>
                        {tx.title}
                      </div>
                      {tx.description && (
                        <div className="text-ef-muted text-truncate" style={{ fontSize: '0.78rem', maxWidth: 240 }}>
                          {tx.description}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                <td className="py-3">
                  <span className="badge rounded-pill ef-badge-neutral px-2 py-1">{tx.category}</span>
                </td>

                <td className="py-3 d-none d-md-table-cell small text-ef-muted">
                  {tx.paymentMethod || '—'}
                </td>

                <td className="py-3 small text-ef-muted text-nowrap">{formatDate(tx.date)}</td>

                <td className="py-3 text-end text-nowrap">
                  <span className={`fw-bold small ${isIncome ? 'text-ef-income' : 'text-ef-expense'}`}>
                    {isIncome ? '+' : '−'}
                    {formatCurrency(tx.amount)}
                  </span>
                </td>

                {showActions && (
                  <td className="pe-3 py-3 text-end text-nowrap">
                    <div className="d-inline-flex align-items-center gap-1">
                      <Link
                        to={`/transactions/edit/${tx._id}`}
                        className="btn btn-sm btn-ef-outline p-2"
                        title="Edit transaction"
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger p-2"
                        style={{ borderRadius: 8 }}
                        title="Delete transaction"
                        aria-label={`Delete ${tx.title}`}
                        onClick={() => onDeleteClick(tx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
