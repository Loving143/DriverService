const express = require('express');
const documentTypeController = require('../controllers/documentTypeController');

const router = express.Router();

// Create document type
router.post('/', documentTypeController.createDocumentType);

// Get all document types
router.get('/', documentTypeController.getAllDocumentTypes);

// Get document type by ID
router.get('/:id', documentTypeController.getDocumentTypeById);

// Update document type
router.put('/:id', documentTypeController.updateDocumentType);

// Delete document type
router.delete('/:id', documentTypeController.deleteDocumentType);

module.exports = router;