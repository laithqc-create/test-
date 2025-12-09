"""
API Tests
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.config import settings

# Test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override get_db dependency
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def setup_module(module):
    """Setup test database"""
    Base.metadata.create_all(bind=engine)

def teardown_module(module):
    """Teardown test database"""
    Base.metadata.drop_all(bind=engine)

def test_health_check():
    """Test health check endpoint"""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_root_endpoint():
    """Test root endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert data["message"] == "SignalBot API"

def test_auth_register():
    """Test user registration"""
    user_data = {
        "email": "test@example.com",
        "password": "TestPass123",
        "first_name": "Test",
        "last_name": "User"
    }
    
    response = client.post("/api/auth/register", json=user_data)
    assert response.status_code == 200
    data = response.json()
    assert "token" in data
    assert "user" in data
    assert data["user"]["email"] == user_data["email"]

def test_auth_login():
    """Test user login"""
    # First register a user
    user_data = {
        "email": "login@example.com",
        "password": "LoginPass123",
        "first_name": "Login",
        "last_name": "User"
    }
    
    client.post("/api/auth/register", json=user_data)
    
    # Then login
    login_data = {
        "email": "login@example.com",
        "password": "LoginPass123"
    }
    
    response = client.post("/api/auth/login", json=login_data)
    assert response.status_code == 200
    data = response.json()
    assert "token" in data
    assert data["user"]["email"] == login_data["email"]

def test_protected_endpoint_without_token():
    """Test protected endpoint without token"""
    response = client.get("/api/auth/me")
    assert response.status_code == 401  # Unauthorized

def test_get_subscription_plans():
    """Test getting subscription plans"""
    # First login to get token
    user_data = {
        "email": "plans@example.com",
        "password": "PlansPass123",
        "first_name": "Plans",
        "last_name": "User"
    }
    
    client.post("/api/auth/register", json=user_data)
    
    login_data = {
        "email": "plans@example.com",
        "password": "PlansPass123"
    }
    
    login_response = client.post("/api/auth/login", json=login_data)
    token = login_response.json()["token"]
    
    # Test protected endpoint with token
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/payment/plans", headers=headers)
    
    assert response.status_code == 200
    data = response.json()
    assert "plans" in data
    assert "free" in data["plans"]
    assert "professional" in data["plans"]

def test_get_channels():
    """Test getting channels"""
    # Register and login
    user_data = {
        "email": "channels@example.com",
        "password": "ChannelsPass123",
        "first_name": "Channels",
        "last_name": "User"
    }
    
    client.post("/api/auth/register", json=user_data)
    
    login_data = {
        "email": "channels@example.com",
        "password": "ChannelsPass123"
    }
    
    login_response = client.post("/api/auth/login", json=login_data)
    token = login_response.json()["token"]
    
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/channels", headers=headers)
    
    assert response.status_code == 200
    data = response.json()
    assert "channels" in data
    assert "totalCount" in data

# Add more tests for other endpoints...

if __name__ == "__main__":
    pytest.main([__file__, "-v"])