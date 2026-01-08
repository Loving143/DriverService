# Driver Service - Uber-like Application

A microservice for managing driver operations in an Uber-like application.

## Features

### Driver Management
- **Driver Registration**: Register new drivers with unique mobile numbers and license numbers
- **Profile Management**: Update driver profile details
- **Account Status**: Enable/disable driver accounts
- **Profile Status**: Track driver status (PENDING/APPROVED/BLOCKED)
- **License Validation**: Automatic license expiry checking

### Document Management
- **Document Types**: CRUD operations for document types (DL, RC, Aadhaar, etc.)
- **Document Upload**: Upload and manage driver documents
- **Validation**: File format and size validation

## API Endpoints

### Driver APIs

#### Register Driver
```
POST /api/drivers/register
```
**Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "mobileNumber": "9876543210",
  "password": "password123",
  "licenseNumber": "DL123456789",
  "licenseExpiryDate": "2025-12-31",
  "dateOfBirth": "1990-01-01",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  }
}
```

#### Update Driver Profile
```
PUT /api/drivers/:id
```

#### Get Driver Profile
```
GET /api/drivers/:id
```

#### Toggle Account Status
```
PATCH /api/drivers/:id/toggle-status
```
**Body:**
```json
{
  "isActive": true
}
```

#### Get Profile Status
```
GET /api/drivers/:id/status
```

#### Upload Documents
```
POST /api/drivers/:id/documents
```
**Form Data:**
- `document`: File (jpg, jpeg, png, pdf)
- `documentTypeId`: Document type ID

### Document Type APIs

#### Create Document Type
```
POST /api/document-types
```
**Body:**
```json
{
  "code": "DL",
  "name": "Driving License",
  "description": "Valid driving license document",
  "isRequired": true,
  "validationRules": {
    "maxFileSize": 5242880,
    "allowedFormats": ["jpg", "jpeg", "png", "pdf"]
  }
}
```

#### Get All Document Types
```
GET /api/document-types
```

#### Get Document Type by ID
```
GET /api/document-types/:id
```

#### Update Document Type
```
PUT /api/document-types/:id
```

#### Delete Document Type
```
DELETE /api/document-types/:id
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with required environment variables:
```
PORT=3002
MONGODB_URI=mongodb://localhost:27017/driver_service
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

4. Create uploads directory:
```bash
mkdir uploads
```

5. Seed document types:
```bash
node src/seeders/documentTypeSeeder.js
```

6. Start the server:
```bash
npm run dev
```

## Business Rules

1. **Mobile Number**: Must be unique across all drivers
2. **License Number**: Must be unique across all drivers
3. **License Expiry**: Drivers with expired licenses cannot be active
4. **Profile Status**: Only APPROVED drivers can be active
5. **Document Types**: All required document types must be uploaded
6. **File Upload**: Maximum 5MB file size, supports jpg, jpeg, png, pdf

## Driver Status Flow

1. **Registration**: Driver registers → Status: PENDING
2. **Document Upload**: Driver uploads required documents
3. **Admin Review**: Admin reviews and approves → Status: APPROVED
4. **Activation**: Driver can be activated if license is valid and status is APPROVED
5. **Blocking**: Admin can block driver → Status: BLOCKED

## Technology Stack

- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM
- **JWT**: Authentication
- **Multer**: File upload handling
- **Joi**: Data validation
- **bcryptjs**: Password hashing

## Health Check

```
GET /health
```

Returns service status and health information.