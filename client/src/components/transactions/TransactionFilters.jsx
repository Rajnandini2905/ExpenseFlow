import { RotateCcw, Search } from 'lucide-react';
import { CATEGORIES } from '../../utils/constants';

function TransactionFilters({ filters, onChange, onReset, hasActiveFilters }) {
  return (
    <div className="ef-card p-3 p-md-4 mb-4">
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-4">
          <label htmlFor="filter-search" className="ef-label">
            Search title
          </label>
          <div className="position-relative">
            <Search
              size={16}
              className="position-absolute top-50 start-0 translate-middle-y ms-3 text-ef-muted"
            />
            <input
              id="filter-search"
              type="text"
              className="form-control ef-input ps-5"
              placeholder="Search transactions..."
              value={filters.search}
              onChange={(e) => onChange('search', e.target.value)}
            />
          </div>
        </div>

        <div className="col-6 col-md-2">
          <label htmlFor="filter-type" className="ef-label">
            Type
          </label>
          <select
            id="filter-type"
            className="form-select ef-input"
            value={filters.type}
            onChange={(e) => onChange('type', e.target.value)}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="col-6 col-md-2">
          <label htmlFor="filter-category" className="ef-label">
            Category
          </label>
          <select
            id="filter-category"
            className="form-select ef-input"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="col-6 col-md-2">
          <label htmlFor="filter-start" className="ef-label">
            From date
          </label>
          <input
            id="filter-start"
            type="date"
            className="form-control ef-input"
            value={filters.startDate}
            onChange={(e) => onChange('startDate', e.target.value)}
          />
        </div>

        <div className="col-6 col-md-2">
          <label htmlFor="filter-end" className="ef-label">
            To date
          </label>
          <input
            id="filter-end"
            type="date"
            className="form-control ef-input"
            value={filters.endDate}
            onChange={(e) => onChange('endDate', e.target.value)}
          />
        </div>

        <div className="col-12 d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2">
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="filter-sort" className="small fw-semibold text-ef-muted mb-0">
              Sort by:
            </label>
            <select
              id="filter-sort"
              className="form-select form-select-sm ef-input py-1"
              style={{ width: 150 }}
              value={filters.sort}
              onChange={(e) => onChange('sort', e.target.value)}
            >
              <option value="latest">Latest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-sm btn-ef-outline d-inline-flex align-items-center gap-1"
              onClick={onReset}
            >
              <RotateCcw size={14} />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TransactionFilters;
