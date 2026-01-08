const mongoose = require('mongoose');
const DocumentType = require('../models/DocumentType');
require('dotenv').config();

const documentTypes = [
  {
    code: 'DL',
    name: 'Driving License',
    description: 'Valid driving license document',
    isRequired: true,
    validationRules: {
      maxFileSize: 5242880, // 5MB
      allowedFormats: ['jpg', 'jpeg', 'png', 'pdf']
    }
  },
  {
    code: 'RC',
    name: 'Registration Certificate',
    description: 'Vehicle registration certificate',
    isRequired: true,
    validationRules: {
      maxFileSize: 5242880, // 5MB
      allowedFormats: ['jpg', 'jpeg', 'png', 'pdf']
    }
  },
  {
    code: 'AADHAAR',
    name: 'Aadhaar Card',
    description: 'Government issued Aadhaar identity card',
    isRequired: true,
    validationRules: {
      maxFileSize: 5242880, // 5MB
      allowedFormats: ['jpg', 'jpeg', 'png', 'pdf']
    }
  },
  {
    code: 'INSURANCE',
    name: 'Vehicle Insurance',
    description: 'Valid vehicle insurance certificate',
    isRequired: false,
    validationRules: {
      maxFileSize: 5242880, // 5MB
      allowedFormats: ['jpg', 'jpeg', 'png', 'pdf']
    }
  }
];

async function seedDocumentTypes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing document types
    await DocumentType.deleteMany({});
    console.log('Cleared existing document types');

    // Insert new document types
    await DocumentType.insertMany(documentTypes);
    console.log('Document types seeded successfully');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDocumentTypes();