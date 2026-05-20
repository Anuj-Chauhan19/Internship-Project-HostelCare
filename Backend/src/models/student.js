const mongoose = require('mongoose');
const { TableName, TableFields, UserTypes, AuthTypes, Gender } = require('../utils/constants');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const studentSchema = new mongoose.Schema({
  [TableFields.userType]: { type: Number, default: UserTypes.STUDENT },

  [TableFields.firstName]: { type: String, required: true },
  [TableFields.middleName]: { type: String, default: '' },
  [TableFields.lastName]: { type: String, required: true },
  [TableFields.birthdate]: { type: Date, required: true },
  [TableFields.gender]: { type: Number, required: true, enum: [Gender.MALE, Gender.FEMALE, Gender.OTHER] },

  [TableFields.email]: { type: String, required: true, unique: true },
  [TableFields.password]: { type: String, required: true },

  [TableFields.countryCode]: { type: String, required: true, default: '+91' },
  [TableFields.phoneNumber]: { type: String, required: true },

  [TableFields.parents]: {
    [TableFields.fatherName]: { type: String, required: true },
    [TableFields.motherName]: { type: String, required: true },
    [TableFields.parentContact]: { type: String, required: true },
    [TableFields.parentEmail]: { type: String }
  },

  [TableFields.address]: {
    [TableFields.street]: { type: String, required: true },
    [TableFields.city]: { type: String, required: true },
    [TableFields.state]: { type: String, required: true },
    [TableFields.pincode]: { type: String, required: true },
    [TableFields.country]: { type: String, default: 'India' }
  },

  [TableFields.academicDetails]: {
    [TableFields.course]: { type: String, required: true },
    [TableFields.year]: { type: Number, required: true, enum: [1, 2, 3, 4] },
    [TableFields.joinDate]: { type: Date, required: true }
  },

  [TableFields.block]: { type: String, required: true },
  [TableFields.roomNumber]: { type: String, required: true },
  [TableFields.enrollmentNumber]: { type: String, unique: true, sparse: true },

  [TableFields.isActive]: { type: Boolean, default: true },
  [TableFields.deleted]: {type: Boolean, default: false},
  [TableFields.deletedAt]: {type: Date},
  [TableFields.tokens]: [{ [TableFields.token]: String }],
  [TableFields.passwordResetToken]: { type: String, default: '' }
}, { timestamps: true });

// Add instance method for password validation
studentSchema.methods.isValidPassword = function(password) {
  const regEx =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
  return regEx.test(password);
};

// Add instance method for validating password during login
studentSchema.methods.isValidAuth = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Add instance method for creating auth token
studentSchema.methods.createAuthToken = function() {
  const token = jwt.sign(
    {
      [TableFields.ID]: this[TableFields.ID].toString(),
      [TableFields.authType]: AuthTypes.Student,
    },
    process.env.JWT_STUDENT ,
    { expiresIn: "7d" },
  );
  return token;
};

studentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this[TableFields.password]);
};

studentSchema.pre("save", async function (next) {
  if (this.isModified(TableFields.password)) {
    this[TableFields.password] = await bcrypt.hash(
      this[TableFields.password],
      12,
    );
  }
});

module.exports = mongoose.model(TableName.student, studentSchema);
