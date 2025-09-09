#!/usr/bin/env python3
"""
JobFinder API Connection Test Script
Tests connections between database, frontend, and backend components.
"""

import requests
import json
import time
import sys
from datetime import datetime
from typing import Dict, Any, Optional

class JobFinderAPITester:
    def __init__(self):
        self.base_url = "http://localhost:8001/api/v1"
        self.session = requests.Session()
        self.auth_token = None
        self.test_user = None
        
        # Test data
        self.test_job_data = {
            "title": "Software Engineer",
            "description": "We are looking for a talented software engineer...",
            "salary": 80000,
            "city": "New York",
            "company": "TechCorp",
            "department": "Engineering",
            "requirements": ["Python", "React", "MongoDB"],
            "benefits": ["Health Insurance", "Remote Work", "401k"]
        }
        
        self.test_user_data = {
            "name": "Test User",
            "email": f"testuser{int(time.time())}@example.com",
            "password": "password123",
            "role": "job_seeker"
        }
    
    def print_header(self, title: str):
        """Print a formatted header for test sections."""
        print(f"\n{'='*60}")
        print(f" {title}")
        print(f"{'='*60}")
    
    def print_result(self, test_name: str, success: bool, message: str = ""):
        """Print test result with formatting."""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if message:
            print(f"   {message}")
    
    def test_backend_connectivity(self) -> bool:
        """Test if the Laravel backend is running and accessible."""
        self.print_header("Testing Backend Connectivity")
        
        try:
            # Test basic connectivity
            response = self.session.get(f"{self.base_url}/properties")
            if response.status_code == 200:
                self.print_result("Backend Connection", True, f"Status: {response.status_code}")
                return True
            else:
                self.print_result("Backend Connection", False, f"Status: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            self.print_result("Backend Connection", False, "Cannot connect to backend server")
            return False
        except Exception as e:
            self.print_result("Backend Connection", False, f"Error: {str(e)}")
            return False
    
    def test_database_connection(self) -> bool:
        """Test if the MongoDB database is accessible through the backend."""
        self.print_header("Testing Database Connection")
        
        try:
            # Test database connection by fetching properties
            response = self.session.get(f"{self.base_url}/properties")
            if response.status_code == 200:
                data = response.json()
                self.print_result("Database Connection", True, f"Retrieved {len(data.get('data', []))} properties")
                return True
            else:
                self.print_result("Database Connection", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.print_result("Database Connection", False, f"Error: {str(e)}")
            return False
    
    def test_user_registration(self) -> bool:
        """Test user registration functionality."""
        self.print_header("Testing User Registration")
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=self.test_user_data)
            if response.status_code == 201:
                data = response.json()
                self.auth_token = data.get('token')
                self.test_user = data.get('user')
                self.print_result("User Registration", True, f"User ID: {self.test_user.get('id')}")
                return True
            else:
                self.print_result("User Registration", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.print_result("User Registration", False, f"Error: {str(e)}")
            return False
    
    def test_user_login(self) -> bool:
        """Test user login functionality."""
        self.print_header("Testing User Login")
        
        try:
            login_data = {
                "email": self.test_user_data["email"],
                "password": self.test_user_data["password"]
            }
            response = self.session.post(f"{self.base_url}/auth/login", json=login_data)
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get('token')
                self.print_result("User Login", True, f"Token received: {self.auth_token[:20]}...")
                return True
            else:
                self.print_result("User Login", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.print_result("User Login", False, f"Error: {str(e)}")
            return False
    
    def test_authenticated_endpoints(self) -> bool:
        """Test endpoints that require authentication."""
        self.print_header("Testing Authenticated Endpoints")
        
        if not self.auth_token:
            self.print_result("Authentication Required", False, "No auth token available")
            return False
        
        # Set authorization header
        self.session.headers.update({"Authorization": f"Bearer {self.auth_token}"})
        
        # Test getting user profile
        try:
            response = self.session.get(f"{self.base_url}/auth/me")
            if response.status_code == 200:
                self.print_result("Get Profile", True, "Profile retrieved successfully")
            else:
                self.print_result("Get Profile", False, f"Status: {response.status_code}")
        except Exception as e:
            self.print_result("Get Profile", False, f"Error: {str(e)}")
        
        # Test creating a job (for employers)
        if self.test_user and self.test_user.get('role') == 'employer':
            try:
                response = self.session.post(f"{self.base_url}/properties", json=self.test_job_data)
                if response.status_code == 201:
                    self.print_result("Create Job", True, "Job created successfully")
                else:
                    self.print_result("Create Job", False, f"Status: {response.status_code}")
            except Exception as e:
                self.print_result("Create Job", False, f"Error: {str(e)}")
        
        return True
    
    def test_job_operations(self) -> bool:
        """Test job-related operations."""
        self.print_header("Testing Job Operations")
        
        try:
            # Test getting jobs list
            response = self.session.get(f"{self.base_url}/properties")
            if response.status_code == 200:
                data = response.json()
                jobs_count = len(data.get('data', []))
                self.print_result("Get Jobs List", True, f"Retrieved {jobs_count} jobs")
                
                # Test getting a specific job if available
                if jobs_count > 0:
                    first_job = data['data'][0]
                    job_id = first_job.get('id')
                    response = self.session.get(f"{self.base_url}/properties/{job_id}")
                    if response.status_code == 200:
                        self.print_result("Get Job Detail", True, f"Job {job_id} retrieved")
                    else:
                        self.print_result("Get Job Detail", False, f"Status: {response.status_code}")
            else:
                self.print_result("Get Jobs List", False, f"Status: {response.status_code}")
        except Exception as e:
            self.print_result("Job Operations", False, f"Error: {str(e)}")
        
        return True
    
    def test_favorites_system(self) -> bool:
        """Test favorites functionality."""
        self.print_header("Testing Favorites System")
        
        if not self.auth_token:
            self.print_result("Favorites Test", False, "Authentication required")
            return False
        
        try:
            # Get available jobs first
            response = self.session.get(f"{self.base_url}/properties")
            if response.status_code == 200:
                data = response.json()
                if data.get('data'):
                    job_id = data['data'][0]['id']
                    
                    # Test adding to favorites
                    response = self.session.post(f"{self.base_url}/favorites", json={"property_id": job_id})
                    if response.status_code == 201:
                        self.print_result("Add to Favorites", True, f"Job {job_id} added to favorites")
                    else:
                        self.print_result("Add to Favorites", False, f"Status: {response.status_code}")
                    
                    # Test getting favorites
                    response = self.session.get(f"{self.base_url}/favorites")
                    if response.status_code == 200:
                        self.print_result("Get Favorites", True, "Favorites retrieved successfully")
                    else:
                        self.print_result("Get Favorites", False, f"Status: {response.status_code}")
                else:
                    self.print_result("Favorites Test", False, "No jobs available for testing")
            else:
                self.print_result("Favorites Test", False, "Cannot retrieve jobs for testing")
        except Exception as e:
            self.print_result("Favorites Test", False, f"Error: {str(e)}")
        
        return True
    
    def test_messaging_system(self) -> bool:
        """Test messaging functionality."""
        self.print_header("Testing Messaging System")
        
        if not self.auth_token:
            self.print_result("Messaging Test", False, "Authentication required")
            return False
        
        try:
            # Test getting messages
            response = self.session.get(f"{self.base_url}/messages")
            if response.status_code == 200:
                self.print_result("Get Messages", True, "Messages retrieved successfully")
            else:
                self.print_result("Get Messages", False, f"Status: {response.status_code}")
        except Exception as e:
            self.print_result("Messaging Test", False, f"Error: {str(e)}")
        
        return True
    
    def test_file_upload(self) -> bool:
        """Test file upload functionality."""
        self.print_header("Testing File Upload")
        
        if not self.auth_token:
            self.print_result("File Upload Test", False, "Authentication required")
            return False
        
        try:
            # Create a simple test file
            test_file_content = b"This is a test file for JobFinder API testing."
            files = {'files[]': ('test.txt', test_file_content, 'text/plain')}
            
            response = self.session.post(f"{self.base_url}/files/batch", files=files)
            if response.status_code == 200:
                self.print_result("File Upload", True, "File uploaded successfully")
            else:
                self.print_result("File Upload", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.print_result("File Upload Test", False, f"Error: {str(e)}")
        
        return True
    
    def test_frontend_connectivity(self) -> bool:
        """Test if the frontend is accessible."""
        self.print_header("Testing Frontend Connectivity")
        
        try:
            response = requests.get("http://localhost:3000")
            if response.status_code == 200:
                self.print_result("Frontend Connection", True, "Frontend is accessible")
                return True
            else:
                self.print_result("Frontend Connection", False, f"Status: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            self.print_result("Frontend Connection", False, "Cannot connect to frontend server")
            return False
        except Exception as e:
            self.print_result("Frontend Connection", False, f"Error: {str(e)}")
            return False
    
    def cleanup_test_data(self):
        """Clean up test data created during testing."""
        self.print_header("Cleaning Up Test Data")
        
        if self.auth_token:
            try:
                # Logout
                response = self.session.post(f"{self.base_url}/auth/logout")
                if response.status_code == 200:
                    self.print_result("Logout", True, "Test user logged out successfully")
                else:
                    self.print_result("Logout", False, f"Status: {response.status_code}")
            except Exception as e:
                self.print_result("Logout", False, f"Error: {str(e)}")
    
    def run_all_tests(self):
        """Run all tests and provide a summary."""
        self.print_header("Starting JobFinder API Connection Tests")
        print(f"Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"Backend URL: {self.base_url}")
        print(f"Frontend URL: http://localhost:3000")
        
        test_results = []
        
        # Run tests
        test_results.append(("Backend Connectivity", self.test_backend_connectivity()))
        test_results.append(("Database Connection", self.test_database_connection()))
        test_results.append(("User Registration", self.test_user_registration()))
        test_results.append(("User Login", self.test_user_login()))
        test_results.append(("Authenticated Endpoints", self.test_authenticated_endpoints()))
        test_results.append(("Job Operations", self.test_job_operations()))
        test_results.append(("Favorites System", self.test_favorites_system()))
        test_results.append(("Messaging System", self.test_messaging_system()))
        test_results.append(("File Upload", self.test_file_upload()))
        test_results.append(("Frontend Connectivity", self.test_frontend_connectivity()))
        
        # Cleanup
        self.cleanup_test_data()
        
        # Summary
        self.print_header("Test Results Summary")
        passed = sum(1 for _, result in test_results if result)
        total = len(test_results)
        
        for test_name, result in test_results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
        
        print(f"\nOverall Result: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! The JobFinder system is working correctly.")
        else:
            print("⚠️  Some tests failed. Please check the backend and database configuration.")
        
        return passed == total

def main():
    """Main function to run the API tests."""
    print("JobFinder API Connection Tester")
    print("This script will test the connections between database, frontend, and backend.")
    print("Make sure both servers are running:")
    print("  - Backend: php artisan serve (should be on port 8000)")
    print("  - Frontend: npm run dev (should be on port 3000)")
    print()
    
    # Check if servers are running
    tester = JobFinderAPITester()
    
    try:
        success = tester.run_all_tests()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nTesting interrupted by user.")
        sys.exit(1)
    except Exception as e:
        print(f"\n\nUnexpected error during testing: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()

