const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const driverSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  mobileNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  licenseExpiryDate: {
    type: Date,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  profileStatus: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'BLOCKED'],
    default: 'PENDING'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  documents: [{
    documentType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DocumentType',
      required: true
    },
    documentUrl: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  vehicleInfo: {
    make: String,
    model: String,
    year: Number,
    color: String,
    plateNumber: String
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRides: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Check if license is expired
driverSchema.virtual('isLicenseExpired').get(function() {
  return new Date() > this.licenseExpiryDate;
});

// Pre-save middleware to hash password
driverSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
driverSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to check if driver can be active
driverSchema.methods.canBeActive = function() {
  return !this.isLicenseExpired && this.profileStatus === 'APPROVED' && this.isActive;
};

module.exports = mongoose.model('Driver', driverSchema);