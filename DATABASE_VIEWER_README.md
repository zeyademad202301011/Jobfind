# Database Viewer Scripts for Jobfind Project

This project includes Python scripts to view and explore your MongoDB database.

## Prerequisites

1. **Python 3.7+** installed on your system
2. **MongoDB** running and accessible
3. **Required Python packages** (install using `pip install -r requirements.txt`)

## Installation

1. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

2. Make sure MongoDB is running on your system.

## Available Scripts

### 1. `show_database_simple.py` (Recommended for beginners)

A lightweight script that automatically shows all collections and their data.

**Features:**
- Automatic connection to MongoDB
- Shows all collections with document counts
- Displays sample data from each collection
- Simple and easy to use

**Usage:**
```bash
python show_database_simple.py
```

### 2. `show_database.py` (Advanced)

A comprehensive script with interactive features and detailed database information.

**Features:**
- Database statistics and overview
- Interactive collection exploration
- Detailed document viewing
- Better error handling and troubleshooting
- User input for specific collections

**Usage:**
```bash
python show_database.py
```

## Configuration

The scripts will automatically try to connect using these default settings:
- **Host:** 127.0.0.1 (localhost)
- **Port:** 27017
- **Database:** jobfind

### Environment Variables

You can customize the connection by setting these environment variables:

```bash
# In your .env file or system environment
DB_HOST=127.0.0.1
DB_PORT=27017
DB_DATABASE=jobfind
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### Laravel .env File

If you have a `.env` file in your `backend/` directory, the scripts will automatically read the database configuration from it.

## Expected Collections

Based on your Laravel models, the scripts expect these collections:
- `users` - User accounts and authentication
- `properties` - Property listings with details
- `posts` - Blog posts or announcements
- `messages` - User messages
- `favorites` - User favorite properties
- `personal_access_tokens` - API authentication tokens

## Troubleshooting

### Connection Issues

1. **MongoDB not running:**
   ```bash
   # Start MongoDB (Windows)
   net start MongoDB
   
   # Start MongoDB (macOS/Linux)
   sudo systemctl start mongod
   ```

2. **Wrong connection details:**
   - Check your `.env` file in the `backend/` directory
   - Verify MongoDB is running on the expected host/port
   - Check firewall settings

3. **Authentication issues:**
   - Ensure username/password are correct
   - Check if authentication is required for your MongoDB setup

### Common Errors

- **"Connection refused"** - MongoDB is not running
- **"Authentication failed"** - Wrong username/password
- **"Database not found"** - Database name is incorrect

## Example Output

```
🚀 Jobfind Database Viewer (Simple)
========================================
🔌 Connecting to MongoDB at 127.0.0.1:27017...
✅ Connected to database: jobfind

📚 Collections in database:
   📁 users: 5 documents
   📁 properties: 12 documents
   📁 posts: 3 documents
   📁 messages: 8 documents
   📁 favorites: 15 documents
   📁 personal_access_tokens: 2 documents

📋 Data from users (showing 3 documents):
============================================================

📄 Document 1:
   name: John Doe
   email: john@example.com
   role: user
   email_verified_at: 2024-01-15 10:30:00
   ----------------------------------------
```

## Security Notes

- The scripts only read data from your database
- No data modification operations are performed
- Connection credentials are handled securely
- Consider using read-only database users for production environments

## Support

If you encounter issues:
1. Check that MongoDB is running
2. Verify your connection settings
3. Ensure all required packages are installed
4. Check the error messages for specific troubleshooting steps
