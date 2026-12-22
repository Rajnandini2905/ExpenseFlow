export const TRANSACTION_TYPES = ['income', 'expense'];

export const CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Salary',
  'Freelance',
  'Other',
];

export const PAYMENT_METHODS = [
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'UPI',
  'Other',
];

export const CURRENCY_OPTIONS = [
  { code: 'USD', label: 'US Dollar ($)', locale: 'en-US' },
  { code: 'INR', label: 'Indian Rupee (₹)', locale: 'en-IN' },
  { code: 'EUR', label: 'Euro (€)', locale: 'de-DE' },
  { code: 'GBP', label: 'British Pound (£)', locale: 'en-GB' },
];

export const CATEGORY_COLORS = {
  Food: '#4f46e5',
  Shopping: '#7c3aed',
  Travel: '#2563eb',
  Education: '#0891b2',
  Entertainment: '#db2777',
  Healthcare: '#059669',
  Bills: '#ea580c',
  Salary: '#16a34a',
  Freelance: '#0d9488',
  Other: '#64748b',
};

export const SETTINGS_STORAGE_KEY = 'expenseflow_preferences';

export const DEFAULT_PREFERENCES = {
  currency: 'USD',
  defaultPageSize: 10,
  defaultSort: 'latest',
};
