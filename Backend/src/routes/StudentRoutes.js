const express = require('express');
const router = express.Router();
const { handleControllerResponse } = require('../middleware/asyncHandler');

// Import controllers
const StudentAuth = require('../middleware/StudentAuth');
const StudentController = require('../controllers/Student/StudentController');
const ComplaintController = require('../controllers/Complaint/ComplaintController');
const { TableFields } = require('../utils/constants');


// ===== Student Authentication Routes =====
const AuthController = require('../controllers/Student/AuthController');
router.post('/login', handleControllerResponse(AuthController.login));
router.post('/logout', StudentAuth, handleControllerResponse(AuthController.logout));
router.post('/forgot-password', handleControllerResponse(AuthController.forgotPassword));
router.post('/reset-password', handleControllerResponse(AuthController.resetPassword));
router.post('/change-password', StudentAuth, handleControllerResponse(AuthController.changePassword));


// ===== Student Complaint Routes =====
router.post('/complaint/add', StudentAuth, handleControllerResponse(ComplaintController.addComplaint));
router.patch(`/complaint/edit/:${[TableFields.ID]}`, StudentAuth, handleControllerResponse(ComplaintController.editComplaint));
router.get('/complaint/list', StudentAuth, handleControllerResponse(ComplaintController.listStudentComplaints));
router.get(`/complaint/details/:${[TableFields.ID]}`, StudentAuth, handleControllerResponse(ComplaintController.getComplaintDetails));

// ===== Student Profile Routes =====
router.get('/profile', StudentAuth, handleControllerResponse(StudentController.getProfile));
router.patch('/profile', StudentAuth, handleControllerResponse(StudentController.updateStudent));



module.exports = router;