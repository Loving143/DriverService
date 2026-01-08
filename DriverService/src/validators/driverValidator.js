const Joi = require('joi');

const validateDriverRegistration = (data) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    mobileNumber: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
      'string.pattern.base': 'Mobile number must be 10 digits'
    }),
    password: Joi.string().min(6).required(),
    licenseNumber: Joi.string().min(5).max(20).required(),
    licenseExpiryDate: Joi.date().greater('now').required().messages({
      'date.greater': 'License expiry date must be in the future'
    }),
    dateOfBirth: Joi.date().max('now').required(),
    address: Joi.object({
      street: Joi.string().max(100),
      city: Joi.string().max(50),
      state: Joi.string().max(50),
      zipCode: Joi.string().max(10),
      country: Joi.string().max(50)
    }).optional()
  });

  return schema.validate(data);
};

const validateDriverUpdate = (data) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50),
    lastName: Joi.string().min(2).max(50),
    email: Joi.string().email(),
    mobileNumber: Joi.string().pattern(/^[0-9]{10}$/).messages({
      'string.pattern.base': 'Mobile number must be 10 digits'
    }),
    licenseNumber: Joi.string().min(5).max(20),
    licenseExpiryDate: Joi.date().greater('now').messages({
      'date.greater': 'License expiry date must be in the future'
    }),
    dateOfBirth: Joi.date().max('now'),
    address: Joi.object({
      street: Joi.string().max(100),
      city: Joi.string().max(50),
      state: Joi.string().max(50),
      zipCode: Joi.string().max(10),
      country: Joi.string().max(50)
    }),
    vehicleInfo: Joi.object({
      make: Joi.string().max(50),
      model: Joi.string().max(50),
      year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1),
      color: Joi.string().max(30),
      plateNumber: Joi.string().max(15)
    })
  });

  return schema.validate(data);
};

module.exports = {
  validateDriverRegistration,
  validateDriverUpdate
};