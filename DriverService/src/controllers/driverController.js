const Driver = require('../models/Driver');
const DocumentType = require('../models/DocumentType');
const jwt = require('jsonwebtoken');
const { validateDriverRegistration, validateDriverUpdate } = require('../validators/driverValidator');

class DriverController {
  // Register new driver
  async registerDriver(req, res) {
    try {
      const { error } = validateDriverRegistration(req.body);
      if (error) {
        return res.status(400).json({ 
          error: error.details[0].message 
        });
      }

      const { 
        firstName, 
        lastName, 
        email, 
        mobileNumber, 
        password, 
        licenseNumber, 
        licenseExpiryDate,
        dateOfBirth,
        address 
      } = req.body;

      // Check if mobile number already exists
      const existingMobile = await Driver.findOne({ mobileNumber });
      if (existingMobile) {
        return res.status(400).json({ 
          error: 'Mobile number already registered' 
        });
      }

      // Check if email already exists
      const existingEmail = await Driver.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ 
          error: 'Email already registered' 
        });
      }

      // Check if license number already exists
      const existingLicense = await Driver.findOne({ licenseNumber });
      if (existingLicense) {
        return res.status(400).json({ 
          error: 'License number already registered' 
        });
      }

      // Check if license is already expired
      if (new Date(licenseExpiryDate) <= new Date()) {
        return res.status(400).json({ 
          error: 'License expiry date must be in the future' 
        });
      }

      const driver = new Driver({
        firstName,
        lastName,
        email,
        mobileNumber,
        password,
        licenseNumber,
        licenseExpiryDate,
        dateOfBirth,
        address
      });

      await driver.save();

      // Generate JWT token
      const token = jwt.sign(
        { driverId: driver._id }, 
        process.env.JWT_SECRET, 
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: 'Driver registered successfully',
        driver: {
          id: driver._id,
          firstName: driver.firstName,
          lastName: driver.lastName,
          email: driver.email,
          mobileNumber: driver.mobileNumber,
          licenseNumber: driver.licenseNumber,
          profileStatus: driver.profileStatus,
          isActive: driver.isActive
        },
        token
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Update driver profile
  async updateProfile(req, res) {
    try {
      const { id } = req.params;
      const { error } = validateDriverUpdate(req.body);
      
      if (error) {
        return res.status(400).json({ 
          error: error.details[0].message 
        });
      }

      const driver = await Driver.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // Check for unique fields if being updated
      if (req.body.mobileNumber && req.body.mobileNumber !== driver.mobileNumber) {
        const existingMobile = await Driver.findOne({ 
          mobileNumber: req.body.mobileNumber,
          _id: { $ne: id }
        });
        if (existingMobile) {
          return res.status(400).json({ 
            error: 'Mobile number already exists' 
          });
        }
      }

      if (req.body.licenseNumber && req.body.licenseNumber !== driver.licenseNumber) {
        const existingLicense = await Driver.findOne({ 
          licenseNumber: req.body.licenseNumber,
          _id: { $ne: id }
        });
        if (existingLicense) {
          return res.status(400).json({ 
            error: 'License number already exists' 
          });
        }
      }

      const updatedDriver = await Driver.findByIdAndUpdate(
        id,
        { $set: req.body },
        { new: true, runValidators: true }
      ).select('-password');

      res.json({
        message: 'Profile updated successfully',
        driver: updatedDriver
      });
    } catch (error) {
      console.error('Update error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get driver profile by ID
  async getProfile(req, res) {
    try {
      const { id } = req.params;
      
      const driver = await Driver.findById(id)
        .select('-password')
        .populate('documents.documentType');

      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({
        driver: {
          ...driver.toObject(),
          isLicenseExpired: driver.isLicenseExpired,
          canBeActive: driver.canBeActive()
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Enable/Disable driver account
  async toggleAccountStatus(req, res) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ 
          error: 'isActive must be a boolean value' 
        });
      }

      const driver = await Driver.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // Check if license is expired before enabling
      if (isActive && driver.isLicenseExpired) {
        return res.status(400).json({ 
          error: 'Cannot activate driver with expired license' 
        });
      }

      driver.isActive = isActive;
      await driver.save();

      res.json({
        message: `Driver account ${isActive ? 'enabled' : 'disabled'} successfully`,
        driver: {
          id: driver._id,
          isActive: driver.isActive,
          canBeActive: driver.canBeActive()
        }
      });
    } catch (error) {
      console.error('Toggle status error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get profile status
  async getProfileStatus(req, res) {
    try {
      const { id } = req.params;
      
      const driver = await Driver.findById(id).select('profileStatus isActive licenseExpiryDate');
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({
        profileStatus: driver.profileStatus,
        isActive: driver.isActive,
        isLicenseExpired: driver.isLicenseExpired,
        canBeActive: driver.canBeActive()
      });
    } catch (error) {
      console.error('Get status error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Upload documents
  async uploadDocuments(req, res) {
    try {
      const { id } = req.params;
      const { documentTypeId } = req.body;

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const driver = await Driver.findById(id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      const documentType = await DocumentType.findById(documentTypeId);
      if (!documentType) {
        return res.status(400).json({ error: 'Invalid document type' });
      }

      // Check if document type is active
      if (!documentType.isActive) {
        return res.status(400).json({ error: 'Document type is not active' });
      }

      // Validate file format
      const fileExtension = req.file.originalname.split('.').pop().toLowerCase();
      if (!documentType.validationRules.allowedFormats.includes(fileExtension)) {
        return res.status(400).json({ 
          error: `Invalid file format. Allowed formats: ${documentType.validationRules.allowedFormats.join(', ')}` 
        });
      }

      // Check if document already exists for this type
      const existingDocIndex = driver.documents.findIndex(
        doc => doc.documentType.toString() === documentTypeId
      );

      const documentData = {
        documentType: documentTypeId,
        documentUrl: `/uploads/${req.file.filename}`, // You'll need to implement file storage
        uploadedAt: new Date()
      };

      if (existingDocIndex !== -1) {
        // Update existing document
        driver.documents[existingDocIndex] = documentData;
      } else {
        // Add new document
        driver.documents.push(documentData);
      }

      await driver.save();

      res.json({
        message: 'Document uploaded successfully',
        document: documentData
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = new DriverController();