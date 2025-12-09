"""
API routers
"""

from . import (
    auth, telegram, channels, parsing_rules, trading_rules,
    signals, accounts, payment, subscription, affiliate,
    system, analytics
)

__all__ = [
    "auth", "telegram", "channels", "parsing_rules", "trading_rules",
    "signals", "accounts", "payment", "subscription", "affiliate",
    "system", "analytics"
]