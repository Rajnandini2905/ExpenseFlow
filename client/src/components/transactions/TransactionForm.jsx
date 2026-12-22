import { useEffect, useState } from 'react';
import { AlertCircle, ArrowDownLeft, ArrowUpRight, Save } from 'lucide-react';
import { CATEGORIES, PAYMENT_METHODS } from '../../utils/constants';
import { toInputDate } from '../../utils/formatters';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function TransactionForm({
  initialValues = null,
  submitLabel = 'Save Transaction',
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    title: initialValues?.title || '',
    amount: initialValues?.amount != null ? String(initialValues.amount) : '',
    type: initialValues?.type || 'expense',
    category: initialValues?.category || 'Food',
    date: initialValues?.date ? toInputDate(initialValues.date) : getTodayIso(),
    paymentMethod: initialValues?.paymentMethod || 'Debit Card',
    description: initialValues?.description || '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!initialValues) return;
    setForm({
      title: initialValues.title || '',
      amount: initialValues.amount != null ? String(initialValues.amount) : '',
      type: initialValues.type || 'expense',
      category: initialValues.category || 'Food',
      date: initialValues.date ? toInputDate(initialValues.date) : getTodayIso(),
      paymentMethod: initialValues.paymentMethod || 'Debit Card',
      description: initialValues.description || '',
    });
  }, [initialValues]);

  const validate = () => {
    const next = {};
    const title = form.title.trim();
    const numericAmount = Number(form.amount);

    if (!title) {
      next.title = 'Transaction title is required.';
    } else if (title.length < 2) {
      next.title = 'Title must be at least 2 characters.';
    } else if (title.length > 120) {
      next.title = 'Title cannot exceed 120 characters.';
    }

    if (!form.amount || Number.isNaN(numericAmount)) {
      next.amount = 'Please enter a valid numeric amount.';
    } else if (numericAmount <= 0) {
      next.amount = 'Amount must be greater than zero.';
    } else if (numericAmount > 1_000_000_000) {
      next.amount = 'Amount exceeds the maximum allowed limit.';
    }

    if (!['income', 'expense'].includes(form.type)) {
      next.type = 'Please select income or expense.';
    }

    if (!CATEGORIES.includes(form.category)) {
      next.category = 'Please select a valid category.';
    }

    if (!form.date) {
      next.date = 'Transaction date is required.';
    }

    if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
      next.paymentMethod = 'Please select a valid payment method.';
    }

    if (form.description.length > 500) {
      next.description = 'Description cannot exceed 500 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTypeSelect = (type) => {
    setForm((prev) => ({
      ...prev,
      type,
      category:
        type === 'income' && !['Salary', 'Freelance', 'Other'].includes(prev.category)
          ? 'Salary'
          : type === 'expense' && ['Salary', 'Freelance'].includes(prev.category)
            ? 'Food'
            : prev.category,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      amount: Math.round(Number(form.amount) * 100) / 100,
      type: form.type,
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
      description: form.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small mb-4" role="alert">
          <AlertCircle size={16} className="flex-shrink-0 mt-1" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Transaction Type Switch */}
      <div className="mb-4">
        <label className="ef-label d-block">Transaction type</label>
        <div className="row g-2">
          <div className="col-6">
            <button
              type="button"
              onClick={() => handleTypeSelect('income')}
              className={`btn w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 ${
                form.type === 'income' ? 'fw-semibold' : 'btn-ef-outline'
              }`}
              style={
                form.type === 'income'
                  ? {
                      backgroundColor: 'var(--ef-success-soft)',
                      borderColor: 'var(--ef-success)',
                      color: 'var(--ef-success)',
                    }
                  : undefined
              }
            >
              <ArrowDownLeft size={18} />
              <span>Income</span>
            </button>
          </div>
          <div className="col-6">
            <button
              type="button"
              onClick={() => handleTypeSelect('expense')}
              className={`btn w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 ${
                form.type === 'expense' ? 'fw-semibold' : 'btn-ef-outline'
              }`}
              style={
                form.type === 'expense'
                  ? {
                      backgroundColor: 'var(--ef-danger-soft)',
                      borderColor: 'var(--ef-danger)',
                      color: 'var(--ef-danger)',
                    }
                  : undefined
              }
            >
              <ArrowUpRight size={18} />
              <span>Expense</span>
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-7">
          <label htmlFor="tx-title" className="ef-label">
            Transaction title
          </label>
          <input
            id="tx-title"
            name="title"
            type="text"
            className={`form-control ef-input ${errors.title ? 'is-invalid' : ''}`}
            placeholder="e.g., Monthly Salary, Grocery Shopping"
            value={form.title}
            onChange={handleChange}
          />
          {errors.title && <div className="invalid-feedback d-block">{errors.title}</div>}
        </div>

        <div className="col-md-5">
          <label htmlFor="tx-amount" className="ef-label">
            Amount (₹)
          </label>
          <div className="input-group">
            <span
              className="input-group-text fw-semibold text-navy"
              style={{
                backgroundColor: 'var(--ef-surface-alt)',
                borderColor: 'var(--ef-border)',
                borderTopLeftRadius: 'var(--ef-radius-sm)',
                borderBottomLeftRadius: 'var(--ef-radius-sm)',
              }}
            >
              ₹
            </span>
            <input
              id="tx-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              className={`form-control ef-input ${errors.amount ? 'is-invalid' : ''}`}
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          {errors.amount && <div className="invalid-feedback d-block">{errors.amount}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="tx-category" className="ef-label">
            Category
          </label>
          <select
            id="tx-category"
            name="category"
            className={`form-select ef-input ${errors.category ? 'is-invalid' : ''}`}
            value={form.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <div className="invalid-feedback d-block">{errors.category}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="tx-date" className="ef-label">
            Date
          </label>
          <input
            id="tx-date"
            name="date"
            type="date"
            className={`form-control ef-input ${errors.date ? 'is-invalid' : ''}`}
            value={form.date}
            onChange={handleChange}
          />
          {errors.date && <div className="invalid-feedback d-block">{errors.date}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="tx-payment" className="ef-label">
            Payment method
          </label>
          <select
            id="tx-payment"
            name="paymentMethod"
            className={`form-select ef-input ${errors.paymentMethod ? 'is-invalid' : ''}`}
            value={form.paymentMethod}
            onChange={handleChange}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          {errors.paymentMethod && (
            <div className="invalid-feedback d-block">{errors.paymentMethod}</div>
          )}
        </div>

        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label htmlFor="tx-description" className="ef-label mb-0">
              Description <span className="fw-normal text-ef-muted">(optional)</span>
            </label>
            <span className="small text-ef-muted">{form.description.length}/500</span>
          </div>
          <textarea
            id="tx-description"
            name="description"
            rows={3}
            maxLength={500}
            className={`form-control ef-input ${errors.description ? 'is-invalid' : ''}`}
            placeholder="Add any notes, merchant details, or receipt reference..."
            value={form.description}
            onChange={handleChange}
          />
          {errors.description && (
            <div className="invalid-feedback d-block">{errors.description}</div>
          )}
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-end gap-2 mt-4 pt-3 border-top" style={{ borderColor: 'var(--ef-border)' }}>
        <button type="button" className="btn btn-ef-outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-ef-primary d-inline-flex align-items-center gap-2"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default TransactionForm;
