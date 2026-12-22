import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Hash,
  PlusCircle,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/common/StatCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TransactionTable from '../components/transactions/TransactionTable';

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function Dashboard() {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [summaryData, setSummaryData] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedYear = Number(selectedMonth.split('-')[0]) || new Date().getFullYear();

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryRes, monthlyRes, categoriesRes] = await Promise.all([
        dashboardService.getSummary(selectedMonth),
        dashboardService.getMonthly(selectedYear),
        dashboardService.getCategories({ type: 'expense', month: selectedMonth }),
      ]);
      setSummaryData(summaryRes);
      setMonthlyData(monthlyRes.monthly || []);
      setCategoryData(categoriesRes.categories || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return <Loader text="Loading your financial dashboard..." />;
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
        <h5 className="fw-semibold text-navy mb-2">Dashboard unavailable</h5>
        <p className="small text-ef-muted mb-3">{error}</p>
        <button
          type="button"
          className="btn btn-ef-outline btn-sm d-inline-flex align-items-center gap-2"
          onClick={fetchDashboard}
        >
          <RefreshCw size={15} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const summary = summaryData?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    totalTransactions: 0,
  };
  const monthSummary = summaryData?.selectedMonth || {
    month: selectedMonth,
    income: 0,
    expenses: 0,
    savings: 0,
    transactions: 0,
  };
  const recentTransactions = summaryData?.recentTransactions || [];

  return (
    <div className="container-fluid px-0">
      {/* Greeting & Month Filter */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h2 className="h5 fw-bold text-navy mb-1">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="small text-ef-muted mb-0">
            Here is your real-time financial overview computed directly from your transactions.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="dashboard-month" className="small fw-semibold text-ef-muted text-nowrap mb-0">
            Summary month:
          </label>
          <input
            id="dashboard-month"
            type="month"
            className="form-control form-control-sm ef-input"
            style={{ width: 170 }}
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 g-lg-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Income"
            value={formatCurrency(summary.totalIncome)}
            subtitle="All-time recorded income"
            icon={TrendingUp}
            tone="success"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Expenses"
            value={formatCurrency(summary.totalExpenses)}
            subtitle="All-time recorded expenses"
            icon={TrendingDown}
            tone="danger"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Available Balance"
            value={formatCurrency(summary.availableBalance)}
            subtitle="Total Income − Total Expenses"
            icon={Wallet}
            tone="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            label="Total Transactions"
            value={String(summary.totalTransactions)}
            subtitle={`${monthSummary.transactions} in ${monthSummary.month}`}
            icon={Hash}
            tone="blue"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h3 className="h6 fw-bold text-navy mb-0">Monthly Income vs Expenses</h3>
                <div className="small text-ef-muted">{selectedYear} cash flow overview</div>
              </div>
              <Link to="/analytics" className="small fw-semibold text-ef-primary d-inline-flex align-items-center gap-1">
                <span>Full Analytics</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <MonthlyBarChart data={monthlyData} height={310} />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="ef-card p-4 h-100">
            <div className="mb-3">
              <h3 className="h6 fw-bold text-navy mb-0">Expense Categories</h3>
              <div className="small text-ef-muted">Breakdown for {monthSummary.month}</div>
            </div>
            <CategoryPieChart categories={categoryData} emptyTitle="No expenses this month" />
          </div>
        </div>
      </div>

      {/* Selected Month Summary + Recent Transactions */}
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="ef-card p-4 h-100">
            <h3 className="h6 fw-bold text-navy mb-1">Financial Summary</h3>
            <p className="small text-ef-muted mb-4">Selected period: {monthSummary.month}</p>

            <div className="d-flex flex-column gap-3">
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom" style={{ borderColor: 'var(--ef-border)' }}>
                <span className="small text-ef-muted">Monthly Income</span>
                <span className="fw-bold small text-ef-income">
                  +{formatCurrency(monthSummary.income)}
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom" style={{ borderColor: 'var(--ef-border)' }}>
                <span className="small text-ef-muted">Monthly Expenses</span>
                <span className="fw-bold small text-ef-expense">
                  −{formatCurrency(monthSummary.expenses)}
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom" style={{ borderColor: 'var(--ef-border)' }}>
                <span className="small text-ef-muted">Net Monthly Savings</span>
                <span
                  className={`fw-bold small ${
                    monthSummary.savings >= 0 ? 'text-ef-income' : 'text-ef-expense'
                  }`}
                >
                  {formatCurrency(monthSummary.savings)}
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-2">
                <span className="small text-ef-muted">Transactions Logged</span>
                <span className="fw-bold small text-navy">{monthSummary.transactions}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-top" style={{ borderColor: 'var(--ef-border)' }}>
              <Link
                to="/transactions/add"
                className="btn btn-ef-primary w-100 d-inline-flex align-items-center justify-content-center gap-2"
              >
                <PlusCircle size={16} />
                <span>Record Transaction</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="ef-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h3 className="h6 fw-bold text-navy mb-0">Recent Transactions</h3>
                <div className="small text-ef-muted">Your 5 most recent entries</div>
              </div>
              <Link to="/transactions" className="small fw-semibold text-ef-primary d-inline-flex align-items-center gap-1">
                <span>View all</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No transactions yet"
                description="Add your first income or expense to populate your live dashboard."
                action={
                  <Link to="/transactions/add" className="btn btn-ef-primary btn-sm">
                    Add Transaction
                  </Link>
                }
              />
            ) : (
              <TransactionTable transactions={recentTransactions} showActions={false} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
