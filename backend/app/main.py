"""
FastAPI application main entry point
"""
import logging
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
from typing import Dict, Any

from app.services.mt4_server import MT4Server
from app.services.ctrader_client import CTraderClient, CTraderManager
from app.config import settings
from app.api import (
    auth, telegram, channels, parsing_rules, trading_rules,
    signals, accounts, payment, subscription, affiliate,
    system, analytics
)

# FIXED: Import from the correct database module
from app.database.database import engine, get_db
from app.database.models import Base
from app.api.dependencies import get_current_user  # FIXED: Import from dependencies

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create database tables
Base.metadata.create_all(bind=engine)

# Security
security = HTTPBearer()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup/shutdown events"""
    # Startup
    logger.info("Starting SignalBot Backend...")
    
    # Initialize MT4 Server
    app.state.mt4_server = MT4Server()
    app.state.mt4_server.start()
    
    # Initialize cTrader Manager
    app.state.ctrader_manager = CTraderManager()
    yield
    
    # Shutdown
    logger.info("Shutting down SignalBot Backend...")
    app.state.mt4_server.stop()
    await app.state.ctrader_manager.disconnect_all()

# Create FastAPI app - FIXED: Enable docs in development
app = FastAPI(
    title="SignalBot API",
    description="Telegram to MT5 Signal Copier Backend API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",  # FIXED: Always enable docs
    redoc_url="/redoc",  # FIXED: Always enable redoc
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # FIXED: Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with authentication
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(telegram.router, prefix="/api/telegram", tags=["Telegram"])
app.include_router(channels.router, prefix="/api/channels", tags=["Channels"])
app.include_router(parsing_rules.router, prefix="/api/parsing-rules", tags=["Parsing Rules"])
app.include_router(trading_rules.router, prefix="/api/trading-rules", tags=["Trading Rules"])
app.include_router(signals.router, prefix="/api/signals", tags=["Signals"])
app.include_router(accounts.router, prefix="/api/accounts", tags=["Accounts"])
app.include_router(payment.router, prefix="/api/payment", tags=["Payment"])
app.include_router(subscription.router, prefix="/api/subscription", tags=["Subscription"])
app.include_router(affiliate.router, prefix="/api/affiliate", tags=["Affiliate"])
app.include_router(system.router, prefix="/api/system", tags=["System"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": "2024-01-15T10:30:00Z"
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "SignalBot API",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True  # FIXED: Enable reload for development
    )