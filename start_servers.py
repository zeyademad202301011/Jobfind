#!/usr/bin/env python3
"""
JobFinder Server Starter Script
Helps start both backend and frontend servers.
"""

import subprocess
import time
import sys
import os
from pathlib import Path

def print_header(title):
    """Print a formatted header."""
    print(f"\n{'='*60}")
    print(f" {title}")
    print(f"{'='*60}")

def check_port_available(port):
    """Check if a port is available."""
    import socket
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind(('localhost', port))
            return True
        except OSError:
            return False

def start_backend_server():
    """Start the Laravel backend server."""
    print_header("Starting Backend Server (Laravel)")
    
    if not check_port_available(8000):
        print("❌ Port 8000 is already in use. Backend server might be running.")
        return None
    
    print("Starting Laravel backend server on port 8000...")
    print("Command: php artisan serve")
    
    try:
        # Change to backend directory
        backend_dir = Path("backend")
        if not backend_dir.exists():
            print("❌ Backend directory not found!")
            return None
        
        # Start backend server
        process = subprocess.Popen(
            ["php", "artisan", "serve"],
            cwd=backend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Wait a bit for server to start
        time.sleep(3)
        
        if process.poll() is None:
            print("✅ Backend server started successfully!")
            print(f"   Process ID: {process.pid}")
            print("   URL: http://localhost:8000")
            return process
        else:
            stdout, stderr = process.communicate()
            print("❌ Failed to start backend server:")
            print(f"   STDOUT: {stdout}")
            print(f"   STDERR: {stderr}")
            return None
            
    except FileNotFoundError:
        print("❌ PHP not found! Make sure PHP is installed and in your PATH.")
        return None
    except Exception as e:
        print(f"❌ Error starting backend server: {str(e)}")
        return None

def start_frontend_server():
    """Start the React frontend server."""
    print_header("Starting Frontend Server (React)")
    
    if not check_port_available(3000):
        print("❌ Port 3000 is already in use. Frontend server might be running.")
        return None
    
    print("Starting React frontend server on port 3000...")
    print("Command: npm run dev")
    
    try:
        # Change to frontend directory
        frontend_dir = Path("frontend")
        if not frontend_dir.exists():
            print("❌ Frontend directory not found!")
            return None
        
        # Check if node_modules exists
        if not (frontend_dir / "node_modules").exists():
            print("Installing frontend dependencies...")
            subprocess.run(["npm", "install"], cwd=frontend_dir, check=True)
        
        # Start frontend server
        process = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Wait a bit for server to start
        time.sleep(5)
        
        if process.poll() is None:
            print("✅ Frontend server started successfully!")
            print(f"   Process ID: {process.pid}")
            print("   URL: http://localhost:3000")
            return process
        else:
            stdout, stderr = process.communicate()
            print("❌ Failed to start frontend server:")
            print(f"   STDOUT: {stdout}")
            print(f"   STDERR: {stderr}")
            return None
            
    except FileNotFoundError:
        print("❌ Node.js/npm not found! Make sure Node.js is installed and in your PATH.")
        return None
    except Exception as e:
        print(f"❌ Error starting frontend server: {str(e)}")
        return None

def check_servers():
    """Check if both servers are running."""
    print_header("Checking Server Status")
    
    import requests
    
    # Check backend
    try:
        response = requests.get("http://localhost:8000/api/v1/properties", timeout=5)
        if response.status_code == 200:
            print("✅ Backend server is running (port 8000)")
        else:
            print(f"⚠️  Backend server responded with status {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Backend server is not running (port 8000)")
    except Exception as e:
        print(f"❌ Error checking backend: {str(e)}")
    
    # Check frontend
    try:
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print("✅ Frontend server is running (port 3000)")
        else:
            print(f"⚠️  Frontend server responded with status {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Frontend server is not running (port 3000)")
    except Exception as e:
        print(f"❌ Error checking frontend: {str(e)}")

def main():
    """Main function to start servers."""
    print("🚀 JobFinder Server Starter")
    print("This script will help start both backend and frontend servers.")
    print()
    
    # Check current directory
    current_dir = Path.cwd()
    print(f"Current directory: {current_dir}")
    
    if not (current_dir / "backend").exists() or not (current_dir / "frontend").exists():
        print("❌ Please run this script from the JobFinder project root directory!")
        print("   Make sure both 'backend' and 'frontend' directories exist.")
        sys.exit(1)
    
    # Start servers
    backend_process = start_backend_server()
    frontend_process = subprocess.Popen
    
    if backend_process:
        print("\n⏳ Waiting for backend to fully start...")
        time.sleep(2)
    
    frontend_process = start_frontend_server()
    
    if frontend_process:
        print("\n⏳ Waiting for frontend to fully start...")
        time.sleep(3)
    
    # Check server status
    check_servers()
    
    print_header("Server Management")
    if backend_process or frontend_process:
        print("Servers are running! Press Ctrl+C to stop all servers.")
        print("\nTo stop servers manually:")
        if backend_process:
            print(f"   Backend: kill {backend_process.pid}")
        if frontend_process:
            print(f"   Frontend: kill {frontend_process.pid}")
        
        try:
            # Keep the script running
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n\n🛑 Stopping servers...")
            
            if backend_process:
                backend_process.terminate()
                print("✅ Backend server stopped")
            
            if frontend_process:
                frontend_process.terminate()
                print("✅ Frontend server stopped")
            
            print("All servers stopped. Goodbye!")
    else:
        print("❌ Failed to start servers. Please check the error messages above.")
        sys.exit(1)

if __name__ == "__main__":
    main()

