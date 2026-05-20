const {
  TableFields,
  ValidationMsgs,
  ComplaintCategory,
  PriorityLevel,
  ComplaintStatus,
  AuthTypes,
} = require("../../utils/constants.js");
const Util = require("../../utils/util.js");
const ValidationError = require("../../utils/ValidationError.js");
const Complaint = require("../../models/complaint.js");
const ComplaintService = require("../../services/ComplaintService.js");

// Student: Add new complaint
exports.addComplaint = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }


    if (req.user[TableFields.authType] !== AuthTypes.Student) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const validatedData = parseAndValidateComplaint(req.body, false);
    validatedData[TableFields.student] = req.user[TableFields.ID];

    const duplicateExists = await ComplaintService.hasOpenDuplicateComplaint(
      req.user[TableFields.ID],
      validatedData,
    );

    if (duplicateExists) {
      throw new ValidationError(
        "You already have an open complaint with the same title and category. Please wait until its status changes before submitting again."
      );
    }

    const complaint = await ComplaintService.createComplaint(validatedData);

    return {
      status: 201,
      data: {
        complaint,
        message: "Complaint submitted successfully",
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Student: Edit complaint (only if status is PENDING)
exports.editComplaint = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Student) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const complaintId = req.params[TableFields.ID];

    if (!(await ComplaintService.canStudentEditComplaint(complaintId, req.user[TableFields.ID]))) {
      throw new ValidationError("Complaint cannot be edited. Status has changed or not found.");
    }

    const validatedData = parseAndValidateComplaint(req.body, true);

    const complaint = await ComplaintService.updateComplaint(complaintId, validatedData);

    if (!complaint) {
      throw new ValidationError(ValidationMsgs.RecordNotFound);
    }

    return {
      status: 200,
      data: {
        complaint,
        message: "Complaint updated successfully",
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Student: List own complaints
exports.listStudentComplaints = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Student) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const filter = { ...req.query };
    const result = await ComplaintService.getComplaintsByStudent(req.user[TableFields.ID], filter).withAllDetails().execute();

    return {
      status: 200,
      data: {
        complaints: result.records,
        total: result.total,
        message: "Complaints retrieved successfully",
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Admin: Edit complaint (change status, assignedTo, adminNotes)
exports.adminEditComplaint = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const complaintId = req.params[TableFields.ID];
    const updateData = {};

    // Only allow updating status, assignedTo, adminNotes
    if (req.body[TableFields.status] !== undefined) {
      const status = parseInt(req.body[TableFields.status]);
      if (!Object.values(ComplaintStatus).includes(status)) {
        throw new ValidationError("Invalid status value");
      }
      updateData[TableFields.status] = status;
    }

    if (req.body[TableFields.assignedTo] !== undefined) {
      updateData[TableFields.assignedTo] = req.body[TableFields.assignedTo];
    }

    if (req.body[TableFields.adminNotes] !== undefined) {
      updateData[TableFields.adminNotes] = req.body[TableFields.adminNotes];
    }

    const complaint = await ComplaintService.updateComplaint(complaintId, updateData);

    if (!complaint) {
      throw new ValidationError(ValidationMsgs.RecordNotFound);
    }

    return {
      status: 200,
      data: {
        complaint,
        message: "Complaint updated successfully",
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Admin: List all complaints
exports.listAllComplaints = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    if (req.user[TableFields.authType] !== AuthTypes.Admin) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const filter = { ...req.query };
    const result = await ComplaintService.getAllComplaints(filter).withAllDetails().execute();
console.log(result);
    return {
      status: 200,
      data: {
        complaints: result.records,
        total: result.total,
        message: "All complaints retrieved successfully",
      },
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { status: 400, error: error.message };
    }
    return { status: 500, error: error.message };
  }
};

// Get single complaint details
exports.getComplaintDetails = async (req) => {
  try {
    if (!req.user) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    const complaintId = req.params[TableFields.ID];
    const complaint = await ComplaintService.getComplaintById(complaintId).withAllDetails().execute();

    if (!complaint) {
      throw new ValidationError(ValidationMsgs.RecordNotFound);
    }

    // Check if student owns this complaint or if admin
    if (req.user[TableFields.authType] === AuthTypes.Student &&
        complaint[TableFields.student][TableFields.ID].toString() !== req.user[TableFields.ID]) {
      throw new ValidationError(ValidationMsgs.UnauthorizedAccess);
    }

    return {
      status: 200,
      data: {
        complaint,
        message: "Complaint details retrieved successfully",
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
 * Parse and validate complaint data
 * @param {Object} reqBody - Request body to validate
 * @param {Boolean} isUpdate - Flag to indicate if this is an update operation
 * @returns {Object} - Validated and sanitized data
 * @throws {ValidationError} - If validation fails
 */
const parseAndValidateComplaint = (reqBody, isUpdate = false) => {
  const validatedData = { ...reqBody };

  // Validate title
  if (!isUpdate || validatedData[TableFields.title]) {
    const title = validatedData[TableFields.title];
    if (!title || !title.trim()) {
      throw new ValidationError("Title is required");
    }
    validatedData[TableFields.title] = title.trim();
  }

  // Validate category
  if (!isUpdate || validatedData[TableFields.category] !== undefined) {
    const category = parseInt(validatedData[TableFields.category]);
    if (!Object.values(ComplaintCategory).includes(category)) {
      throw new ValidationError("Invalid category");
    }
    validatedData[TableFields.category] = category;
  }

  // Validate priority level
  if (!isUpdate || validatedData[TableFields.priorityLevel] !== undefined) {
    const priority = parseInt(validatedData[TableFields.priorityLevel]);
    if (!Object.values(PriorityLevel).includes(priority)) {
      throw new ValidationError("Invalid priority level");
    }
    validatedData[TableFields.priorityLevel] = priority;
  }

  // Validate description
  if (!isUpdate || validatedData[TableFields.description]) {
    const description = validatedData[TableFields.description];
    if (!description || !description.trim()) {
      throw new ValidationError("Description is required");
    }
    validatedData[TableFields.description] = description.trim();
  }

  return validatedData;
};