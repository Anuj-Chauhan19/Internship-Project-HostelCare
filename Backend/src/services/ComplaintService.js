const {
  TableFields,
  ValidationMsgs,
  ComplaintCategory,
  PriorityLevel,
  ComplaintStatus,
  AdminRole,
} = require("../utils/constants.js");
const Util = require("../utils/util.js");
const ValidationError = require("../utils/ValidationError.js");
const Complaint = require("../models/complaint.js");
const Admin = require("../models/admin.js");
const { MongoUtil } = require("../models/mongoose.js");

class ComplaintService {
  static createComplaint = async (complaintData) => {
    const complaint = new Complaint(complaintData);
    return await complaint.save();
  };

  static hasOpenDuplicateComplaint = async (studentId, complaintData) => {
    return await Complaint.exists({
      [TableFields.student]: studentId,
      [TableFields.status]: { $in: [ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS] },
      [TableFields.title]: complaintData[TableFields.title],
      [TableFields.category]: complaintData[TableFields.category],
    });
  };

  static updateComplaint = async (id, updateData) => {
    return await Complaint.findByIdAndUpdate(id, updateData, { new: true });
  };

  static getComplaintById = (id) => {
    return new ProjectionBuilder(async function () {
      return await Complaint.findById(id, this).populate(TableFields.student, 'firstName lastName enrollmentNumber').populate(TableFields.assignedTo, 'firstName lastName');
    });
  };

  static getComplaintsByStudent = (studentId, filter = {}) => {
    return new ProjectionBuilder(async function () {
      let limit = filter.limit || 0;
      let skip = filter.skip || 0;
      let sortKey = filter.sortKey || 'createdAt';
      let sortOrder = filter.sortOrder || -1;

      let searchQuery = { [TableFields.student]: studentId };

      // Filter by status
      if (filter.status !== undefined && filter.status !== null && filter.status !== "") {
        searchQuery[TableFields.status] = parseInt(filter.status);
      }

      // Filter by category
      if (filter.category) {
        searchQuery[TableFields.category] = parseInt(filter.category);
      }

      // Search term
      if (filter.searchTerm) {
        searchQuery["$or"] = [
          {
            [TableFields.title]: {
              $regex: Util.wrapWithRegexQry(filter.searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.description]: {
              $regex: Util.wrapWithRegexQry(filter.searchTerm),
              $options: "i",
            },
          },
        ];
      }

      return await Promise.all([
        limit ? Complaint.countDocuments(searchQuery) : undefined,
        Complaint.find(searchQuery, this)
          .limit(parseInt(limit))
          .skip(parseInt(skip))
          .sort({ [sortKey]: parseInt(sortOrder) })
          .populate(TableFields.student, 'firstName lastName enrollmentNumber')
          .populate(TableFields.assignedTo, 'firstName lastName'),
      ]).then(([total, records]) => ({ total, records }));
    });
  };

  static getAllComplaints = (filter = {}) => {
    return new ProjectionBuilder(async function () {
      let limit = filter.limit || 0;
      let skip = filter.skip || 0;
      let sortKey = filter.sortKey || 'createdAt';
      let sortOrder = filter.sortOrder || -1;

      let searchQuery = {};

      // Filter by status
      if (filter.status !== undefined && filter.status !== null && filter.status !== "") {
        searchQuery[TableFields.status] = parseInt(filter.status);
      }

      // Filter by category
      if (filter.category) {
        searchQuery[TableFields.category] = parseInt(filter.category);
      }

      // Filter by assigned admin
      if (filter.assignedTo) {
        searchQuery[TableFields.assignedTo] = filter.assignedTo;
      }

      // Filter by student
      if (filter.studentId) {
        searchQuery[TableFields.student] = filter.studentId;
      }

      // Search term
      if (filter.searchTerm) {
        searchQuery["$or"] = [
          {
            [TableFields.title]: {
              $regex: Util.wrapWithRegexQry(filter.searchTerm),
              $options: "i",
            },
          },
          {
            [TableFields.description]: {
              $regex: Util.wrapWithRegexQry(filter.searchTerm),
              $options: "i",
            },
          },
        ];
      }

      return await Promise.all([
        limit ? Complaint.countDocuments(searchQuery) : undefined,
        Complaint.find(searchQuery, this)
          .limit(parseInt(limit))
          .skip(parseInt(skip))
          .sort({ [sortKey]: parseInt(sortOrder) })
          .populate(TableFields.student, 'firstName lastName enrollmentNumber block')
          .populate(TableFields.assignedTo, 'firstName lastName'),
      ]).then(([total, records]) => ({ total, records }));
    });
  };

  static canStudentEditComplaint = async (complaintId, studentId) => {
    const complaint = await Complaint.findById(complaintId);
    return complaint && complaint[TableFields.student].toString() === studentId.toString() && complaint[TableFields.status] === ComplaintStatus.PENDING;
  };

  // Get available maintenance staff to assign complaint
  static getAvailableMaintenanceStaff = async () => {
    const maintenanceStaff = await Admin.findOne({
      [TableFields.role]: AdminRole.MAINTENANCE_STAFF,
      [TableFields.isActive]: true
    });
    return maintenanceStaff ? maintenanceStaff[TableFields.ID] : null;
  };
}

const ProjectionBuilder = class {
  constructor(methodToExecute) {
    const projection = {};
    this.withBasicInfo = () => {
      projection[TableFields.title] = 1;
      projection[TableFields.category] = 1;
      projection[TableFields.priorityLevel] = 1;
      projection[TableFields.status] = 1;
      projection[TableFields.createdAt] = 1;
      projection[TableFields.updatedAt] = 1;
      return this;
    };
    this.withAllDetails = () => {
      projection[TableFields.title] = 1;
      projection[TableFields.category] = 1;
      projection[TableFields.priorityLevel] = 1;
      projection[TableFields.description] = 1;
      projection[TableFields.status] = 1;
      projection[TableFields.adminNotes] = 1;
      projection[TableFields.assignedTo] = 1;
      projection[TableFields.student] = 1;
      projection[TableFields.createdAt] = 1;
      projection[TableFields.updatedAt] = 1;
      return this;
    };
    this.execute = async () => {
      return await methodToExecute.call(projection);
    };
  }
};

module.exports = ComplaintService;