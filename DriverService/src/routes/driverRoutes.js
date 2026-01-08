const express = require('express');
const multer = require('multer');
const path = require('path');
const driverController = require('../controllers/driverController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only .png, .jpg, .jpeg and .pdf format allowed!'));
    }
  }
});

// Driver registration
router.post('/register', driverController.registerDriver);

// Update driver profile
router.put('/:id', driverController.updateProfile);

// Get driver profile by ID
router.get('/:id', driverController.getProfile);

// Enable/Disable driver account
router.patch('/:id/toggle-status', driverController.toggleAccountStatus);

// Get profile status
router.get('/:id/status', driverController.getProfileStatus);

// Upload documents
router.post('/:id/documents', upload.single('document'), driverController.uploadDocuments);

module.exports = router;