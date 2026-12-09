/**
 * @file middleware/validationMiddleware.js
 * @description Express-validator error inspection middleware.
 *
 * Architectural Role:
 * - Runs after route-level `express-validator` validation chains.
 * - Collects any input validation failures and short-circuits the request with HTTP 422.
 * - Keeps controllers focused purely on business logic rather than repetitive validation boilerplate.
 */

const { validationResult } = require('express-validator');

/**
 * Checks `validationResult(req)` and returns HTTP 422 (Validation Error)
 * with structured field-level error details if validation failed.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed. Please check the submitted fields.',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  return next();
};

module.exports = { validateRequest };
