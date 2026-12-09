/**
 * @file middleware/roleMiddleware.js
 * @description Role-Based Access Control (RBAC) and resource ownership middleware.
 *
 * Architectural Role:
 * - Runs AFTER `authMiddleware.protect` (relies on `req.user` populated from verified JWT + DB).
 * - `authorizeRoles(...roles)` restricts routes to specific user roles (`labour`, `employer`).
 * - `authorizeResourceOwner(Model, ownerField, paramName)` enforces that only the creator/owner
 *   of a database resource (e.g., a Job posted by an employer) can modify or delete it.
 * - `authorizeSelf(paramName)` enforces that a user can only manage their own account ID.
 * - Returns HTTP 403 (Forbidden) whenever an authenticated user lacks required permissions.
 */

const mongoose = require('mongoose');

/**
 * Restricts route access to users whose `req.user.role` is included in `allowedRoles`.
 *
 * @param {...string} allowedRoles - Permitted roles (e.g., 'employer', 'labour').
 * @returns {import('express').RequestHandler}
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before role authorization.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access forbidden. Only ${allowedRoles.join(' or ')} accounts can perform this action.`,
      });
    }

    return next();
  };
};

/**
 * Verifies that the authenticated user (`req.user._id`) owns the target Mongoose document.
 * Attaches the loaded document to `req.resource` so controllers avoid duplicate queries.
 *
 * @param {mongoose.Model} Model - Mongoose model to query (e.g., Job, Application).
 * @param {string} [ownerField='employer'] - Document field referencing the owner's User ObjectId.
 * @param {string} [paramName='id'] - Route parameter name containing the document ObjectId.
 * @returns {import('express').RequestHandler}
 */
const authorizeResourceOwner = (Model, ownerField = 'employer', paramName = 'id') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required.',
        });
      }

      const resourceId = req.params[paramName];

      // Validate MongoDB ObjectId format before querying
      if (!mongoose.Types.ObjectId.isValid(resourceId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${paramName} format.`,
        });
      }

      const resource = await Model.findById(resourceId);
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found.`,
        });
      }

      const ownerId = resource[ownerField];
      if (!ownerId || ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: `Access forbidden. You are not authorized to modify this ${Model.modelName.toLowerCase()}.`,
        });
      }

      // Attach fetched resource to req for reuse by the controller
      req.resource = resource;
      return next();
    } catch (error) {
      return next(error);
    }
  };
};

/**
 * Ensures an authenticated user can only act on a route parameter matching their own user ID.
 *
 * @param {string} [paramName='id'] - Route parameter holding the target user ID.
 * @returns {import('express').RequestHandler}
 */
const authorizeSelf = (paramName = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const targetId = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    if (targetId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only manage your own profile.',
      });
    }

    return next();
  };
};

module.exports = {
  authorizeRoles,
  authorizeResourceOwner,
  authorizeSelf,
};
