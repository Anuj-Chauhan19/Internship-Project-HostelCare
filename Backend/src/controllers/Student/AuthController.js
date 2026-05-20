const {
  TableFields,
  ValidationMsgs,
  UserTypes,
} = require("../../utils/constants.js");
const Util = require("../../utils/util.js");
const ValidationError = require("../../utils/ValidationError.js");
const Student = require("../../models/student.js");
const StudentService = require("../../services/StudentService.js");

// Student login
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

    let user = await StudentService.findByEmail(email)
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

    // Validate password
    const isValidPassword = await user.matchPassword(password);
    console.log(isValidPassword);
    if (!isValidPassword) {
      throw new ValidationError(ValidationMsgs.UnableToLogin);
    }

    // Create and save auth token
    const token = user.createAuthToken ? user.createAuthToken() : "temp_token";
    await StudentService.saveAuthToken(user[TableFields.ID], token);

    return { status: 200, data: { token, user } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Student logout
exports.logout = async (req) => {
  try {
    const authHeader = req.header("Authorization");
    if (!authHeader) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }
    
    const headerToken = authHeader.replace("Bearer ", "");
    const studentId = req.user[TableFields.ID];
    
    await StudentService.removeAuth(studentId, headerToken);

    return { status: 200, data: { message: "Student logged out successfully" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Reset password
exports.resetPassword = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const studentId = req.user[TableFields.ID];
    const oldPassword = req.body.oldPassword;
    const newPassword = req.body[TableFields.password];
    const confirmPassword = req.body.confirmPassword;

    // Validate inputs
    if (!oldPassword) {
      throw new ValidationError(ValidationMsgs.OldPasswordIncorrect);
    }
    if (!newPassword) {
      throw new ValidationError(ValidationMsgs.PasswordEmpty);
    }
    if (!confirmPassword) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }

    // Check if new passwords match
    if (newPassword !== confirmPassword) {
      throw new ValidationError(ValidationMsgs.ConfirmPasswordNotMatched);
    }

    // Fetch current student
    const student = await Student.findById(studentId);
    if (!student) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    // Verify old password
    const isOldPasswordValid = await student.matchPassword(oldPassword);
    if (!isOldPasswordValid) {
      throw new ValidationError(ValidationMsgs.OldPasswordIncorrect);
    }

    // Check if new password is different from old password
    const isSamePassword = await student.matchPassword(newPassword);
    if (isSamePassword) {
      throw new ValidationError(ValidationMsgs.PasswordNotBeSameAsOld);
    }

    // Validate new password requirements
    if (!student.isValidPassword(newPassword)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }

    // Update password and reset tokens
    student[TableFields.password] = newPassword;
    student[TableFields.tokens] = [];
    await student.save();

    return { status: 200, data: { message: "Password reset successfully. Please login again." } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Forgot password - request reset token
exports.forgotPassword = async (req) => {
  try {
    let email = req.body[TableFields.email];
    if (!email) {
      throw new ValidationError(ValidationMsgs.EmailEmpty);
    }
    email = (email + "").trim().toLowerCase();

    const student = await Student.findOne({ [TableFields.email]: email });
    if (!student) {
      throw new ValidationError(ValidationMsgs.AccountNotRegisteredWithEmail);
    }

    if (!student[TableFields.isActive]) {
      throw new ValidationError(ValidationMsgs.UnableToLogin);
    }

    // Generate reset token (simple implementation - in production use crypto)
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    student[TableFields.passwordResetToken] = resetToken;
    await student.save();

    return { 
      status: 200, 
      data: { 
        message: "Password reset link sent to your email",
        resetToken: resetToken // In production, send via email instead
      } 
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Confirm forgot password - reset with token
exports.confirmForgotPassword = async (req) => {
  try {
    const resetToken = req.body[TableFields.passwordResetToken];
    const newPassword = req.body[TableFields.password];
    const confirmPassword = req.body.confirmPassword;

    if (!resetToken) {
      throw new ValidationError(ValidationMsgs.ResetToken);
    }
    if (!newPassword) {
      throw new ValidationError(ValidationMsgs.PasswordEmpty);
    }
    if (!confirmPassword) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      throw new ValidationError(ValidationMsgs.ConfirmPasswordNotMatched);
    }

    // Find student by reset token
    const student = await Student.findOne({ [TableFields.passwordResetToken]: resetToken });
    if (!student) {
      throw new ValidationError(ValidationMsgs.InvalidToken);
    }

    if (!student[TableFields.isActive]) {
      throw new ValidationError(ValidationMsgs.UnableToForgotPassword);
    }

    // Validate password requirements
    if (!student.isValidPassword(newPassword)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }

    // Update password and clear reset token
    student[TableFields.password] = newPassword;
    student[TableFields.passwordResetToken] = "";
    student[TableFields.tokens] = [];
    await student.save();

    return { status: 200, data: { message: "Password reset successfully. Please login with new password." } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};
