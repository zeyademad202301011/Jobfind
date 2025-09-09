# JobFinder Testing Guide

This guide explains how to test the JobFinder application's API connections between the database, frontend, and backend components.

## 🚀 Quick Start

### Option 1: Windows Batch File (Recommended for Windows)
```bash
# Simply double-click or run:
start_servers.bat
```

### Option 2: Python Script
```bash
# Install dependencies first
pip install -r requirements.txt

# Start servers
python start_servers.py

# Run API tests
python test_api_connections.py
```

### Option 3: Manual Server Start
```bash
# Terminal 1 - Start Backend (Laravel)
cd backend
php artisan serve

# Terminal 2 - Start Frontend (React)
cd frontend
npm run dev
```

## 📋 Prerequisites

Before running the tests, ensure you have:

- **PHP 8.1+** with Laravel dependencies installed
- **Node.js 18+** and npm
- **Python 3.8+** with pip
- **MongoDB** running and accessible
- **Composer** for PHP dependencies

## 🔧 Setup Instructions

### 1. Backend Setup
```bash
cd backend

# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Configure MongoDB connection in .env
DB_CONNECTION=mongodb
DB_HOST=127.0.0.1
DB_PORT=27017
DB_DATABASE=jobfinder
DB_USERNAME=
DB_PASSWORD=

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate

# Seed database (optional)
php artisan db:seed
```

### 2. Frontend Setup
```bash
cd frontend

# Install Node.js dependencies
npm install

# The frontend is already configured to proxy API calls to localhost:8000
```

### 3. Python Testing Environment
```bash
# Install Python dependencies
pip install -r requirements.txt
```

## 🧪 Running Tests

### Test API Connections
```bash
python test_api_connections.py
```

This script will test:
- ✅ Backend connectivity (Laravel server)
- ✅ Database connection (MongoDB)
- ✅ User registration and authentication
- ✅ Job operations (CRUD)
- ✅ Favorites system
- ✅ Messaging system
- ✅ File upload functionality
- ✅ Frontend connectivity (React server)

### Test Results Example
```
============================================================
 Starting JobFinder API Connection Tests
============================================================
Test started at: 2024-01-15 14:30:00
Backend URL: http://localhost:8000/api/v1
Frontend URL: http://localhost:3000

============================================================
 Testing Backend Connectivity
============================================================
✅ PASS Backend Connection
   Status: 200

============================================================
 Testing Database Connection
============================================================
✅ PASS Database Connection
   Retrieved 5 properties

============================================================
 Test Results Summary
============================================================
✅ PASS Backend Connectivity
✅ PASS Database Connection
✅ PASS User Registration
✅ PASS User Login
✅ PASS Authenticated Endpoints
✅ PASS Job Operations
✅ PASS Favorites System
✅ PASS Messaging System
✅ PASS File Upload
✅ PASS Frontend Connectivity

Overall Result: 10/10 tests passed
🎉 All tests passed! The JobFinder system is working correctly.
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Backend Server Won't Start
```bash
# Check if port 8000 is available
netstat -an | findstr :8000

# Kill process using port 8000 (Windows)
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Check Laravel logs
cd backend
tail -f storage/logs/laravel.log
```

#### 2. Frontend Server Won't Start
```bash
# Check if port 3000 is available
netstat -an | findstr :3000

# Kill process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Check npm logs
cd frontend
npm run dev
```

#### 3. Database Connection Issues
```bash
# Check MongoDB status
mongosh --eval "db.runCommand('ping')"

# Check Laravel database connection
cd backend
php artisan tinker
DB::connection()->getPdo();
```

#### 4. CORS Issues
```bash
# Check backend CORS configuration
cd backend
cat config/cors.php

# Ensure frontend proxy is working
# Check vite.config.ts proxy settings
```

### Error Messages and Solutions

| Error | Solution |
|-------|----------|
| `Connection refused` | Server not running or wrong port |
| `401 Unauthorized` | Check authentication token |
| `500 Internal Server Error` | Check Laravel logs |
| `MongoDB connection failed` | Verify MongoDB is running |
| `npm command not found` | Install Node.js |

## 📊 Test Coverage

The testing script covers:

### Authentication
- User registration
- User login
- Token validation
- Protected routes

### Job Management
- Job listing
- Job creation
- Job details
- Job updates
- Job deletion

### User Features
- Profile management
- Favorites system
- Messaging system
- File uploads

### System Health
- Backend connectivity
- Database connectivity
- Frontend accessibility
- API response validation

## 🔍 Manual Testing

### Test Backend API
```bash
# Test public endpoints
curl http://localhost:8000/api/v1/properties

# Test authentication
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"password","role":"job_seeker"}'
```

### Test Frontend
```bash
# Open in browser
http://localhost:3000

# Check browser console for errors
# Test responsive design on different screen sizes
```

## 📝 Test Data

The testing script creates:
- Test user accounts (automatically cleaned up)
- Sample job postings
- Test favorites
- Sample messages

**Note**: All test data is automatically cleaned up after testing.

## 🚀 Deployment Testing

For production deployment testing:

1. Update URLs in `test_api_connections.py`
2. Test with production database
3. Verify SSL certificates
4. Check firewall settings
5. Test load balancing

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review Laravel logs in `backend/storage/logs/`
3. Check browser console for frontend errors
4. Verify all prerequisites are installed
5. Ensure ports 8000 and 3000 are available

## 🔄 Continuous Testing

For development workflow:

```bash
# Watch for changes and re-run tests
watch -n 30 python test_api_connections.py

# Run tests before commits
python test_api_connections.py && git commit -m "All tests passing"
```

---

**Happy Testing! 🎉**

