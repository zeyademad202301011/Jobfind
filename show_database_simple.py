#!/usr/bin/env python3
"""
Simple Database Viewer for Jobfind Project
A lightweight script to view MongoDB data.
"""

import os
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import json

def load_env_vars():
    """Load environment variables from .env file if it exists."""
    env_file = os.path.join(os.path.dirname(__file__), 'backend', '.env')
    if os.path.exists(env_file):
        with open(env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    os.environ[key] = value

def connect_mongodb():
    """Connect to MongoDB."""
    try:
        # Load environment variables
        load_env_vars()
        
        # Get connection details
        host = os.getenv('DB_HOST', '127.0.0.1')
        port = int(os.getenv('DB_PORT', 27017))
        database = os.getenv('DB_DATABASE', 'jobfind')
        username = os.getenv('DB_USERNAME')
        password = os.getenv('DB_PASSWORD')
        
        print(f"🔌 Connecting to MongoDB at {host}:{port}...")
        
        # Build connection string
        if username and password:
            uri = f"mongodb://{username}:{password}@{host}:{port}/{database}"
        else:
            uri = f"mongodb://{host}:{port}/{database}"
        
        client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        db = client[database]
        
        print(f"✅ Connected to database: {database}")
        return client, db
        
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return None, None

def show_collections(db):
    """Show all collections and their document counts."""
    try:
        collections = db.list_collection_names()
        print(f"\n📚 Collections in database:")
        for collection in collections:
            count = db[collection].count_documents({})
            print(f"   📁 {collection}: {count} documents")
        return collections
    except Exception as e:
        print(f"❌ Error listing collections: {e}")
        return []

def show_collection_data(db, collection_name, limit=3):
    """Show data from a specific collection."""
    try:
        collection = db[collection_name]
        documents = list(collection.find().limit(limit))
        
        if not documents:
            print(f"   📭 No documents in {collection_name}")
            return
        
        print(f"\n📋 Data from {collection_name} (showing {len(documents)} documents):")
        print("=" * 60)
        
        for i, doc in enumerate(documents, 1):
            print(f"\n📄 Document {i}:")
            for key, value in doc.items():
                if key == '_id':
                    print(f"   {key}: {value}")
                elif isinstance(value, dict):
                    print(f"   {key}: {json.dumps(value, indent=4, default=str)}")
                elif isinstance(value, list):
                    if len(value) > 2:
                        print(f"   {key}: [{', '.join(str(v) for v in value[:2])}...] ({len(value)} items)")
                    else:
                        print(f"   {key}: {value}")
                else:
                    print(f"   {key}: {value}")
            print("-" * 40)
            
    except Exception as e:
        print(f"❌ Error showing data from {collection_name}: {e}")

def main():
    """Main function."""
    print("🚀 Jobfind Database Viewer (Simple)")
    print("=" * 40)
    
    # Connect to MongoDB
    client, db = connect_mongodb()
    if db is None:
        print("\n💡 Make sure MongoDB is running and accessible.")
        print("   Default connection: mongodb://127.0.0.1:27017")
        return
    
    try:
        # Show collections
        collections = show_collections(db)
        
        if not collections:
            print("❌ No collections found in database.")
            return
        
        # Show data for each collection
        for collection in collections:
            show_collection_data(db, collection)
        
        print(f"\n✅ Database viewing complete!")
        
    except KeyboardInterrupt:
        print("\n\n👋 Goodbye!")
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        if client:
            client.close()
            print("🔌 Connection closed.")

if __name__ == "__main__":
    main()
