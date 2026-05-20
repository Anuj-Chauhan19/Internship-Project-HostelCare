const mongoose = require('mongoose');
const { 
  TableName, 
  TableFields, 
  ComplaintCategory, 
  PriorityLevel, 
  ComplaintStatus 
} = require('../utils/constants');

const complaintSchema = new mongoose.Schema({
  [TableFields.student]: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: TableName.student, 
    required: true 
  },
  
  [TableFields.title]: { type: String, required: true, trim: true },

  [TableFields.category]: { 
    type: Number, 
    required: true,
    enum: Object.values(ComplaintCategory) // Allows 1 through 11
  },

  [TableFields.priorityLevel]: { 
    type: Number, 
    required: true,
    enum: Object.values(PriorityLevel), // 1, 2, 3
    default: PriorityLevel.MEDIUM 
  },

  [TableFields.description]: { type: String, required: true },

  [TableFields.status]: { 
    type: Number, 
    enum: Object.values(ComplaintStatus), 
    default: ComplaintStatus.PENDING 
  },
  
  [TableFields.adminNotes]: { type: String, default: "" },
  
  [TableFields.assignedTo]: {
    type: String, 
    default: "Maintenance Staff"
  }
}, { timestamps: true });

module.exports = mongoose.model(TableName.complaint, complaintSchema);