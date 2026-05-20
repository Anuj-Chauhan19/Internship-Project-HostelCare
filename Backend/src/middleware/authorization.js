// Authorization Middleware - Check user role
const { TableFields, AdminRole, ValidationMsgs } = require('../utils/constants');
const ValidationError = require('../utils/ValidationError');

// Middleware to check if user is SUPER_ADMIN
const isSuperAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: ValidationMsgs.UnauthorizedAccess 
      });
    }

    if (req.user[TableFields.role] !== AdminRole.SUPER_ADMIN) {
      return res.status(403).json({ 
        success: false, 
        message: ValidationMsgs.SuperAdminRoleRequired 
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Middleware to check if user has any admin role (generic admin check)
const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: ValidationMsgs.UnauthorizedAccess 
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Middleware to check specific role
const hasRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: ValidationMsgs.UnauthorizedAccess 
        });
      }

      if (!allowedRoles.includes(req.user[TableFields.role])) {
        return res.status(403).json({ 
          success: false, 
          message: ValidationMsgs.SuperAdminRoleRequired 
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  };
};

module.exports = { 
  isSuperAdmin, 
  isAdmin, 
  hasRole 
};