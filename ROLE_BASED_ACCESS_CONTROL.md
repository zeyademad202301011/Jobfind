# Role-Based Access Control (RBAC) Documentation

## Overview
This document defines the role-based access control system for the JobFind platform. Each user role has specific permissions and access to different features.

## User Roles

### 1. **Job Seeker** (`job_seeker`)
**Description**: Users looking for employment opportunities

#### ✅ **ALLOWED FEATURES:**
- **Profile Management**
  - View and edit personal profile
  - Upload profile photo
  - Add/remove skills, education, experience, certificates, projects
  - Update contact information and social links

- **Job Browsing**
  - View all available jobs
  - Search and filter jobs
  - View detailed job information
  - Save jobs to favorites

- **Job Applications**
  - Apply to jobs with cover letter and resume
  - View application history and status
  - Withdraw applications
  - View application statistics

- **Communication**
  - Send and receive messages with employers
  - View message history

- **Favorites**
  - Save jobs to favorites list
  - Remove jobs from favorites
  - View saved jobs

#### ❌ **RESTRICTED FEATURES:**
- Cannot post job listings
- Cannot edit or delete job postings
- Cannot manage other users' applications
- Cannot access admin dashboard
- Cannot view other users' profiles (except public profiles)

---

### 2. **Employer** (`employer`)
**Description**: Users posting job opportunities and managing applications

#### ✅ **ALLOWED FEATURES:**
- **Profile Management**
  - View and edit personal profile
  - Upload profile photo
  - Add/remove skills, education, experience, certificates, projects
  - Update contact information and social links

- **Job Management**
  - Create new job postings
  - Edit existing job postings
  - Delete job postings
  - View all job postings

- **Application Management**
  - View applications for posted jobs
  - Update application status (pending, accepted, rejected)
  - View application statistics
  - Download applicant resumes

- **Communication**
  - Send and receive messages with job seekers
  - View message history

- **Favorites**
  - Save jobs to favorites list
  - Remove jobs from favorites
  - View saved jobs

#### ❌ **RESTRICTED FEATURES:**
- Cannot apply to jobs
- Cannot access job seeker applications
- Cannot access admin dashboard
- Cannot view other users' profiles (except public profiles)
- Cannot manage other employers' job postings

---

### 3. **Admin** (`admin`)
**Description**: Platform administrators with full system access

#### ✅ **ALLOWED FEATURES:**
- **All Job Seeker Features**
  - All profile management features
  - All job browsing features
  - All communication features
  - All favorites features

- **All Employer Features**
  - All job management features
  - All application management features

- **Admin Dashboard**
  - View system statistics and analytics
  - View all users, jobs, messages, and favorites
  - Generate reports and charts
  - Export data

- **User Management**
  - View all user profiles
  - Edit user information
  - Delete users (except self)
  - Change user roles
  - View user statistics

- **Content Management**
  - Edit any job posting
  - Delete any job posting
  - View all applications
  - Manage all messages
  - Delete any favorite

- **System Management**
  - Access admin-only API endpoints
  - View system logs and errors
  - Manage platform settings

#### ❌ **RESTRICTED FEATURES:**
- Cannot delete their own admin account
- Cannot change their own role to non-admin
- Cannot access other admins' private data

---

## API Endpoint Access

### Public Endpoints (No Authentication Required)
- `GET /api/v1/properties` - View all jobs
- `GET /api/v1/properties/{id}` - View specific job
- `GET /api/v1/properties/filter-options` - Get filter options
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/profile/{id}` - View public profile

### Authenticated Endpoints (All Users)
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user
- `GET /api/v1/favorites` - View favorites
- `POST /api/v1/favorites` - Add to favorites
- `DELETE /api/v1/favorites/{id}` - Remove from favorites
- `GET /api/v1/messages` - View messages
- `POST /api/v1/messages` - Send message
- `GET /api/v1/profile` - View own profile
- `PUT /api/v1/profile` - Update profile
- `POST /api/v1/profile/photo` - Upload profile photo
- `POST /api/v1/files/batch` - Upload files

### Job Seeker Only Endpoints
- `POST /api/v1/applications` - Submit job application
- `DELETE /api/v1/applications/{id}/withdraw` - Withdraw application
- `GET /api/v1/applications` - View own applications
- `GET /api/v1/applications/stats` - View application statistics

### Employer Only Endpoints
- `POST /api/v1/properties` - Create job posting
- `PUT /api/v1/properties/{id}` - Update job posting
- `DELETE /api/v1/properties/{id}` - Delete job posting
- `PUT /api/v1/applications/{id}/status` - Update application status
- `GET /api/v1/jobs/{jobId}/applications` - View job applications

### Admin Only Endpoints
- `GET /api/v1/admin/users` - View all users
- `GET /api/v1/admin/jobs` - View all jobs
- `GET /api/v1/admin/messages` - View all messages
- `GET /api/v1/admin/favorites` - View all favorites
- `GET /api/v1/admin/stats` - View system statistics
- `DELETE /api/v1/admin/users/{id}` - Delete user
- `DELETE /api/v1/admin/jobs/{id}` - Delete job
- `DELETE /api/v1/admin/messages/{id}` - Delete message
- `DELETE /api/v1/admin/favorites/{id}` - Delete favorite
- `GET /api/v1/admin/users/{id}` - View specific user
- `PUT /api/v1/admin/users/{id}` - Update user
- `GET /api/v1/admin/jobs/{id}` - View specific job
- `PUT /api/v1/admin/jobs/{id}` - Update job

## Frontend Route Protection

### Public Routes
- `/` - Home page
- `/jobs` - Jobs listing
- `/jobs/:id` - Job details
- `/login` - Login page
- `/register` - Registration page

### Protected Routes (All Authenticated Users)
- `/profile` - User profile
- `/favorites` - Favorites list
- `/messages` - Messages

### Role-Specific Routes
- `/new-job` - Create job (Employer only)
- `/applications` - View applications (Job Seeker only)
- `/admin` - Admin dashboard (Admin only)
- `/admin/users/:id/edit` - Edit user (Admin only)

## Security Considerations

1. **Backend Validation**: All role checks are enforced at the API level using middleware
2. **Frontend Protection**: Routes are protected using `RoleProtectedRoute` component
3. **UI Hiding**: Navigation links are conditionally shown based on user role
4. **Self-Protection**: Admins cannot delete their own accounts
5. **Data Isolation**: Users can only access their own data unless explicitly allowed

## Implementation Notes

- Role checks are performed using Laravel middleware (`AdminMiddleware`, `EmployerMiddleware`, `JobSeekerMiddleware`)
- Frontend uses `RoleProtectedRoute` component for route-level protection
- Navigation menu items are filtered based on user role
- API responses include appropriate error messages for unauthorized access
- All role-based restrictions are documented in this file for reference
