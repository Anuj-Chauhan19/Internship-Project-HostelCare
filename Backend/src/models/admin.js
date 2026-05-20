const mongoose = require('mongoose');
const { TableName, TableFields, UserTypes, AdminRole, AuthTypes } = require('../utils/constants');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const adminSchema = new mongoose.Schema({
  [TableFields.userType]: { type: Number, default: UserTypes.ADMIN },

  [TableFields.firstName]: { type: String, required: true },
  [TableFields.lastName]: { type: String, required: true },

  [TableFields.email]: { type: String, required: true, unique: true },
  [TableFields.password]: { type: String, required: true },

  [TableFields.countryCode]: { type: String, default: '+91' },
  [TableFields.phoneNumber]: { type: String, required: true },

  [TableFields.role]: {
    type: Number,
    enum: Object.values(AdminRole),
    default: AdminRole.WARDEN
  },

  [TableFields.assignedBlock]: { type: String, default: 'All' },

  [TableFields.isActive]: { type: Boolean, default: true },

  [TableFields.tokens]: [{ [TableFields.token]: String }],
  [TableFields.passwordResetToken]: { type: String, default: '' },
  [TableFields.unreadCounts]: { type: Number, default: 0 }
}, { timestamps: true });

// Add instance method for password validation (placeholder)
adminSchema.methods.isValidPassword = function(password) {
  const regEx =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
  return regEx.test(password);
};

// Add instance method for validating password during login
adminSchema.methods.isValidAuth = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Add instance method for creating auth token
adminSchema.methods.createAuthToken = function() {
  const token = jwt.sign(
    {
      [TableFields.ID]: this[TableFields.ID].toString(),
      [TableFields.authType]: AuthTypes.Admin,
    },
    process.env.JWT_ADMIN,
    { expiresIn: "7d" },
  );
  return token;
};

adminSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this[TableFields.password]);
};

adminSchema.pre("save", async function (next) {
  if (this.isModified(TableFields.password)) {
    this[TableFields.password] = await bcrypt.hash(
      this[TableFields.password],
      12,
    );
  }
});

module.exports = mongoose.model(TableName.admin, adminSchema);
