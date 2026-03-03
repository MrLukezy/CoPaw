# -*- coding: utf-8 -*-
"""LLM request/response logging utilities.

This module provides logging functionality for LLM requests and responses,
writing to a rotating log file at ~/.copaw/llm_messages.log.
"""

import json
import logging
import os
from logging.handlers import RotatingFileHandler
from typing import Any, Optional

# Get or create the LLM logger
_llm_logger: Optional[logging.Logger] = None
_current_session_id: Optional[str] = None


def _get_llm_logger() -> logging.Logger:
    """Get or create the LLM messages logger with rotating file handler."""
    global _llm_logger
    if _llm_logger is not None:
        return _llm_logger

    _llm_logger = logging.getLogger("copaw.llm_messages")
    _llm_logger.setLevel(logging.DEBUG)
    _llm_logger.propagate = False

    # Only add handler if not already present
    if not _llm_logger.handlers:
        # Create log directory
        log_dir = os.path.expanduser("~/.copaw")
        os.makedirs(log_dir, exist_ok=True)
        log_file = os.path.join(log_dir, "llm_messages.log")

        # Rotating file handler: 10MB per file, keep 5 backups
        handler = RotatingFileHandler(
            log_file,
            maxBytes=10 * 1024 * 1024,
            backupCount=5,
            encoding="utf-8",
        )
        formatter = logging.Formatter(
            "%(asctime)s | %(levelname)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
        handler.setFormatter(formatter)
        _llm_logger.addHandler(handler)

    return _llm_logger


def _safe_serialize(obj: Any) -> str:
    """Safely serialize an object to JSON string."""
    try:
        return json.dumps(obj, ensure_ascii=False, default=str)
    except Exception:
        return str(obj)


def set_llm_log_session(session_id: Optional[str]) -> None:
    """Set the current session ID for LLM logging.

    Args:
        session_id: The session ID to associate with subsequent log entries
    """
    global _current_session_id
    _current_session_id = session_id


def get_llm_log_session() -> Optional[str]:
    """Get the current session ID for LLM logging.

    Returns:
        The current session ID, or None if not set
    """
    return _current_session_id


def log_llm_request(
    messages: Any,
    model_name: str = "",
    tools: Any = None,
) -> None:
    """Log an LLM request.

    Args:
        messages: The messages being sent to the LLM
        model_name: Name of the model being called
        tools: Optional tools/functions being passed
    """
    logger = _get_llm_logger()
    
    log_data = {
        "type": "request",
        "model": model_name,
        "session_id": _current_session_id,
        "messages": messages,
    }
    if tools is not None:
        log_data["tools"] = tools

    logger.info("REQUEST | %s", _safe_serialize(log_data))


def log_llm_response(
    response: Any,
    model_name: str = "",
) -> None:
    """Log an LLM response.

    Args:
        response: The response received from the LLM
        model_name: Name of the model that responded
    """
    logger = _get_llm_logger()

    log_data = {
        "type": "response",
        "model": model_name,
        "session_id": _current_session_id,
        "response": response,
    }

    logger.info("RESPONSE | %s", _safe_serialize(log_data))


__all__ = [
    "log_llm_request",
    "log_llm_response",
    "set_llm_log_session",
    "get_llm_log_session",
]
