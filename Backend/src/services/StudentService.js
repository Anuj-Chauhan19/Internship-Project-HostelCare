const {
  TableFields,
  ValidationMsgs,
  UserTypes,
} = require("../utils/constants.js");
const Util = require("../utils/util.js");
const ValidationError = require("../utils/ValidationError.js");
const Student = require("../models/student.js");
const CounterService = require("./CounterService.js");
const { MongoUtil } = require("../models/mongoose.js");

class StudentService {
  static getAllStudents = () => {
    return new ProjectionBuilder(async function () {
      return await Student.find({ [TableFields.deleted]: false }, this);
    });
  };

  static getStudentById = (id) => {
    return new ProjectionBuilder(async function () {
      return await Student.findById(id, this);
    });
  };

  static createStudent = async (studentData) => {
    return await StudentService.insertStudentRecord(studentData);
  };

  static updateStudent = async (id, updateData) => {
    return await Student.findByIdAndUpdate(id, updateData, { new: true });
  };

  static deleteStudent = async (id) => {
    return await Student.findByIdAndDelete(id);
  };

  static statusChange = async (id, active) => {
    return await Student.findByIdAndUpdate(
      id,
      { [TableFields.isActive]: active },
      { new: true },
    );
  };

  static recordExists = async (id) => {
    return await Student.exists({
      [TableFields.ID]: id,
      [TableFields.deleted]: { $ne: true },
    });
  };

  static deletedRecordExists = async (id) => {
    return await Student.exists({
      [TableFields.ID]: id,
      [TableFields.deleted]: true,
    });
  };

  static deleteStudentStatus = async (id) => {
    return await Student.findOneAndUpdate(
      {
        [TableFields.ID]: id,
        [TableFields.deleted]: { $ne: true },
      },
      {
        [TableFields.deleted]: true,
        [TableFields.deletedAt]: new Date(),
      },
      { new: true },
    );
  };

  static restoreStudent = async (id) => {
    return await Student.findOneAndUpdate(
      {
        [TableFields.ID]: id,
        [TableFields.deleted]: true,
      },
      {
        [TableFields.deleted]: false,
        [TableFields.deletedAt]: null,
      },
      { new: true },
    );
  };


  static findByEmail = (email) => {
    return new ProjectionBuilder(async function () {
      const user = await Student.findOne({ [TableFields.email]: email }, this);
      return user;
    });
  };

  static existsWithEmail = async (email,exceptionId) => {
    const result = await Student.exists({
      [TableFields.email]: email,
      ...(exceptionId
        ? {
            [TableFields.ID]: { $ne: MongoUtil.toObjectId(exceptionId) },
          }
        : {}),
    });
    return result;
  };

