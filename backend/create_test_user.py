"""
Create test users with SHA256 password hashing (works with Python 3.14)
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.database.models import User, UserRole
import hashlib
import secrets

def hash_password_simple(password: str) -> str:
    """Hash password using SHA256 with salt"""
    salt = secrets.token_hex(16)
    hashed = hashlib.sha256((password + salt).encode()).hexdigest()
    return f"sha256${salt}${hashed}"

def create_users():
    db = SessionLocal()
    try:
        # Test users with simple passwords for development
        users = [
            {
                "email": "test@example.com",
                "first_name": "Test",
                "last_name": "User",
                "password": "test123",  # Simple for development
                "role": UserRole.USER
            },
            {
                "email": "admin@example.com",
                "first_name": "Admin", 
                "last_name": "User",
                "password": "admin123",
                "role": UserRole.ADMIN
            }
        ]
        
        for user_data in users:
            # Delete existing user if any
            existing = db.query(User).filter(User.email == user_data["email"]).first()
            if existing:
                db.delete(existing)
                db.commit()
            
            # Create new user
            user = User(
                email=user_data["email"],
                first_name=user_data["first_name"],
                last_name=user_data["last_name"],
                password_hash=hash_password_simple(user_data["password"]),
                role=user_data["role"],
                is_active=True
            )
            db.add(user)
            print(f"✅ Created user: {user_data['email']}")
        
        db.commit()
        
        print("\n✅ All users created!")
        print("\n🔑 Test Credentials:")
        print("   User:  test@example.com / test123")
        print("   Admin: admin@example.com / admin123")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_users()