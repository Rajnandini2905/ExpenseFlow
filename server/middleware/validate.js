const AppError = require('../utils/AppError');

/**
 * Validates req[source] against a Zod schema and replaces req[source]
 * with the sanitized, parsed result (preventing mass assignment / injection).
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(formattedErrors[0]?.message || 'Validation failed.', 400, formattedErrors));
    }

    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
