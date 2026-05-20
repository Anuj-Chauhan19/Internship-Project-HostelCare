const {
  TableFields,
  ValidationMsgs,
  UserTypes,
  AdminRole,
} = require("../utils/constants.js");
const Util = require("../utils/util.js");
const ValidationError = require("../utils/ValidationError.js");
const Admin = require("../models/admin.js");

class AdminService {
    static superAdminExist = () => {
        return new ProjectionBuilder(async function (){
            return await Admin.find({[TableFields.role] : AdminRole.SUPER_ADMIN}, this)
        })
    }
  static getAllAdmins = () => {
    return new ProjectionBuilder(async function () {
      return await Admin.find({}, this);
    });
  };

  static getAdminById = (id) => {
    return new ProjectionBuilder(async function () {
      return await Admin.findById(id, this);
    });
  };

  static createAdmin = async (adminData) => {
    return await AdminService.insertAdminRecord(adminData);
  };

  static updateAdmin = async (id, updateData) => {
    return await Admin.findByIdAndUpdate(id, updateData, { new: true });
  };

  static deleteAdmin = async (id) => {
    return await Admin.findByIdAndDelete(id);
  };

  static findByEmail = (email) => {

    return new ProjectionBuilder(async function () {
      const user = await Admin.findOne({ [TableFields.email]: email }, this);
      return user;
    });
  };

  static existsWithEmail = async (email, exceptionId) => {
    const result = await Admin.exists({
      [TableFields.email]: email,
      ...(exceptionId
        ? {
            [TableFields.ID]: { $ne: exceptionId },
          }
        : {}),
    });
    return result;
  };

  static insertAdminRecord = async (reqBody) => {
    let email = reqBody[TableFields.email];
    email = (email + "").trim().toLocaleLowerCase();
    const password = reqBody[TableFields.password];

    if (!email) {
      throw new ValidationError(ValidationMsgs.EmailEmpty);
    }
    if (!password) {
      throw new ValidationError(ValidationMsgs.PasswordEmpty);
    }
    if (await AdminService.existsWithEmail(email)) {
      throw new ValidationError(ValidationMsgs.DuplicateEmail);
    }

    const user = new Admin(reqBody);
    user[TableFields.userType] = UserTypes.ADMIN;
    if (!user.isValidPassword(password)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }
    try {
      await user.save();
      return user;
    } catch (err) {
      if (err.code == 11000) {
        throw new ValidationError(ValidationMsgs.DuplicateEmail);
      }
      throw err;
    }
  };

  static saveAuthToken = async (userId, token) => {
    await Admin.updateOne(
      {
        [TableFields.ID]: userId,
      },
      {
        $push: {
          [TableFields.tokens]: { [TableFields.token]: token },
        },
      },
    );
  };

  static saveResetToken = async (user, token) => {
    user[TableFields.passwordResetToken] = token;
    await user.save();
  };

  static removeAuth = async (adminId, authToken) => {
    await Admin.updateOne(
      {
        [TableFields.ID]: adminId,
      },
      {
        $pull: {
          [TableFields.tokens]: { [TableFields.token]: authToken },
        },
      },
    );
  };

  static resetPassword = async (resetToken, newPassword) => {
    let user = await Admin.findOne({
      [TableFields.passwordResetToken]: resetToken,
    });

    if (!user) {
      throw new ValidationError(ValidationMsgs.InvalidToken);
    }

    if (!user[TableFields.isActive]) {
      throw new ValidationError(ValidationMsgs.UnableToForgotPassword);
    }

    if (!user.isValidPassword(newPassword)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }

    if (user[TableFields.passwordResetToken] == resetToken) {
      user[TableFields.password] = newPassword;
      user[TableFields.passwordResetToken] = "";
      user[TableFields.tokens] = [];
      return await user.save();
    } else {
      throw new ValidationError(ValidationMsgs.InvalidToken);
    }
  };

  static getUserById = (userId) => {
    return new ProjectionBuilder(async function () {
      return await Admin.findOne({ [TableFields.ID]: userId }, this);
    });
  };

  static getUserByEmail = (email) => {
    return new ProjectionBuilder(async function () {
      return await Admin.findOne({ [TableFields.email]: email }, this);
    });
  };

  static getUserByIdAndToken = (userId, token) => {
    return new ProjectionBuilder(async function () {
      return await Admin.findOne(
        {
          [TableFields.ID]: userId,
          [TableFields.tokens + "." + TableFields.token]: token,
        },
        this,
      );
    });
  };

  static updatePasswordAndInsertLatestToken = async (
    userObj,
    newPassword,
    token,
  ) => {
    userObj[TableFields.tokens] = [{ [TableFields.token]: token }];
    userObj[TableFields.password] = newPassword;
    await userObj.save();
  };
}

const ProjectionBuilder = class {
  constructor(methodToExecute) {
    const projection = {};
    this.withBasicInfo = () => {
      projection[TableFields.firstName] = 1;
      projection[TableFields.lastName] = 1;
      projection[TableFields.ID] = 1;
      projection[TableFields.email] = 1;
      projection[TableFields.countryCode] = 1;
      projection[TableFields.phoneNumber] = 1;
      projection[TableFields.isActive] = 1;
      return this;
    };
    this.withDeletedStatus = () => {
      projection[TableFields.deleted] = 1;
      projection[TableFields._deletedAt] = 1;
      return this;
    };
    this.withId = () => {
      projection[TableFields.ID] = 1;
      return this;
    };
    this.withPassword = () => {
      projection[TableFields.password] = 1;
      return this;
    };
    this.withEmail = () => {
      projection[TableFields.email] = 1;
      return this;
    };
    this.withUserType = () => {
      projection[TableFields.userType] = 1;
      return this;
    };
    this.withName = () => {
      projection[TableFields.firstName] = 1;
      projection[TableFields.lastName] = 1;
      return this;
    };
    this.withPhone = () => {
      projection[TableFields.countryCode] = 1;
      projection[TableFields.phoneNumber] = 1;
      return this;
    };
    this.withUnReadCounts = () => {
      projection[TableFields.unreadCounts] = 1;
      return this;
    }

    this.execute = async () => {
      return await methodToExecute.call(projection);
    };
  }
};

module.exports = AdminService;