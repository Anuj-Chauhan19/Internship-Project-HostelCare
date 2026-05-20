const {
  TableFields,
  ValidationMsgs,
  UserTypes,
  AdminRole,
} = require("../../utils/constants.js");
const Util = require("../../utils/util.js");
const ValidationError = require("../../utils/ValidationError.js");
const Admin = require("../../models/admin.js");
const AdminService = require("../../services/AdminService.js");

// Create new admin user - Only SUPER_ADMIN can add admins
exports.addAdminUser = async (req) => {
  try {
    // Check if the requesting user is SUPER_ADMIN
    const superAdminExist = AdminService.superAdminExist();
    if(!superAdminExist){
        throw new ValidationError(ValidationMsgs.SuperAdminExist)
    }
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.role] !== AdminRole.SUPER_ADMIN) {
      throw new ValidationError(ValidationMsgs.OnlySuperAdminCanAddAdmin);
    }

    const adminUser = await AdminService.insertAdminRecord(req.body);
    const user = await AdminService.findByEmail(adminUser[TableFields.email])
      .withPassword()
      .withUserType()
      .withBasicInfo()
      .execute();

    const token = user.createAuthToken ? user.createAuthToken() : "temp_token"; // TODO: Implement token generation
    await AdminService.saveAuthToken(user[TableFields.ID], token);

    return { status: 201, data: { token, user } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 403, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Admin login
exports.login = async (req) => {
  try {
    let email = req.body[TableFields.email];
    if (!email) {
      throw new ValidationError(ValidationMsgs.EmailEmpty);
    }
    email = (email + "").trim().toLowerCase();

    const password = req.body[TableFields.password];
    if (!password) {
      throw new ValidationError(ValidationMsgs.PasswordEmpty);
    }

    let user = await AdminService.findByEmail(email)
      .withPassword()
      .withUserType()
      .withBasicInfo()
      .execute();

    if (!user) {
      throw new ValidationError(ValidationMsgs.UnableToLogin);
    }

    if (!user[TableFields.isActive]) {
      throw new ValidationError(ValidationMsgs.UnableToLogin);
    }

    // TODO: Implement isValidAuth method on schema
    const isValidPassword = user.isValidPassword(password);
    if (!isValidPassword) {
      throw new ValidationError(ValidationMsgs.UnableToLogin);
    }

    const token = user.createAuthToken ? user.createAuthToken() : "temp_token";
    await AdminService.saveAuthToken(user[TableFields.ID], token);

    return { status: 200, data: { token, user } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Admin logout
exports.logout = async (req) => {
  try {
    const authHeader = req.header("Authorization");
    if (!authHeader) {
      throw new ValidationError("Authorization header missing");
    }
    const headerToken = authHeader.replace("Bearer ", "");
    // console.log(req.user[TableFields.ID]);
    await AdminService.removeAuth(req.user[TableFields.ID], headerToken);

    return { status: 200, data: { message: "Logged out successfully" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Forgot password - send reset link
exports.forgotPassword = async (req) => {
  try {
    let providedEmail = req.body[TableFields.email];
    if (!providedEmail) {
      throw new ValidationError(ValidationMsgs.EmailEmpty);
    }
    providedEmail = (providedEmail + "").trim().toLowerCase();

    let user = await AdminService.findByEmail(providedEmail)
      .withBasicInfo()
      .execute();

    if (!user) {
      throw new ValidationError(ValidationMsgs.AccountNotRegisteredWithEmail);
    }

    const token = user.createAuthToken ? user.createAuthToken() : "reset_token";
    await AdminService.saveResetToken(user, token);

    // TODO: Implement email service to send reset link
    const resetLink = `${process.env.ADMIN_RESET_PASS_URL || "http://localhost:3000"}/reset-password?token=${token}`;
    console.log("Reset link:", resetLink); // TODO: Send via email service

    return { status: 200, data: { message: "Reset link sent to email" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Reset password using token
exports.resetPassword = async (req) => {
  try {
    const { resetToken, newPassword, confirmPassword } = req.body;

    if (!resetToken) {
      throw new ValidationError(ValidationMsgs.ResetToken);
    }
    if (!newPassword) {
      throw new ValidationError(ValidationMsgs.NewPasswordEmpty);
    }
    if (newPassword !== confirmPassword) {
      throw new ValidationError(ValidationMsgs.ConfirmPasswordNotMatched);
    }

    await AdminService.resetPassword(resetToken, newPassword);

    return { status: 200, data: { message: "Password reset successfully" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Change password (for logged-in users)
exports.changePassword = async (req) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }

    if (oldPassword === newPassword) {
      throw new ValidationError(ValidationMsgs.PasswordNotBeSameAsOld);
    }

    let user = await AdminService.getUserById(req.user[TableFields.ID])
      .withPassword()
      .withId()
      .execute();

    if (!user) {
      throw new ValidationError(ValidationMsgs.AdminNotFound);
    }

    const isValidPassword = user.isValidPassword(oldPassword);
    if (!isValidPassword) {
      throw new ValidationError(ValidationMsgs.OldPasswordIncorrect);
    }

    if (!user.isValidPassword(newPassword)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }

    const token = user.createAuthToken ? user.createAuthToken() : "new_token";
    await AdminService.updatePasswordAndInsertLatestToken(user, newPassword, token);

    return { status: 200, data: { token, message: "Password changed successfully" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Get all admins
exports.getAllAdmins = async (req) => {
  try {
    const admins = await AdminService.getAllAdmins()
      .withBasicInfo()
      .execute();

    return { status: 200, data: admins };
  } catch (error) {
    return { status: 500, error: error.message };
  }
};

// Get admin by ID
exports.getAdminById = async (req) => {
  try {
    const { id } = req.params;
    const admin = await AdminService.getAdminById(id)
      .withBasicInfo()
      .execute();

    if (!admin) {
      return { status: 404, error: ValidationMsgs.AdminNotFound };
    }

    return { status: 200, data: admin };
  } catch (error) {
    return { status: 500, error: error.message };
  }
};

// Create new admin
exports.createAdmin = async (req) => {
  try {
    const newAdmin = await AdminService.createAdmin(req.body);

    return { status: 201, data: newAdmin };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Update admin
exports.updateAdmin = async (req) => {
  try {
    const { id } = req.params;
    const updatedAdmin = await AdminService.updateAdmin(id, req.body);

    if (!updatedAdmin) {
      return { status: 404, error: ValidationMsgs.AdminNotFound };
    }

    return { status: 200, data: updatedAdmin };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Delete admin
exports.deleteAdmin = async (req) => {
  try {
    const { id } = req.params;
    const deletedAdmin = await AdminService.deleteAdmin(id);

    if (!deletedAdmin) {
      return { status: 404, error: ValidationMsgs.AdminNotFound };
    }

    return { status: 200, data: { message: ValidationMsgs.AdminDeleted } };
  } catch (error) {
    return { status: 500, error: error.message };
  }
};