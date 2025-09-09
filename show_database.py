#!/usr/bin/env python3
"""
Database Viewer Script for Jobfind Project
This script connects to MongoDB and displays all collections and their data.
"""

import os
import sys
from datetime import datetime
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import json
from typing import Any, Dict, List

class DatabaseViewer:
    def __init__(self):
        self.client = None
        self.db = None
        self.collections = [
            'users', 'properties', 'posts', 'messages', 
            'favorites', 'personal_access_tokens'
        ]
        
    def connect_to_mongodb(self) -> bool:
        """Connect to MongoDB using environment variables or defaults."""
        try:
            # Try to get connection details from environment variables
            host = os.getenv('DB_HOST', '127.0.0.1')
            port = int(os.getenv('DB_PORT', 27017))
            database = os.getenv('DB_DATABASE', 'jobfind')
            username = os.getenv('DB_USERNAME')
            password = os.getenv('DB_PASSWORD')
            
            # Build connection string
            if username and password:
                connection_string = f"mongodb://{username}:{password}@{host}:{port}/{database}"
            else:
                connection_string = f"mongodb://{host}:{port}/{database}"
            
            print(f"🔌 Connecting to MongoDB at {host}:{port}...")
            self.client = MongoClient(connection_string, serverSelectionTimeoutMS=5000)
            
            # Test connection
            self.client.admin.command('ping')
            self.db = self.client[database]
            print(f"✅ Successfully connected to database: {database}")
            return True
            
        except (ConnectionFailure, ServerSelectionTimeoutError) as e:
            print(f"❌ Failed to connect to MongoDB: {e}")
            print("\n💡 Troubleshooting tips:")
            print("1. Make sure MongoDB is running")
            print("2. Check if the connection details are correct")
            print("3. Verify firewall settings")
            print("4. Try using default connection: mongodb://127.0.0.1:27017")
            return False
        except Exception as e:
            print(f"❌ Unexpected error: {e}")
            return False
    
    def format_value(self, value: Any) -> str:
        """Format values for better display."""
        if isinstance(value, datetime):
            return value.strftime("%Y-%m-%d %H:%M:%S")
        elif isinstance(value, dict):
            return json.dumps(value, indent=2, default=str)
        elif isinstance(value, list):
            if len(value) > 3:
                return f"[{', '.join(str(v) for v in value[:3])}...] ({len(value)} items)"
            return f"[{', '.join(str(v) for v in value)}]"
        elif value is None:
            return "null"
        else:
            return str(value)
    
    def display_collection_info(self, collection_name: str):
        """Display basic information about a collection."""
        try:
            collection = self.db[collection_name]
            count = collection.count_documents({})
            print(f"\n📊 Collection: {collection_name}")
            print(f"   📈 Total documents: {count}")
            
            if count > 0:
                # Show sample document structure
                sample_doc = collection.find_one()
                if sample_doc:
                    print(f"   📋 Sample document structure:")
                    for key, value in sample_doc.items():
                        if key != '_id':  # Skip MongoDB's _id field
                            formatted_value = self.format_value(value)
                            print(f"      {key}: {formatted_value}")
                            
        except Exception as e:
            print(f"❌ Error accessing collection {collection_name}: {e}")
    
    def display_collection_data(self, collection_name: str, limit: int = 5):
        """Display actual data from a collection."""
        try:
            collection = self.db[collection_name]
            documents = list(collection.find().limit(limit))
            
            if not documents:
                print(f"   📭 No documents found in {collection_name}")
                return
            
            print(f"\n📋 Data from {collection_name} (showing up to {limit} documents):")
            print("=" * 80)
            
            for i, doc in enumerate(documents, 1):
                print(f"\n📄 Document {i}:")
                for key, value in doc.items():
                    if key == '_id':
                        print(f"   {key}: {value}")
                    else:
                        formatted_value = self.format_value(value)
                        print(f"   {key}: {formatted_value}")
                print("-" * 40)
                
        except Exception as e:
            print(f"❌ Error displaying data from {collection_name}: {e}")
    
    def show_database_stats(self):
        """Show database statistics."""
        try:
            stats = self.db.command("dbStats")
            print(f"\n📊 Database Statistics:")
            print(f"   Database: {stats['db']}")
            print(f"   Collections: {stats['collections']}")
            print(f"   Data size: {stats['dataSize']} bytes")
            print(f"   Storage size: {stats['storageSize']} bytes")
            print(f"   Indexes: {stats['indexes']}")
            print(f"   Index size: {stats['indexSize']} bytes")
            
        except Exception as e:
            print(f"❌ Error getting database stats: {e}")
    
    def show_collections_list(self):
        """Show all collections in the database."""
        try:
            collections = self.db.list_collection_names()
            print(f"\n📚 Available Collections:")
            for collection in collections:
                count = self.db[collection].count_documents({})
                print(f"   📁 {collection}: {count} documents")
                
        except Exception as e:
            print(f"❌ Error listing collections: {e}")
    
    def run(self):
        """Main method to run the database viewer."""
        print("🚀 Jobfind Database Viewer")
        print("=" * 50)
        
        if not self.connect_to_mongodb():
            return
        
        try:
            # Show database overview
            self.show_database_stats()
            self.show_collections_list()
            
            # Show collection information
            for collection_name in self.collections:
                self.display_collection_info(collection_name)
            
            # Ask user if they want to see detailed data
            print(f"\n🔍 Would you like to see detailed data from collections?")
            print("   Enter collection name (or 'all' for all collections, 'quit' to exit):")
            
            while True:
                try:
                    user_input = input("   Collection name: ").strip().lower()
                    
                    if user_input == 'quit':
                        break
                    elif user_input == 'all':
                        for collection_name in self.collections:
                            self.display_collection_data(collection_name)
                    elif user_input in self.collections:
                        self.display_collection_data(user_input)
                    elif user_input:
                        print(f"   ❌ Collection '{user_input}' not found. Available: {', '.join(self.collections)}")
                    else:
                        print("   💡 Available collections:", ', '.join(self.collections))
                        
                except KeyboardInterrupt:
                    print("\n\n👋 Goodbye!")
                    break
                except EOFError:
                    print("\n\n👋 Goodbye!")
                    break
                    
        except Exception as e:
            print(f"❌ Error during execution: {e}")
        finally:
            if self.client:
                self.client.close()
                print("\n🔌 Database connection closed.")

def main():
    """Main entry point."""
    viewer = DatabaseViewer()
    viewer.run()

if __name__ == "__main__":
    main()
