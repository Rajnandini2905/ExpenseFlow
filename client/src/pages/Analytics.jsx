import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  PiggyBank,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import Loader from '../components/common/Loader';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import SpendingTrendChart from '../components/charts/SpendingTrendChart';

function buildYearOptions() {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y--) {
    years.push(y);
  }
  return years;
}

function Analytics() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [categoryType, setCategoryType] = useState('expense');
  const [monthlyData, setMonthlyData] = useState([]);
  const [annualTotals, setAnnualTotals] = useState({ income: 0, expenses: 0, savings: 0 });
  const [categories, setCategories] = useState([]);
  const [highestCategory, setHighestCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const yearOptions = buildYearOptions();

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [monthlyRes, categoriesRes] = await Promise.all([
        dashboardService.getMonthly(year),
        dashboardService.getCategories({ type: categoryType, year: String(year) }),
      ]);
      setMonthlyData(monthlyRes.monthly || []);
      setAnnualTotals(monthlyRes.totals || { income: 0, expenses: 0, savings: 0 });
      setCategories(categoriesRes.categories || []);
      setHighestCategory(categoriesRes.highestCategory || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load analytics data.'));
    } finally {
      setLoading(false);
    }
  }, [year, categoryType]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return <Loader text="Calculating financial analytics..." />;
  }

  if (error) {
    return (
      <div className="ef-card p-5 text-center">
        <div
          className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{
            width: 52,
            height: 52,
            backgroundColor: 'var(--ef-danger-soft)',
            color: 'var(--ef-danger)',
          }}
        >
          <AlertCircle size={24} />
        </div>
        <h5 className="fw-semibold text-navy mb-2">Analytics unavailable</h5>
        <p className="small text-ef-muted mb-3">{error}</p>
        <button
          type="button"
          className="btn btn-ef-outline btn-sm d-inline-flex align-items-center gap-2"
          onClick={fetchAnalytics}
        >
          <RefreshCw size={15} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h2 className="h5 fw-bold text-navy mb-1">Financial Analytics</h2>
          <p className="small text-ef-muted mb-0">
            Analyze income, spending patterns, top categories, and monthly savings from your records.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="analytics-year" className="small fw-semibold text-ef-muted mb-0">
            Year:
          </label>
          <select
            id="analytics-year"
            className="form-select form-select-sm ef-input"
            style={{ width: 120 }}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="row g-3 g-lg-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label={`Total Income (${year})`}
            value={formatCurrency(annualTotals.income)}
            subtitle="Annual cumulative income"
            icon={TrendingUp}
            tone="success"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label={`Total Expenses (${year})`}
            value={formatCurrency(annualTotals.expenses)}
            subtitle="Annual cumulative spending"
            icon={TrendingDown}
            tone="danger"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Savings"
            value={formatCurrency(annualTotals.savings)}
            subtitle={annualTotals.savings >= 0 ? 'Net positive cash flow' : 'Expenses exceed income'}
            icon={PiggyBank}
            tone="blue"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label={categoryType === 'expense' ? 'Highest Expense Category' : 'Top Income Category'}
            value={highestCategory ? highestCategory.category : '—'}
            subtitle={
              highestCategory
                ? `${formatCurrency(highestCategory.total)} (${highestCategory.percentage}%)`
                : 'No records for selected year'
            }
            icon={Award}
            tone="primary"
          />
        </div>
      </div>

      {/* Monthly Comparison & Trend Charts */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="ef-card p-4 h-100">
            <h3 className="h6 fw-bold text-navy mb-1">Monthly Income vs Expenses</h3>
            <p className="small text-ef-muted mb-3">Side-by-side monthly comparison for {year}</p>
            <MonthlyBarChart data={monthlyData} height={300} />
          </div>
        </div>

        <div className="col-lg-6">
          <div className="ef-card p-4 h-100">
            <h3 className="h6 fw-bold text-navy mb-1">Spending Trends &amp; Savings</h3>
            <p className="small text-ef-muted mb-3">Track monthly expenditure against net savings</p>
            <SpendingTrendChart data={monthlyData} height={300} />
          </div>
        </div>
      </div>

      {/* Category Breakdown + Monthly Summary Table */}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <div>
                <h3 className="h6 fw-bold text-navy mb-0">Category Breakdown</h3>
                <div className="small text-ef-muted">{year} distribution</div>
              </div>
              <div className="btn-group btn-group-sm" role="group" aria-label="Category type filter">
                <button
                  type="button"
                  className={`btn ${categoryType === 'expense' ? 'btn-ef-primary' : 'btn-ef-outline'}`}
                  onClick={() => setCategoryType('expense')}
                >
                  Expenses
                </button>
                <button
                  type="button"
                  className={`btn ${categoryType === 'income' ? 'btn-ef-primary' : 'btn-ef-outline'}`}
                  onClick={() => setCategoryType('income')}
                >
                  Income
                </button>
              </div>
            </div>

            <CategoryPieChart
              categories={categories}
              emptyTitle={`No ${categoryType} records in ${year}`}
            />
          </div>
        </div>

        <div className="col-lg-7">
          <div className="ef-card p-4 h-100">
            <h3 className="h6 fw-bold text-navy mb-1">Monthly Financial Summary</h3>
            <p className="small text-ef-muted mb-3">Detailed income, expenses, and savings for {year}</p>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-uppercase text-ef-muted" style={{ letterSpacing: '0.04em' }}>
                    <th className="ps-2 py-2">Month</th>
                    <th className="py-2 text-end">Income</th>
                    <th className="py-2 text-end">Expenses</th>
                    <th className="py-2 text-end">Savings</th>
                    <th className="pe-2 py-2 text-end">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyData.map((row) => (
                    <tr key={row.month}>
                      <td className="ps-2 fw-semibold text-navy">{row.name}</td>
                      <td className="text-end text-ef-income">{formatCurrency(row.income)}</td>
                      <td className="text-end text-ef-expense">{formatCurrency(row.expenses)}</td>
                      <td
                        className={`text-end fw-semibold ${
                          row.savings >= 0 ? 'text-navy' : 'text-ef-expense'
                        }`}
                      >
                        {formatCurrency(row.savings)}
                      </td>
                      <td className="pe-2 text-end text-ef-muted">{row.transactions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
