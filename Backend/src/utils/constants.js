// constants.js

const TableName = (function () {
  function TableName() {}
  TableName.student = 'Student';
  TableName.complaint = 'Complaint';
  TableName.admin = 'Admin';
  return TableName;
})();

const AuthTypes = (function () {
    function types() { }
    types.Admin = 1;
    types.Student = 2;
    return types;
})();

const TableFields = (function () {
  function TableFields() {}

  // Shared Fields
  TableFields.ID = '_id';
  TableFields.authType = "authType";
  TableFields.userType = 'userType';
  TableFields.isActive = 'isActive';
  TableFields.email = 'email';
  TableFields.password = 'password';
  TableFields.tokens = 'tokens';
  TableFields.token = 'token';
  TableFields.passwordResetToken = 'passwordResetToken';
  TableFields.unreadCounts = 'unreadCounts';

  // Nested Object Names
  TableFields.name = 'name';
  TableFields.phone = 'phone';
  TableFields.parents = 'parents';
  TableFields.address = 'address';
  TableFields.academicDetails = 'academicDetails';
  TableFields.hostelDetails = 'hostelDetails';

  // Name Fields
  TableFields.firstName = 'firstName';
  TableFields.middleName = 'middleName';
  TableFields.lastName = 'lastName';
  TableFields.birthdate = 'birthdate';
  TableFields.gender = 'gender';
  TableFields.name_ = 'name'; // For compatibility

  // Phone Fields
  TableFields.countryCode = 'countryCode';
  TableFields.phoneNumber = 'phoneNumber';
  TableFields.phoneCountry = 'countryCode';

  // Parent Fields
  TableFields.fatherName = 'fatherName';
  TableFields.motherName = 'motherName';
  TableFields.parentContact = 'parentContact';
  TableFields.parentEmail = 'parentEmail';

  // Address Fields
  TableFields.street = 'street';
  TableFields.city = 'city';
  TableFields.state = 'state';
  TableFields.pincode = 'pincode';
  TableFields.country = 'country';

  // Academic Details Fields
  TableFields.course = 'course';
  TableFields.year = 'year';
  TableFields.joinDate = 'joinDate';

  // Hostel Details Fields
  TableFields.block = 'block';
  TableFields.roomNumber = 'roomNumber';
  TableFields.enrollmentNumber = 'enrollmentNumber';

  // Complaint Fields
  TableFields.reference = 'reference';
  TableFields.title = 'title';
  TableFields.category = 'category';
  TableFields.priorityLevel = 'priorityLevel';
  TableFields.description = 'description';
  TableFields.status = 'status';
  TableFields.adminNotes = 'adminNotes';
  TableFields.assignedTo = 'assignedTo';

  // Admin Fields
  TableFields.role = 'role';
  TableFields.assignedBlock = 'assignedBlock';

  TableFields.student = 'student';
  TableFields.deleted = 'deleted';
  TableFields.deletedAt = 'deletedAt';
  TableFields._deletedAt = 'deletedAt';
  TableFields.active = 'isActive';
  TableFields.UserTypes = 'userType';
  TableFields.createdAt = 'createdAt';
  TableFields.updatedAt  = 'updatedAt';

  return TableFields;
})();

// Numeric Enums
const UserTypes = {
  ADMIN: 1,
  STUDENT: 2
};

const AdminRole = {
  SUPER_ADMIN: 1,
  MAINTENANCE_STAFF: 2
};

const Gender = {
  MALE: 1,
  FEMALE: 2,
  OTHER: 3
};

const ComplaintCategory = {
  MAINTENANCE: 1,
  PLUMBING: 2,
  FOOD_MESS: 3,
  SECURITY: 4,
  CLEANLINESS: 5,
  WIFI_INTERNET: 6,
  ELECTRICITY: 7,
  WATER_SUPPLY: 8,
  ROOMMATE_ISSUE: 9,
  STAFF_BEHAVIOR: 10,
  OTHER: 11
};

const PriorityLevel = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
};

const ComplaintStatus = {
  PENDING: 1,
  IN_PROGRESS: 2,
  RESOLVED: 3,
  REJECTED: 4
};

const ValidationMsgs = {
  EmailEmpty: 'Email is required',
  PasswordEmpty: 'Password is required',
  DuplicateEmail: 'Email already exists',
  PasswordInvalid: 'Password does not meet requirements',
  InvalidToken: 'Invalid reset token',
  UnableToForgotPassword: 'Unable to reset password',
  UnableToLogin: 'Invalid email or password',
  AccountNotRegisteredWithEmail: 'Account not registered with this email',
  ResetToken: 'Reset token is required',
  NewPasswordEmpty: 'New password is required',
  ConfirmPasswordNotMatched: 'Passwords do not match',
  ParametersError: 'Missing required parameters',
  PasswordNotBeSameAsOld: 'New password cannot be same as old password',
  OldPasswordIncorrect: 'Old password is incorrect',
  AdminNotFound: 'Admin not found',
  AdminDeleted: 'Admin deleted successfully',
  UnauthorizedAccess: 'Unauthorized access',
  SuperAdminExist: 'Super-admin exist can not create now',
  OnlySuperAdminCanAddAdmin: 'Only Super Admin can create new admins',
  SuperAdminRoleRequired: 'Super Admin role is required for this action',
  // Student specific validations
  FirstNameEmpty: 'First name is required',
  LastNameEmpty: 'Last name is required',
  PhoneNumberEmpty: 'Phone number is required',
  CountryCodeEmpty: 'Country code is required',
  FatherNameEmpty: 'Father name is required',
  MotherNameEmpty: 'Mother name is required',
  ParentContactEmpty: 'Parent contact is required',
  StreetEmpty: 'Street address is required',
  CityEmpty: 'City is required',
  StateEmpty: 'State is required',
  PincodeEmpty: 'Pincode is required',
  CourseEmpty: 'Course is required',
  YearEmpty: 'Year is required',
  JoinDateEmpty: 'Join date is required',
  BlockEmpty: 'Block is required',
  RoomNumberEmpty: 'Room number is required',
  InvalidYear: 'Year must be between 1 and 4',
  StudentNotFound: 'Student not found',
  BirthdateEmpty: 'Birthdate is required',
  GenderEmpty: 'Gender is required',
  InvalidGender: 'Gender must be Male, Female, or Other',
  RecordNotFound: 'Record not found',
  StudentAddedSuccess: 'Student added successfully',
  PasswordGenerated: 'Password auto-generated for student'
};

module.exports = {
  TableName,
  TableFields,
  UserTypes,
  AdminRole,
  Gender,
  ComplaintCategory,
  PriorityLevel,
  ComplaintStatus,
  ValidationMsgs,
  AuthTypes
};