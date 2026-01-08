const Joi = require('joi');

const validateDocumentType = (data) => {
  const schema = Joi.object({
    code: Joi.string().min(2).max(10).required().messages({
      'string.min': 'Code must be at least 2 characters',
      'string.max': 'Code must not exceed 10 characters'
    }),
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(500).optional(),
    isRequired: Joi.boolean().optional(),
    isActive: Joi.boolean().optional(),
    validationRules: Joi.object({
      maxFileSize: Joi.number().integer().min(1024).max(10485760).optional(), // 1KB to 10MB
      allowedFormats: Joi.array().items(
        Joi.string().valid('jpg', 'jpeg', 'png', 'pdf')
      ).min(1).optional()
    }).optional()
  });

  return schema.validate(data);
};

module.exports = {
  validateDocumentType
};