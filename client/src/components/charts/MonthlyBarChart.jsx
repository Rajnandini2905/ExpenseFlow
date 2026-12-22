import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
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

function MonthlyBarChart({ data = [], height = 300 }) {
  const hasActivity = data.some((item) => item.income > 0 || item.expenses > 0);

  if (!hasActivity) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No monthly data yet"
        description="Add income or expense transactions to see your monthly cash flow comparison."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }} barGap={6}>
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
            tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : `₹${v}`)}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Bar dataKey="income" name="Income" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar dataKey="expenses" name="Expenses" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyBarChart;
