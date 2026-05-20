const express = require('express');
const router = express.Router();
const { handleControllerResponse } = require('../middleware/asyncHandler');
const { isSuperAdmin } = require('../middleware/authorization');

// Import controllers
const adminController = require('../controllers/Admin/AdminController');
const AdminAuth = require('../middleware/AdminAuth');
const StudentController = require("../controllers/Student/StudentController");
const { TableFields } = require('../utils/constants');

router.post('/add', handleControllerResponse(adminController.addAdminUser));


// student

router.post('/student/add', AdminAuth, handleControllerResponse(StudentController.addStudent));
router.patch(`/student/edit/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(StudentController.updateStudent));
router.get('/student/list', AdminAuth, handleControllerResponse(StudentController.listStudent));
router.patch(`/student/change-status/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(StudentController.statusChange));
router.delete(`/student/delete/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(StudentController.deleteStudent));
router.patch(`/student/restore/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(StudentController.restoreStudent));

// TODO: Add authentication middleware
// const { authenticate } = require('../middleware/auth');

// ===== Authentication Routes (No Auth Required) =====
// router.post('/register', handleControllerResponse(adminController.addAdminUser));
router.post('/login', handleControllerResponse(adminController.login));
router.post('/forgot-password', handleControllerResponse(adminController.forgotPassword));
router.post('/reset-password', handleControllerResponse(adminController.resetPassword));

// ===== Protected Routes (Auth Required) =====
// TODO: Add authenticate middleware to these routes
// router.post('/logout', authenticate, handleControllerResponse(adminController.logout));
// router.post('/change-password', authenticate, handleControllerResponse(adminController.changePassword));

router.post('/logout',AdminAuth, handleControllerResponse(adminController.logout));
router.post('/change-password', handleControllerResponse(adminController.changePassword));

// ===== SUPER_ADMIN Only Routes =====
// Only SUPER_ADMIN can create/add new admins
// TODO: Uncomment authenticate middleware when implemented
// router.post('/register', authenticate, isSuperAdmin, handleControllerResponse(adminController.addAdminUser));
router.post('/register', isSuperAdmin, handleControllerResponse(adminController.addAdminUser));

// ===== CRUD Routes =====
// TODO: Add authenticate middleware to these routes
// router.get('/', authenticate, handleControllerResponse(adminController.getAllAdmins));
// router.get('/:id', authenticate, handleControllerResponse(adminController.getAdminById));
// router.post('/', authenticate, handleControllerResponse(adminController.createAdmin));
// router.put('/:id', authenticate, handleControllerResponse(adminController.updateAdmin));
// router.delete('/:id', authenticate, handleControllerResponse(adminController.deleteAdmin));

router.get('/', handleControllerResponse(adminController.getAllAdmins));
router.get('/:id', handleControllerResponse(adminController.getAdminById));

router.put('/:id', handleControllerResponse(adminController.updateAdmin));
router.delete('/:id', handleControllerResponse(adminController.deleteAdmin));

// ===== Admin Complaint Routes =====
const ComplaintController = require('../controllers/Complaint/ComplaintController');
router.patch(`/complaint/change-status/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(ComplaintController.adminEditComplaint));
router.get('/complaint/list', AdminAuth, handleControllerResponse(ComplaintController.listAllComplaints));
router.get(`/complaint/details/:${[TableFields.ID]}`, AdminAuth, handleControllerResponse(ComplaintController.getComplaintDetails));

module.exports = router;