const { z } = require('zod');

const TRANSACTION_TYPES = ['income', 'expense'];

const CATEGORIES = [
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

const PAYMENT_METHODS = [
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'UPI',
  'Other',
];

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const YEAR_REGEX = /^\d{4}$/;

const passwordComplexity = z
  .string({ required_error: 'Password is required.' })
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password cannot exceed 128 characters.')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
  .regex(/\d/, 'Password must include at least one number.');

const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(80, 'Full name cannot exceed 80 characters.'),
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .email('Please provide a valid email address.')
      .max(160, 'Email address is too long.')
      .transform((val) => val.toLowerCase()),
    password: passwordComplexity,
  })
  .strict();

const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .email('Please provide a valid email address.')
      .transform((val) => val.toLowerCase()),
    password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.'),
  })
  .strict();

const updateProfileSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(80, 'Full name cannot exceed 80 characters.'),
  })
  .strict();

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required.' })
      .min(1, 'Current password is required.'),
    newPassword: passwordComplexity,
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  });

const dateSchema = z.coerce
  .date({ invalid_type_error: 'Please provide a valid date.' })
  .refine((date) => !Number.isNaN(date.getTime()), 'Please provide a valid date.');

const transactionBodySchema = z
  .object({
    title: z
      .string({ required_error: 'Transaction title is required.' })
      .trim()
      .min(2, 'Title must be at least 2 characters.')
      .max(120, 'Title cannot exceed 120 characters.'),
    amount: z.coerce
      .number({ invalid_type_error: 'Amount must be a valid number.' })
      .finite('Amount must be finite.')
      .positive('Amount must be greater than zero.')
      .max(1_000_000_000, 'Amount exceeds the maximum allowed limit.')
      .transform((val) => Math.round(val * 100) / 100),
    type: z.enum(TRANSACTION_TYPES, {
      errorMap: () => ({ message: 'Type must be either income or expense.' }),
    }),
    category: z.enum(CATEGORIES, {
      errorMap: () => ({ message: 'Please select a valid category.' }),
    }),
    date: dateSchema,
    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters.')
      .optional()
      .default(''),
    paymentMethod: z.enum(PAYMENT_METHODS, {
      errorMap: () => ({ message: 'Please select a valid payment method.' }),
    }),
  })
  .strict();

const transactionQuerySchema = z
  .object({
    search: z.string().trim().max(120).optional(),
    type: z.enum(TRANSACTION_TYPES).optional(),
    category: z.enum(CATEGORIES).optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    sort: z.enum(['latest', 'oldest']).optional().default('latest'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: 'Start date cannot be later than end date.',
      path: ['endDate'],
    }
  );

const objectIdParamSchema = z.object({
  id: z.string().regex(OBJECT_ID_REGEX, 'Invalid transaction identifier.'),
});

const dashboardSummaryQuerySchema = z.object({
  month: z.string().regex(MONTH_REGEX, 'Month must use YYYY-MM format.').optional(),
});

const dashboardMonthlyQuerySchema = z.object({
  year: z.string().regex(YEAR_REGEX, 'Year must use YYYY format.').optional(),
});

const dashboardCategoriesQuerySchema = z.object({
  type: z.enum(TRANSACTION_TYPES).optional().default('expense'),
  month: z.string().regex(MONTH_REGEX, 'Month must use YYYY-MM format.').optional(),
  year: z.string().regex(YEAR_REGEX, 'Year must use YYYY format.').optional(),
});

module.exports = {
  TRANSACTION_TYPES,
  CATEGORIES,
  PAYMENT_METHODS,
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  transactionBodySchema,
  transactionQuerySchema,
  objectIdParamSchema,
  dashboardSummaryQuerySchema,
  dashboardMonthlyQuerySchema,
  dashboardCategoriesQuerySchema,
};
