import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="ef-card px-3 py-2 shadow-sm">
      <div className="small fw-bold text-navy">{item.category}</div>
      <div className="small text-ef-muted">
        {formatCurrency(item.total)} ({item.percentage}%)
      </div>
    </div>
  );
}

function CategoryPieChart({ categories = [], emptyTitle = 'No category data yet' }) {
  if (!categories.length) {
    return (
      <EmptyState
        icon={PieIcon}
        title={emptyTitle}
        description="Once transactions are recorded for this period, your category distribution will appear here."
      />
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categories}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={2}
            >
              {categories.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[entry.category] || '#64748b'}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="d-flex flex-column gap-2">
        {categories.slice(0, 6).map((item) => (
          <div key={item.category} className="d-flex align-items-center justify-content-between small">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <span
                className="rounded-circle flex-shrink-0"
                style={{
                  width: 10,
                  height: 10,
                  backgroundColor: CATEGORY_COLORS[item.category] || '#64748b',
                }}
              />
              <span className="text-navy fw-medium text-truncate">{item.category}</span>
            </div>
            <div className="d-flex align-items-center gap-2 text-nowrap">
              <span className="text-ef-muted">{item.percentage}%</span>
              <span className="fw-semibold text-navy">{formatCurrency(item.total)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryPieChart;
