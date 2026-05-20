const {
  TableFields,
  ValidationMsgs,
  UserTypes,
  AuthTypes,
  Gender,
} = require("../../utils/constants.js");
const Util = require("../../utils/util.js");
const ValidationError = require("../../utils/ValidationError.js");
const Student = require("../../models/student.js");
const StudentService = require("../../services/StudentService.js");

// Create new student - Only ADMIN can add students
exports.addStudent = async (req) => {
  try {
    // Verify that the requesting user is authenticated
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    // Auto-generate password if not provided by admin
    let generatedPassword = null;
    if (!req.body[TableFields.password]) {
      generatedPassword = Util.generatePassword();
      req.body[TableFields.password] = generatedPassword;
    }

    // Validate request data
    const validatedData = parseAndValidate(req.body, false);

    // Insert student record
    const studentUser = await StudentService.insertStudentRecord(validatedData);
    
    // Fetch the created student with basic info and without password
    const user = await StudentService.findByEmail(studentUser[TableFields.email])
      .withBasicInfo()
      .withAcademicDetails()
      .withHostelDetails()
      .withAddressDetails()
      .withParentDetails()
      .execute();

    return { 
      status: 201, 
      data: { 
        user, 
        message: generatedPassword ? `${ValidationMsgs.StudentAddedSuccess}. ${ValidationMsgs.PasswordGenerated}: ${generatedPassword}` : ValidationMsgs.StudentAddedSuccess,
        generatedPassword: generatedPassword, // Return generated password to admin for sharing with student
        enrollmentNumber: user[TableFields.enrollmentNumber] // Return enrollment number for reference
      } 
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Get student profile
exports.getProfile = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const user = await StudentService.getStudentById(req.user[TableFields.ID])
      .withAllDetails()
      .execute();

    if (!user) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    return { status: 200, data: { user } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Update student profile
exports.updateStudent = async (req) => {
  try {
    console.log("edit detail of student");

    const studentId = req.params[TableFields.ID];
    
    // Validate and parse update data
    const validatedData = parseAndValidate(req.body, true);

const result = await StudentService.existsWithEmail(validatedData[TableFields.email], studentId);

        if (await StudentService.existsWithEmail(validatedData[TableFields.email], studentId)) {
          throw new ValidationError(ValidationMsgs.DuplicateEmail);
        }
      

    const user = await StudentService.updateStudent(studentId, validatedData);

    if (!user) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    return { status: 200, data: { user, message: "Profile updated successfully" } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

exports.listStudent = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const filter = { ...req.query };
    const list = await StudentService.listStudents(filter).withAllDetails().execute();

    return { status: 200, data: { list, message: "Student list...." } };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

exports.statusChange = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const recordId = req.params[TableFields.ID];
    const active = Util.parseBoolean(req.body.active);

    const record = await StudentService.getUserById(recordId).withActive().execute();

    if (!record || record[TableFields.deleted]) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    if (record[TableFields.active] !== active) {
      await StudentService.statusChange(record[TableFields.ID], active);
    }

    return {
      status: 200,
      data: {
        message: `Student has been ${active ? "activated" : "deactivated"} successfully`,
        isActive: active,
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

exports.deleteStudent = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const recordId = req.params[TableFields.ID];

    if (!(await StudentService.recordExists(recordId))) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    const result = await StudentService.deleteStudentStatus(recordId);

    if (!result) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    return {
      status: 200,
      data: {
        message: "Student soft deleted successfully",
        record: result,
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

exports.restoreStudent = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const recordId = req.params[TableFields.ID];

    if (!(await StudentService.deletedRecordExists(recordId))) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    const result = await StudentService.restoreStudent(recordId);

    if (!result) {
      throw new ValidationError(ValidationMsgs.StudentNotFound);
    }

    return {
      status: 200,
      data: {
        message: "Student restored successfully",
        record: result,
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

/**
 * Parse and validate student data
 * @param {Object} reqBody - Request body to validate
 * @param {Boolean} isUpdate - Flag to indicate if this is an update operation (optional fields)
 * @returns {Object} - Validated and sanitized data
 * @throws {ValidationError} - If validation fails
 */
const parseAndValidate = (reqBody, isUpdate = false) => {
  const validatedData = { ...reqBody };

  // Validate email (required for new records)
  if (!isUpdate || validatedData[TableFields.email]) {
    let email = validatedData[TableFields.email];
    if (!email) {
      throw new ValidationError(ValidationMsgs.EmailEmpty);
    }
    validatedData[TableFields.email] = (email + "").trim().toLowerCase();
  }

  // Validate password (auto-generated for new records if not provided by admin)
  if (validatedData[TableFields.password]) {
    const password = validatedData[TableFields.password];
    if (!password.trim()) {
      throw new ValidationError(ValidationMsgs.PasswordEmpty);
    }
  } else if (!isUpdate) {
    // For new records, password must exist
    throw new ValidationError(ValidationMsgs.PasswordEmpty);
  }

  // Validate first name (required for new records)
  if (!isUpdate || validatedData[TableFields.firstName]) {
    const firstName = validatedData[TableFields.firstName];
    if (!firstName) {
      throw new ValidationError(ValidationMsgs.FirstNameEmpty);
    }
  }

  // Validate last name (required for new records)
  if (!isUpdate || validatedData[TableFields.lastName]) {
    const lastName = validatedData[TableFields.lastName];
    if (!lastName) {
      throw new ValidationError(ValidationMsgs.LastNameEmpty);
    }
  }

  // Validate birthdate (required for new records)
  if (!isUpdate || validatedData[TableFields.birthdate]) {
    const birthdate = validatedData[TableFields.birthdate];
    if (!birthdate) {
      throw new ValidationError(ValidationMsgs.BirthdateEmpty);
    }
    // Ensure it's a valid date
    const date = new Date(birthdate);
    if (isNaN(date.getTime())) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }
  }

  // Validate gender (required for new records)
  if (!isUpdate || validatedData[TableFields.gender]) {
    const gender = validatedData[TableFields.gender];
    if (!gender) {
      throw new ValidationError(ValidationMsgs.GenderEmpty);
    }
    if (![Gender.MALE, Gender.FEMALE, Gender.OTHER].includes(gender)) {
      throw new ValidationError(ValidationMsgs.InvalidGender);
    }
  }

  // Validate phone number (required for new records)
  if (!isUpdate || validatedData[TableFields.phoneNumber]) {
    const phoneNumber = validatedData[TableFields.phoneNumber];
    if (!phoneNumber) {
      throw new ValidationError(ValidationMsgs.PhoneNumberEmpty);
    }
  }

  // Validate country code (required for new records)
  if (!isUpdate || validatedData[TableFields.countryCode]) {
    const countryCode = validatedData[TableFields.countryCode];
    if (!countryCode) {
      throw new ValidationError(ValidationMsgs.CountryCodeEmpty);
    }
  }

  // Validate parents info (required for new records)
  if (!isUpdate || validatedData[TableFields.parents]) {
    const parents = validatedData[TableFields.parents];
    if (!parents) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }
    if (!parents[TableFields.fatherName]) {
      throw new ValidationError(ValidationMsgs.FatherNameEmpty);
    }
    if (!parents[TableFields.motherName]) {
      throw new ValidationError(ValidationMsgs.MotherNameEmpty);
    }
    if (!parents[TableFields.parentContact]) {
      throw new ValidationError(ValidationMsgs.ParentContactEmpty);
    }
  }

  // Validate address info (required for new records)
  if (!isUpdate || validatedData[TableFields.address]) {
    const address = validatedData[TableFields.address];
    if (!address) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }
    if (!address[TableFields.street]) {
      throw new ValidationError(ValidationMsgs.StreetEmpty);
    }
    if (!address[TableFields.city]) {
      throw new ValidationError(ValidationMsgs.CityEmpty);
    }
    if (!address[TableFields.state]) {
      throw new ValidationError(ValidationMsgs.StateEmpty);
    }
    if (!address[TableFields.pincode]) {
      throw new ValidationError(ValidationMsgs.PincodeEmpty);
    }
  }

  // Validate academic details (required for new records)
  if (!isUpdate || validatedData[TableFields.academicDetails]) {
    const academicDetails = validatedData[TableFields.academicDetails];
    if (!academicDetails) {
      throw new ValidationError(ValidationMsgs.ParametersError);
    }
    if (!academicDetails[TableFields.course]) {
      throw new ValidationError(ValidationMsgs.CourseEmpty);
    }
    if (!academicDetails[TableFields.year]) {
      throw new ValidationError(ValidationMsgs.YearEmpty);
    }
    if (academicDetails[TableFields.year] < 1 || academicDetails[TableFields.year] > 4) {
      throw new ValidationError(ValidationMsgs.InvalidYear);
    }
    if (!academicDetails[TableFields.joinDate]) {
      throw new ValidationError(ValidationMsgs.JoinDateEmpty);
    }
  }

  // Validate block and room number (required for new records)
  if (!isUpdate || validatedData[TableFields.block]) {
    const block = validatedData[TableFields.block];
    if (!block) {
      throw new ValidationError(ValidationMsgs.BlockEmpty);
    }
  }

  if (!isUpdate || validatedData[TableFields.roomNumber]) {
    const roomNumber = validatedData[TableFields.roomNumber];
    if (!roomNumber) {
      throw new ValidationError(ValidationMsgs.RoomNumberEmpty);
    }
  }

  return validatedData;
};
