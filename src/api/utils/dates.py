from datetime import datetime
from zoneinfo import ZoneInfo

from flask import current_app

DEFAULT_TIMEZONE = "America/Port-au-Prince"


def store_today():
    """The date in Haiti, not on the server.
    At 8 pm in Haiti a UTC server already thinks it is tomorrow."""
    tz = ZoneInfo(current_app.config.get("STORE_TIMEZONE", DEFAULT_TIMEZONE))
    return datetime.now(tz).date()
