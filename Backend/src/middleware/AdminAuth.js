// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const AdminService = require('../services/AdminService');
const { TableFields } = require('../utils/constants');

const AdminAuth = async (req, res, next) => {
  try {
    // 1. Get token from header
    const token = req.header('Authorization').replace('Bearer ', '');
    // console.log(token);
    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_ADMIN);
    
    console.log(decoded);
    const admin = await AdminService.getAdminById(decoded._id).withId().withUserType().execute();
    
    if (!admin) throw new Error();
    console.log("user in admin auth", admin);

    // 4. ATTACH THE USER AND TOKEN TO THE REQUEST (This is what prevents your error!)
    req.token = token;
    req.user = admin;
    console.log("user in admin auth", req.user);
    req.user[TableFields.authType] = decoded[TableFields.authType]; 

    console.log("user in admin auth", req.user);
    
    next(); // Move to the logout controller
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

module.exports = AdminAuth;