import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { formatCurrency } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="ef-card px-3 py-2 shadow-sm">
      <div className="small fw-bold text-navy mb-1">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="d-flex align-items-center justify-content-between gap-3 small">
          <span className="d-inline-flex align-items-center gap-1 text-ef-muted">
            <span
              className="rounded-circle d-inline-block"
              style={{ width: 8, height: 8, backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="fw-semibold text-navy">{formatCurrency(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

function SpendingTrendChart({ data = [], height = 300 }) {
  const hasActivity = data.some((item) => item.expenses > 0 || item.savings !== 0);

  if (!hasActivity) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No spending trend yet"
        description="Record transactions across the year to visualize your monthly spending and savings trend."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="efExpenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="efSavingsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={68}
            tickFormatter={(v) => (Math.abs(v) >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : `₹${v}`)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Area
            type="monotone"
            dataKey="expenses"
            name="Spending"
            stroke="#4f46e5"
            strokeWidth={2.2}
            fill="url(#efExpenseFill)"
          />
          <Area
            type="monotone"
            dataKey="savings"
            name="Net Savings"
            stroke="#2563eb"
            strokeWidth={2.2}
            fill="url(#efSavingsFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SpendingTrendChart;
