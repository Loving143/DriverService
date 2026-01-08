const DocumentType = require('../models/DocumentType');
const { validateDocumentType } = require('../validators/documentTypeValidator');

class DocumentTypeController {
  // Create new document type
  async createDocumentType(req, res) {
    try {
      const { error } = validateDocumentType(req.body);
      if (error) {
        return res.status(400).json({ 
          error: error.details[0].message 
        });
      }

      const { code, name, description, isRequired, validationRules } = req.body;

      // Check if code already exists
      const existingDocType = await DocumentType.findOne({ code: code.toUpperCase() });
      if (existingDocType) {
        return res.status(400).json({ 
          error: 'Document type code already exists' 
        });
      }

      const documentType = new DocumentType({
        code: code.toUpperCase(),
        name,
        description,
        isRequired,
        validationRules
      });

      await documentType.save();

      res.status(201).json({
        message: 'Document type created successfully',
        documentType
      });
    } catch (error) {
      console.error('Create document type error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get all document types
  async getAllDocumentTypes(req, res) {
    try {
      const { isActive } = req.query;
      
      let filter = {};
      if (isActive !== undefined) {
        filter.isActive = isActive === 'true';
      }

      const documentTypes = await DocumentType.find(filter).sort({ createdAt: -1 });

      res.json({
        documentTypes,
        count: documentTypes.length
      });
    } catch (error) {
      console.error('Get document types error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Get document type by ID
  async getDocumentTypeById(req, res) {
    try {
      const { id } = req.params;
      
      const documentType = await DocumentType.findById(id);
      if (!documentType) {
        return res.status(404).json({ error: 'Document type not found' });
      }

      res.json({ documentType });
    } catch (error) {
      console.error('Get document type error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Update document type
  async updateDocumentType(req, res) {
    try {
      const { id } = req.params;
      const { error } = validateDocumentType(req.body);
      
      if (error) {
        return res.status(400).json({ 
          error: error.details[0].message 
        });
      }

      const documentType = await DocumentType.findById(id);
      if (!documentType) {
        return res.status(404).json({ error: 'Document type not found' });
      }

      // Check if code is being updated and if it already exists
      if (req.body.code && req.body.code.toUpperCase() !== documentType.code) {
        const existingDocType = await DocumentType.findOne({ 
          code: req.body.code.toUpperCase(),
          _id: { $ne: id }
        });
        if (existingDocType) {
          return res.status(400).json({ 
            error: 'Document type code already exists' 
          });
        }
      }

      // Convert code to uppercase if provided
      if (req.body.code) {
        req.body.code = req.body.code.toUpperCase();
      }

      const updatedDocumentType = await DocumentType.findByIdAndUpdate(
        id,
        { $set: req.body },
        { new: true, runValidators: true }
      );

      res.json({
        message: 'Document type updated successfully',
        documentType: updatedDocumentType
      });
    } catch (error) {
      console.error('Update document type error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Delete document type
  async deleteDocumentType(req, res) {
    try {
      const { id } = req.params;
      
      const documentType = await DocumentType.findById(id);
      if (!documentType) {
        return res.status(404).json({ error: 'Document type not found' });
      }

      await DocumentType.findByIdAndDelete(id);

      res.json({
        message: 'Document type deleted successfully'
      });
    } catch (error) {
      console.error('Delete document type error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = new DocumentTypeController();