  static insertStudentRecord = async (reqBody) => {
    let email = reqBody[TableFields.email];
    email = (email + "").trim().toLowerCase();

    // Check if email already exists
    if (await StudentService.existsWithEmail(email)) {
      throw new ValidationError(ValidationMsgs.DuplicateEmail);
    }

    // Create new student record
    const user = new Student(reqBody);
    user[TableFields.userType] = UserTypes.STUDENT;

    // Validate password requirements
    const password = reqBody[TableFields.password];
    if (!user.isValidPassword(password)) {
      throw new ValidationError(ValidationMsgs.PasswordInvalid);
    }

    try {
      // Generate enrollment number before saving
      const block = reqBody[TableFields.block];
      const counterName = `enrollment-block-${block}`;
      const sequenceNumber = await CounterService.getNextSequenceNumber(counterName);
      const enrollmentNumber = Util.generateEnrollmentNumber(block, sequenceNumber);
      
      user[TableFields.enrollmentNumber] = enrollmentNumber;
      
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
    await Student.updateOne(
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

  static removeAuth = async (studentId, authToken) => {
    await Student.updateOne(
      {
        [TableFields.ID]: studentId,
      },
      {
        $pull: {
          [TableFields.tokens]: { [TableFields.token]: authToken },
        },
      },
    );
  };

  static getUserById = (userId) => {
    return new ProjectionBuilder(async function () {
      return await Student.findOne({ [TableFields.ID]: userId }, this);
    });
  };

  static getUserByEmail = (email) => {
    return new ProjectionBuilder(async function () {
      return await Student.findOne({ [TableFields.email]: email }, this);
    });
  };

  static getUserByIdAndToken = (userId, token) => {
    return new ProjectionBuilder(async function () {
      return await Student.findOne(
        {
          [TableFields.ID]: userId,
          [TableFields.tokens + "." + TableFields.token]: token,
        },
        this,
      );
    });
  };

  static listStudents = (filter = {}) => {
    return new ProjectionBuilder(async function () {
      let limit = filter.limit || 0;
      let skip = filter.skip || 0;
      let sortKey = filter.sortKey || TableFields.enrollmentNumber;
      let sortOrder = filter.sortOrder || 1;
      let needCount = Util.parseBoolean(filter.needCount);

      // Initialize search query
      let searchQuery = {};


      // Filter by block
      if (filter.block) {
        searchQuery[TableFields.block] = filter.block.toUpperCase();
      }

      // Filter by active status
      if (filter.isActive !== undefined && filter.isActive !== null && filter.isActive !== "") {
        searchQuery[TableFields.isActive] = Util.parseBoolean(filter.isActive);
      }


      // Filter by year
      if (filter.year) {
        searchQuery[TableFields.academicDetails + "." + TableFields.year] = parseInt(filter.year);
      }

  
    

      // Handle deletion status
      const deleted = Util.parseBoolean(filter.deleted);
      if (deleted) {
        searchQuery[TableFields.deleted] = true;
      } else {
        searchQuery[TableFields.deleted] = { $ne: true };
      }

      // Search term - searches across multiple fields
      let searchTerm = filter.searchTerm;
      if (searchTerm) {
        searchQuery["$or"] = [
          {
            [TableFields.firstName]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.lastName]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.middleName]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.enrollmentNumber]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.email]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.phoneNumber]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.address + "." + TableFields.city]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.address + "." + TableFields.state]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.address + "." + TableFields.country]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.address + "." + TableFields.street]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.block]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.academicDetails + "." + TableFields.course]: {
              $regex: Util.wrapWithRegexQry(searchTerm),
              $options: "i",
            },
          },
        ];
      }

      // Execute query with pagination and sorting
      return await Promise.all([
        needCount ? Student.countDocuments(searchQuery) : undefined,
        Student.find(searchQuery, this)
          .limit(parseInt(limit))
          .skip(parseInt(skip))
          .sort({ [sortKey]: parseInt(sortOrder) }),
      ]).then(([total, records]) => ({ total, records }));
    });
  };
}

const ProjectionBuilder = class {
  constructor(methodToExecute) {
    const projection = {};
    this.withBasicInfo = () => {
      projection[TableFields.firstName] = 1;
      projection[TableFields.lastName] = 1;
      projection[TableFields.birthdate] = 1;
      projection[TableFields.gender] = 1;
      projection[TableFields.ID] = 1;
      projection[TableFields.email] = 1;
      projection[TableFields.countryCode] = 1;
      projection[TableFields.phoneNumber] = 1;
      projection[TableFields.isActive] = 1;
      projection[TableFields.enrollmentNumber] = 1;
      projection[TableFields.block] = 1;
      projection[TableFields.roomNumber] = 1;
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
    this.withActive = () => {
      projection[TableFields.isActive] = 1;
      projection[TableFields.deleted] = 1;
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
    this.withAcademicDetails = () => {
      projection[TableFields.academicDetails] = 1;
      return this;
    };
    this.withHostelDetails = () => {
      projection[TableFields.block] = 1;
      projection[TableFields.roomNumber] = 1;
      projection[TableFields.enrollmentNumber] = 1;
      return this;
    };
    this.withAddressDetails = () => {
      projection[TableFields.address] = 1;
      return this;
    };
    this.withParentDetails = () => {
      projection[TableFields.parents] = 1;
      return this;
    };
    this.withAllDetails = () => {
      projection[TableFields.firstName] = 1;
      projection[TableFields.lastName] = 1;
      projection[TableFields.middleName] = 1;
      projection[TableFields.birthdate] = 1;
      projection[TableFields.gender] = 1;
      projection[TableFields.ID] = 1;
      projection[TableFields.email] = 1;
      projection[TableFields.countryCode] = 1;
      projection[TableFields.phoneNumber] = 1;
      projection[TableFields.isActive] = 1;
      projection[TableFields.parents] = 1;
      projection[TableFields.address] = 1;
      projection[TableFields.academicDetails] = 1;
      projection[TableFields.block] = 1;
      projection[TableFields.roomNumber] = 1;
      projection[TableFields.enrollmentNumber] = 1;
      return this;
    };

    this.execute = async () => {
      return await methodToExecute.call(projection);
    };
  }
};

module.exports = StudentService;
