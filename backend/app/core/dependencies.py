# ── SHESH9094 Dependency Shim ──
# All auth dependencies live in app.api.deps (canonical).
# This file re-exports them for any legacy imports from app.core.dependencies.

from app.api.deps import (  # noqa: F401
    get_current_user,
    get_current_active_user,
    get_current_admin,
    oauth2_scheme,
)
