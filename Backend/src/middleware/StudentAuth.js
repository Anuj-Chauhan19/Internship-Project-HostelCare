// middleware/StudentAuth.js
const jwt = require('jsonwebtoken');
const StudentService = require('../services/StudentService');
const { TableFields, AuthTypes } = require('../utils/constants');

const StudentAuth = async (req, res, next) => {
  try {
    // 1. Get token from header
    const token = req.header('Authorization').replace('Bearer ', '');

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_STUDENT);

    const student = await StudentService.getUserByIdAndToken(decoded[TableFields.ID], token).withBasicInfo().execute();

    if (!student) throw new Error();

    // 3. ATTACH THE USER AND TOKEN TO THE REQUEST
    req.token = token;
    req.user = student;
    req.user[TableFields.authType] = AuthTypes.Student;

    next();
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

module.exports = StudentAuth;