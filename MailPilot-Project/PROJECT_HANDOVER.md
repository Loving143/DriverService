# Email Outreach Application - Project Handover Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Technology Stack](#architecture--technology-stack)
3. [Project Structure](#project-structure)
4. [Setup & Installation](#setup--installation)
5. [Configuration](#configuration)
6. [Features & Functionality](#features--functionality)
7. [API Documentation](#api-documentation)
8. [Database Schema](#database-schema)
9. [Security Implementation](#security-implementation)
10. [Logging & Monitoring](#logging--monitoring)
11. [Deployment Guide](#deployment-guide)
12. [Known Issues & TODOs](#known-issues--todos)
13. [Troubleshooting](#troubleshooting)
14. [Contact Information](#contact-information)

---

## 🎯 Project Overview

### Purpose
Email Outreach Application is a comprehensive platform for managing job application email campaigns. It allows users to send bulk emails, track responses, manage HR contacts, and analyze campaign performance.

### Key Capabilities
- **OTP-based Authentication** - Secure login using email OTP
- **Email Campaign Management** - Create and send bulk email campaigns
- **Contact Management** - Manage HR contacts and company information
- **Email Tracking** - Track email status (sent, received, interview scheduled, etc.)
- **Resume Management** - Upload and attach resumes to emails
- **Intent Management** - Categorize and manage email intents
- **Analytics & Reporting** - Generate Excel reports and view statistics
- **API Documentation** - Export complete API documentation

### Business Value
- Streamlines job application process
- Tracks application status and responses
- Provides analytics for campaign optimization
- Maintains professional email templates
- Automates resume attachment process

---

## 🏗️ Architecture & Technology Stack

### Backend (Spring Boot)
```
├── Framework: Spring Boot 3.4.12
├── Language: Java 17
├── Database: PostgreSQL
├── Authentication: JWT + OTP
├── Email: JavaMailSender (SMTP)
├── File Upload: Multipart
├── Logging: Logback + SLF4J
├── Documentation: Custom API Export
└── Build Tool: Maven
```

### Frontend (React)
```
├── Framework: React 18
├── Language: JavaScript (ES6+)
├── Routing: React Router v6
├── State Management: React Query + Context API
├── Forms: React Hook Form
├── Styling: Tailwind CSS
├── Icons: Lucide React
├── HTTP Client: Axios
├── Notifications: React Hot Toast
└── Build Tool: Create React App
```

### Infrastructure
```
├── Database: PostgreSQL 13+
├── Email Service: SMTP (Gmail/Custom)
├── File Storage: Local File System
├── Logging: File-based with rotation
└── Environment: Development/Production profiles
```

---

## 📁 Project Structure

### Backend Structure
```
src/main/java/com/email/
├── aspect/                 # AOP logging aspects
├── auth/                   # Authentication providers
├── constants/              # Application constants
├── controller/             # REST API controllers
├── entity/                 # JPA entities
├── enumm/                  # Enumerations
├── exception/              # Custom exceptions & handlers
├── handler/                # Utility handlers
├── master/                 # Master data entities
├── repository/             # JPA repositories
├── request/                # Request DTOs
├── resposne/               # Response DTOs
├── security/               # Security configuration
├── service/                # Service interfaces
├── serviceImpl/            # Service implementations
└── util/                   # Utility classes

src/main/resources/
├── application.properties  # Configuration
├── logback-spring.xml     # Logging configuration
├── static/                # Static resources
└── templates/             # Email templates
```

### Frontend Structure
```
src/
├── components/
│   ├── Layout/            # Layout components
│   └── UI/                # Reusable UI components
├── contexts/              # React contexts
├── pages/                 # Page components
│   ├── Auth/              # Authentication pages
│   ├── Dashboard/         # Dashboard
│   ├── EmailCampaigns/    # Campaign management
│   ├── EmailLogs/         # Email tracking
│   ├── IntentManagement/  # Intent categories & codes
│   ├── Profile/           # User profile
│   ├── QuickSend/         # Quick email sending
│   ├── ResumeUpload/      # Resume management
│   └── ApiDocumentation/  # API docs export
├── services/              # API services
└── App.js                 # Main application
```

---

## 🚀 Setup & Installation

### Prerequisites
```bash
# Backend Requirements
- Java 17 or higher
- Maven 3.6+
- PostgreSQL 13+

# Frontend Requirements  
- Node.js 16+ 
- npm 8+ or yarn 1.22+

# Development Tools (Recommended)
- IntelliJ IDEA / VS Code
- Postman / Insomnia
- pgAdmin / DBeaver
```

### Backend Setup
```bash
# 1. Clone the repository
git clone <repository-url>
cd email-outreach-backend

# 2. Configure database
createdb emailoutreach

# 3. Set environment variables (see Configuration section)
cp .env.example .env
# Edit .env with your values

# 4. Install dependencies and run
mvn clean install
mvn spring-boot:run

# Backend will start on http://localhost:8091
```

### Frontend Setup
```bash
# 1. Navigate to frontend directory
cd email-outreach-frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with your values

# 4. Start development server
npm start

# Frontend will start on http://localhost:3000
```

### Database Setup
```sql
-- Create database
CREATE DATABASE emailoutreach;

-- Create user (optional)
CREATE USER emailapp WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE emailoutreach TO emailapp;

-- Tables will be auto-created by Hibernate
```

---

## ⚙️ Configuration

### Backend Configuration (.env)
```bash
# Database Configuration
DATABASE_URL=jdbc:postgresql://localhost:5432/emailoutreach
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_db_password

# Email Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# JWT Configuration
JWT_SECRET=your-very-long-and-secure-jwt-secret-key-at-least-256-bits
JWT_EXPIRATION=86400000

# File Upload Configuration
RESUME_PATH=./uploads/resumes/

# Logging Configuration
SHOW_SQL=false
FORMAT_SQL=false
HIBERNATE_TYPE_LOG=info

# Server Configuration
SERVER_PORT=8091
```

### Frontend Configuration (.env.local)
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:8091

# Other configurations
REACT_APP_APP_NAME=Email Outreach
REACT_APP_VERSION=1.0.0
```

### Email Configuration (Gmail)
```bash
# For Gmail SMTP:
1. Enable 2-Factor Authentication
2. Generate App Password
3. Use App Password in MAIL_PASSWORD
4. Set MAIL_HOST=smtp.gmail.com
5. Set MAIL_PORT=587
```

---

## 🎨 Features & Functionality

### 1. Authentication System
- **OTP-based Login**: Email OTP verification
- **JWT Tokens**: Secure session management
- **Password Reset**: Token-based password reset
- **Session Management**: Automatic logout on token expiry

### 2. Email Campaign Management
- **Bulk Email Sending**: Send to multiple recipients
- **Template Management**: Reusable email templates
- **CSV Import**: Import contacts from CSV files
- **Status Tracking**: Track email delivery status
- **Resume Attachment**: Automatic resume attachment

### 3. Contact Management
- **HR Database**: Store HR contact information
- **Company Tracking**: Track companies and positions
- **Status Updates**: Update application status
- **Mobile Numbers**: Store contact phone numbers

### 4. Email Tracking & Analytics
- **Status Monitoring**: Track email lifecycle
- **Response Tracking**: Monitor email responses
- **Analytics Dashboard**: View campaign statistics
- **Excel Reports**: Generate detailed reports

### 5. Intent Management
- **Categories**: Organize intents by category
- **Intent Codes**: Specific intent tracking
- **Hierarchical Structure**: Category → Intent Code mapping

### 6. File Management
- **Resume Upload**: PDF resume management
- **File Validation**: Size and type validation
- **Automatic Attachment**: Auto-attach to emails

### 7. API Documentation
- **Auto-generated Docs**: Export all API endpoints
- **Excel Format**: Structured documentation
- **Method Classification**: GET/POST/PUT/DELETE grouping

---

## 📚 API Documentation

### Authentication Endpoints
```http
POST /api/auth/send-otp          # Send OTP to email
POST /api/auth/verify-otp        # Verify OTP and login
POST /api/auth/forgot-password   # Request password reset
POST /api/auth/reset-password    # Reset password with token
```

### Email Management Endpoints
```http
POST /email/send                 # Send bulk emails
PUT  /email/update/status        # Update email status
GET  /email/fetch/all           # Get all email logs
POST /email/quick-send          # Quick send email
POST /email/send/intent-email   # Send intent email
GET  /email/generate/excel      # Generate Excel report
DELETE /email/delete/{id}       # Delete email log
```

### User Management Endpoints
```http
GET  /api/user/profile          # Get user profile
PUT  /api/user/profile/update   # Update user profile
PUT  /api/user/logout           # Logout user
```

### Intent Management Endpoints
```http
POST /create/category           # Create intent category
GET  /fetch/category/all        # Get all categories
POST /create/intent-code        # Create intent code
GET  /fetch/intentCode/{code}   # Get intent by code
GET  /fetch/intents/byCategoryCode/{category} # Get intents by category
```

### File Management Endpoints
```http
POST /resume/upload             # Upload resume file
GET  /export-excel              # Export API documentation
```

### Request/Response Examples

#### Send OTP
```json
// POST /api/auth/send-otp
{
  "email": "user@example.com"
}

// Response
{
  "status": "1",
  "message": "Otp sent successfully!!",
  "data": null
}
```

#### Send Email Campaign
```json
// POST /email/send
{
  "hrDetails": [
    {
      "name": "John Doe",
      "email": "john@company.com",
      "company": "Tech Corp",
      "mobNo": "1234567890",
      "subject": "Job Application - Software Developer",
      "body": "Dear Hiring Manager...",
      "status": "EMAIL_SENT"
    }
  ]
}
```

---

## 🗄️ Database Schema

### Core Entities

#### Person (Users)
```sql
CREATE TABLE person (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    name VARCHAR(255),
    mob_no VARCHAR(20),
    account_non_expired BOOLEAN DEFAULT true,
    account_non_locked BOOLEAN DEFAULT true,
    credentials_non_expired BOOLEAN DEFAULT true,
    enabled BOOLEAN DEFAULT true
);
```

#### Email_Log (Email Tracking)
```sql
CREATE TABLE email_log (
    id SERIAL PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500),
    sent_at TIMESTAMP,
    status VARCHAR(50),
    name VARCHAR(255),
    company VARCHAR(255),
    mob_no VARCHAR(20),
    person_id INTEGER REFERENCES person(id)
);
```

#### OTP (Authentication)
```sql
CREATE TABLE otp (
    id SERIAL PRIMARY KEY,
    otp VARCHAR(10) NOT NULL,
    created_at TIMESTAMP,
    expiry_at TIMESTAMP,
    current_attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 3,
    used BOOLEAN DEFAULT false,
    otp_type VARCHAR(50),
    person_id INTEGER REFERENCES person(id)
);
```

#### Intent_Category
```sql
CREATE TABLE intent_category (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);
```

#### Intent_Code
```sql
CREATE TABLE intent_code (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    category_code VARCHAR(100) REFERENCES intent_category(code)
);
```

### Relationships
- Person → Email_Log (One-to-Many)
- Person → OTP (One-to-Many)
- Person → User_Session (One-to-Many)
- Intent_Category → Intent_Code (One-to-Many)

---

## 🔒 Security Implementation

### Authentication Flow
1. **OTP Generation**: 6-digit secure random OTP
2. **Email Delivery**: OTP sent via SMTP
3. **Verification**: OTP validation with expiry check
4. **JWT Generation**: Secure token with user roles
5. **Session Management**: Token-based authentication

### Security Features
- **JWT Tokens**: Stateless authentication
- **OTP Expiry**: 5-minute expiration
- **Attempt Limiting**: Max 3 OTP attempts
- **Password Hashing**: BCrypt encryption
- **CSRF Protection**: Enabled for state-changing operations
- **Security Headers**: HSTS, Frame Options, Content Type Options
- **Input Validation**: Request validation and sanitization

### Security Configuration
```java
// Key security settings
- JWT Secret: Environment variable
- OTP Expiry: 5 minutes
- Session Timeout: 24 hours
- Password Encoding: BCrypt
- HTTPS: Recommended for production
```

### Known Security Issues (Fixed)
✅ Hardcoded credentials → Environment variables  
✅ Weak JWT secret → Externalized configuration  
✅ OTP expiry logic → Fixed validation  
✅ Missing password field → Added to entity  
✅ Silent exceptions → Proper error handling  

---

## 📊 Logging & Monitoring

### Logging Architecture
- **Structured Logging**: JSON format for production
- **Multiple Log Files**: Separate concerns
- **Rolling Policy**: Automatic rotation and cleanup
- **MDC Context**: Request tracking across methods

### Log Files Structure
```
logs/
├── email-outreach.log          # Main application logs
├── security-audit.log          # Security events (JSON)
├── email-operations.log        # Email operations (JSON)
├── errors.log                  # Error-only logs (JSON)
└── archived/                   # Rotated logs (30-90 days)
```

### Key Metrics to Monitor
- **Security Events**: Failed login attempts, OTP failures
- **Email Operations**: Send success/failure rates
- **Performance**: Method execution times
- **Errors**: Application exceptions and stack traces

### Logging Configuration
```xml
<!-- logback-spring.xml -->
- Console logging for development
- File logging for production
- JSON format for structured logs
- Automatic log rotation
- Configurable log levels
```

---

## 🚀 Deployment Guide

### Production Environment Setup

#### Backend Deployment
```bash
# 1. Build application
mvn clean package -Dmaven.test.skip=true

# 2. Set production environment variables
export SPRING_PROFILES_ACTIVE=prod
export DATABASE_URL=jdbc:postgresql://prod-db:5432/emailoutreach
export JWT_SECRET=your-production-jwt-secret
# ... other environment variables

# 3. Run application
java -jar target/EmailOutReach-0.0.1-SNAPSHOT.jar

# Or using Docker
docker build -t email-outreach-backend .
docker run -p 8091:8091 --env-file .env email-outreach-backend
```

#### Frontend Deployment
```bash
# 1. Build for production
npm run build

# 2. Serve static files (using nginx)
# Copy build/ contents to nginx web root

# 3. Configure nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/email-outreach;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8091;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Database Setup (Production)
```sql
-- Create production database
CREATE DATABASE emailoutreach_prod;

-- Create dedicated user
CREATE USER emailapp_prod WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE emailoutreach_prod TO emailapp_prod;

-- Configure connection pooling
-- Set appropriate memory settings
-- Enable SSL connections
```

### Environment-Specific Configurations

#### Development
```properties
spring.jpa.show-sql=true
spring.jpa.hibernate.ddl-auto=update
logging.level.com.email=DEBUG
```

#### Production
```properties
spring.jpa.show-sql=false
spring.jpa.hibernate.ddl-auto=validate
logging.level.com.email=INFO
server.ssl.enabled=true
```

### Health Checks
```bash
# Backend health check
curl http://localhost:8091/actuator/health

# Database connectivity
curl http://localhost:8091/actuator/health/db

# Application metrics
curl http://localhost:8091/actuator/metrics
```

---

## ⚠️ Known Issues & TODOs

### Critical TODOs
1. **Password Reset Backend**: Complete password reset implementation
2. **Role-Based Access**: Implement user roles and permissions
3. **Rate Limiting**: Add API rate limiting for OTP endpoints
4. **Email Templates**: Dynamic email template management
5. **File Storage**: Move to cloud storage (AWS S3/Azure Blob)

### Known Issues
1. **Email Validation**: Frontend email validation could be stricter
2. **File Upload**: Large file uploads may timeout
3. **Concurrent Users**: Session management needs testing under load
4. **Mobile Responsiveness**: Some pages need mobile optimization
5. **Error Boundaries**: Add React error boundaries for better UX

### Performance Optimizations Needed
1. **Database Indexing**: Add indexes on frequently queried columns
2. **Caching**: Implement Redis caching for frequent queries
3. **Pagination**: Add pagination to email logs and contacts
4. **Lazy Loading**: Implement lazy loading for large datasets
5. **Image Optimization**: Optimize static assets

### Security Enhancements
1. **Input Sanitization**: Add comprehensive input validation
2. **SQL Injection**: Review all dynamic queries
3. **XSS Protection**: Add content security policy
4. **Audit Logging**: Enhance audit trail for compliance
5. **Backup Strategy**: Implement automated database backups

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### Backend Issues

**Issue**: Application fails to start
```bash
# Check Java version
java -version  # Should be 17+

# Check database connection
psql -h localhost -U postgres -d emailoutreach

# Check environment variables
echo $DATABASE_URL
echo $JWT_SECRET
```

**Issue**: Email sending fails
```bash
# Check SMTP configuration
telnet smtp.gmail.com 587

# Verify email credentials
# Check firewall settings
# Review email service logs
```

**Issue**: Database connection errors
```sql
-- Check database exists
\l

-- Check user permissions
\du

-- Test connection
psql "postgresql://username:password@localhost:5432/emailoutreach"
```

#### Frontend Issues

**Issue**: API calls failing
```bash
# Check backend is running
curl http://localhost:8091/actuator/health

# Check CORS configuration
# Verify API base URL in .env.local
# Check browser network tab for errors
```

**Issue**: Build failures
```bash
# Clear node modules
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 16+

# Clear React cache
npm start -- --reset-cache
```

**Issue**: Authentication not working
```bash
# Check JWT token in localStorage
# Verify token expiration
# Check API response in network tab
# Clear browser cache and cookies
```

### Debugging Tips

#### Backend Debugging
```bash
# Enable debug logging
export LOGGING_LEVEL_COM_EMAIL=DEBUG

# Check application logs
tail -f logs/email-outreach.log

# Monitor database queries
tail -f logs/email-outreach.log | grep "Hibernate:"

# Check security events
tail -f logs/security-audit.log
```

#### Frontend Debugging
```bash
# Enable React DevTools
# Check browser console for errors
# Use network tab to monitor API calls
# Check Redux DevTools for state management
```

### Performance Monitoring
```bash
# Backend metrics
curl http://localhost:8091/actuator/metrics

# Database performance
SELECT * FROM pg_stat_activity;

# Log analysis
grep "ERROR" logs/errors.log | tail -20
```

---

## 📞 Contact Information

### Project Team
- **Lead Developer**: [Your Name]
- **Email**: [your.email@company.com]
- **Phone**: [Your Phone Number]

### Technical Contacts
- **Backend Issues**: [Backend Developer Email]
- **Frontend Issues**: [Frontend Developer Email]
- **DevOps/Deployment**: [DevOps Engineer Email]
- **Database Issues**: [DBA Email]

### Project Resources
- **Repository**: [Git Repository URL]
- **Documentation**: [Documentation URL]
- **Issue Tracker**: [Jira/GitHub Issues URL]
- **Deployment**: [CI/CD Pipeline URL]

### Emergency Contacts
- **Production Issues**: [Emergency Contact]
- **Security Incidents**: [Security Team Contact]
- **Infrastructure**: [Infrastructure Team Contact]

---

## 📝 Additional Notes

### Development Workflow
1. **Feature Development**: Create feature branch from main
2. **Code Review**: All changes require peer review
3. **Testing**: Unit tests required for new features
4. **Documentation**: Update API docs for new endpoints
5. **Deployment**: Use CI/CD pipeline for deployments

### Code Standards
- **Java**: Follow Google Java Style Guide
- **JavaScript**: Use ESLint and Prettier
- **Git**: Conventional commit messages
- **Documentation**: Update README for major changes

### Backup & Recovery
- **Database**: Daily automated backups
- **Code**: Git repository with multiple remotes
- **Configuration**: Environment variables documented
- **Logs**: Archived logs retained for 90 days

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Next Review**: [Date + 3 months]

---

*This document should be updated whenever significant changes are made to the project. Keep it current to ensure smooth handovers and onboarding.*