/**
 * Role Middleware — Role-Based Access Control
 * Reengineered from: legacy global_role_allows() and membership_role_allows() functions
 * in libraries/Kimai/Database/Mysql.php
 *
 * Legacy: checked kimai_globalRoles table rows (per-permission columns like 'core-user-add')
 * Modern: simple role hierarchy — admin > teamlead > user
 */

/**
 * Restrict access to admin role only.
 * Reengineered from: global_role_allows($roleID, 'core-user-add') etc.
 */
const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied — admin only' });
};

/**
 * Restrict access to admin or teamlead roles.
 */
const requireTeamleadOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'teamlead')) {
    return next();
  }
  return res.status(403).json({ message: 'Access denied — teamlead or admin only' });
};

module.exports = { requireAdmin, requireTeamleadOrAdmin };
