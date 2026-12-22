import { ChevronLeft, ChevronRight } from 'lucide-react';

function Pagination({ page, totalPages, total, limit, onPageChange }) {
  if (!total || totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const pages = [];
  const maxVisible = 5;
  let from = Math.max(1, page - Math.floor(maxVisible / 2));
  let to = Math.min(totalPages, from + maxVisible - 1);
  if (to - from + 1 < maxVisible) {
    from = Math.max(1, to - maxVisible + 1);
  }
  for (let i = from; i <= to; i++) {
    pages.push(i);
  }

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 pt-3 border-top" style={{ borderColor: 'var(--ef-border)' }}>
      <div className="small text-ef-muted">
        Showing <span className="fw-semibold text-navy">{start}</span>–
        <span className="fw-semibold text-navy">{end}</span> of{' '}
        <span className="fw-semibold text-navy">{total}</span> transactions
      </div>

      <nav aria-label="Transaction pagination">
        <ul className="pagination pagination-sm mb-0 gap-1">
          <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link rounded-2 d-inline-flex align-items-center"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
          </li>

          {pages.map((num) => (
            <li key={num} className={`page-item ${num === page ? 'active' : ''}`}>
              <button
                type="button"
                className="page-link rounded-2"
                onClick={() => onPageChange(num)}
                style={
                  num === page
                    ? {
                        backgroundColor: 'var(--ef-primary)',
                        borderColor: 'var(--ef-primary)',
                        color: '#ffffff',
                      }
                    : undefined
                }
              >
                {num}
              </button>
            </li>
          ))}

          <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link rounded-2 d-inline-flex align-items-center"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default Pagination;
