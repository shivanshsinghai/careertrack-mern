import { ApiError } from '../utils/ApiError.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.slice(1).join('.') || issue.path[0] || 'request',
        message: issue.message,
      }));
      return next(new ApiError(400, formattedErrors[0]?.message || 'Validation failed', formattedErrors));
    }

    if (result.data.body !== undefined) req.body = result.data.body;
    if (result.data.query !== undefined) req.validatedQuery = result.data.query;
    if (result.data.params !== undefined) req.params = result.data.params;

    return next();
  };
}
