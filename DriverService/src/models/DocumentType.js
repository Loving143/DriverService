const mongoose = require('mongoose');

const documentTypeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  isRequired: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  validationRules: {
    maxFileSize: {
      type: Number,
      default: 5242880 // 5MB in bytes
    },
    allowedFormats: [{
      type: String,
      enum: ['jpg', 'jpeg', 'png', 'pdf']
    }]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DocumentType', documentTypeSchema);