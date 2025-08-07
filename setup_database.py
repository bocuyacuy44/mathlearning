#!/usr/bin/env python3
"""
Script untuk setup database PostgreSQL
Jalankan script ini setelah PostgreSQL terinstall dan database dibuat
"""

import sys
import os
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

def test_database_connection():
    """Test koneksi ke database"""
    try:
        from database import engine
        connection = engine.connect()
        print("✅ Database connection successful!")
        connection.close()
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print("\n💡 Tips untuk memperbaiki:")
        print("1. Pastikan PostgreSQL service berjalan")
        print("2. Check apakah database 'mathtraining_db' sudah dibuat")
        print("3. Verifikasi username/password di backend/.env")
        print("4. Contoh connection string: postgresql://postgres:password@localhost/mathtraining_db")
        return False

def create_tables():
    """Buat tabel-tabel database"""
    try:
        from database import engine
        import models
        
        print("Creating database tables...")
        models.Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully!")
        return True
    except Exception as e:
        print(f"❌ Failed to create tables: {e}")
        return False

def create_admin_user():
    """Buat user admin default"""
    try:
        from database import SessionLocal
        from models import User
        from passlib.context import CryptContext
        
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        db = SessionLocal()
        
        # Check if admin user already exists
        admin_user = db.query(User).filter(User.email == "admin@mathtraining.com").first()
        if admin_user:
            print("ℹ️ Admin user already exists")
            db.close()
            return True
        
        # Create admin user
        hashed_password = pwd_context.hash("admin123")
        admin_user = User(
            email="admin@mathtraining.com",
            full_name="Administrator",
            hashed_password=hashed_password,
            role="admin"
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        # Create user stats for admin
        from models import UserStats
        admin_stats = UserStats(user_id=admin_user.id)
        db.add(admin_stats)
        db.commit()
        
        db.close()
        
        print("✅ Admin user created successfully!")
        print("📧 Email: admin@mathtraining.com")
        print("🔑 Password: admin123")
        print("⚠️ Ubah password setelah login pertama!")
        return True
        
    except Exception as e:
        print(f"❌ Failed to create admin user: {e}")
        return False

def main():
    print("🔧 Math Training App - Database Setup")
    print("=" * 50)
    
    # Test connection
    print("\n1. Testing database connection...")
    if not test_database_connection():
        return
    
    # Create tables
    print("\n2. Creating database tables...")
    if not create_tables():
        return
    
    # Create admin user
    print("\n3. Creating admin user...")
    if not create_admin_user():
        return
    
    print("\n🎉 Database setup completed successfully!")
    print("\nNext steps:")
    print("1. cd backend")
    print("2. python -m uvicorn main:app --reload")
    print("3. Open http://localhost:8001/docs untuk test API")

if __name__ == "__main__":
    main()