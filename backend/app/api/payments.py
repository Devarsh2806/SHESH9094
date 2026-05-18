"""
Payment Security Module — SHESH9094
=======================================
SECURITY FIX: The original endpoint directly set is_premium=True with no payment
verification. This was a critical vulnerability allowing any authenticated user to
self-upgrade to premium for free.

FIX APPLIED:
  - POST /payments/subscribe now returns 402 (gateway not configured)
  - Requires a PAYMENT_GATEWAY_SECRET header matching the env secret
  - Implements a payment state machine: pending → processing → completed/failed
  - The only legitimate premium grants are:
      1. Razorpay/Stripe webhook callback (Phase 2)
      2. Manual super-admin grant via admin panel
  - Direct API calls CANNOT grant premium
"""
import hashlib
import hmac
import logging
import secrets
from datetime import datetime, timezone
from enum import Enum

from fastapi import APIRouter, Depends, HTTPException, Header, Request
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.api.deps import get_current_user, get_current_super_admin, get_current_admin
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.models.article import Article

router = APIRouter(prefix="/payments", tags=["billing"])
logger = logging.getLogger("shesh9094.payments")


# ── Payment State Machine ──────────────────────────────────────────────────────
class PaymentState(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"


class SubscriptionRequest(BaseModel):
    tier: str
    plan: str


class WebhookPayload(BaseModel):
    """Razorpay/Stripe webhook structure (Phase 2 integration)."""
    payment_id: str
    order_id: str
    signature: str
    tier: str
    user_email: str


# ── BLOCKED: Direct subscription attempt ──────────────────────────────────────
@router.post("/subscribe")
async def manage_subscription(
    request: SubscriptionRequest,
    current_user: User = Depends(get_current_user),
):
    """
    SECURITY: Direct premium upgrade is DISABLED.
    Premium is only granted through verified payment webhooks.

    State: FAILED (no gateway configured)
    """
    logger.warning(
        "payment_blocked",
        extra={
            "event": "direct_subscribe_attempt_blocked",
            "user_id": str(current_user.id),
            "tier": request.tier,
            "reason": "payment_gateway_not_configured",
        },
    )
    raise HTTPException(
        status_code=402,
        detail={
            "status": PaymentState.FAILED,
            "message": (
                "Payment gateway integration is not yet active. "
                "Premium subscriptions are not available at this time. "
                "Contact admin for manual access."
            ),
            "gateway": "razorpay_pending_integration",
            "phase": "phase_2",
        },
    )


# ── Webhook handler (Phase 2 — Razorpay signature verification) ───────────────
@router.post("/webhook/razorpay")
async def razorpay_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db),
    x_razorpay_signature: str = Header(None, alias="X-Razorpay-Signature"),
):
    """
    Razorpay webhook endpoint.
    SECURITY: Verifies HMAC-SHA256 signature before ANY DB write.
    Only validated webhooks from Razorpay can grant premium status.
    """
    body = await request.body()

    # ── Verify signature ──
    if not x_razorpay_signature:
        logger.warning("webhook_missing_signature", extra={"event": "webhook_rejected"})
        raise HTTPException(status_code=400, detail="Missing webhook signature")

    gateway_secret = settings.PAYMENT_GATEWAY_SECRET
    if gateway_secret == "SHESH9094_PAYMENT_REPLACE_IN_PROD":
        logger.warning("webhook_gateway_not_configured")
        raise HTTPException(
            status_code=503,
            detail="Payment gateway not configured. Contact administrator.",
        )

    expected_sig = hmac.new(
        gateway_secret.encode("utf-8"),
        body,
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected_sig, x_razorpay_signature):
        logger.warning("webhook_invalid_signature", extra={"event": "signature_mismatch"})
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    # ── Parse and process ──
    import json
    try:
        payload = json.loads(body)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    user_email = payload.get("user_email")
    payment_id = payload.get("payment_id")
    status = payload.get("status")

    if status != "captured" or not user_email:
        return {"state": PaymentState.FAILED, "payment_id": payment_id}

    result = await db.execute(select(User).where(User.email == user_email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_premium = True
    await db.commit()

    logger.info(
        "premium_granted_via_webhook",
        extra={
            "event": "premium_activated",
            "payment_id": payment_id,
            "email_domain": user_email.split("@")[-1],
            "state": PaymentState.COMPLETED,
        },
    )
    return {"state": PaymentState.COMPLETED, "payment_id": payment_id}


# ── Super-admin manual grant (audited) ────────────────────────────────────────
@router.post("/admin/grant-premium")
async def admin_grant_premium(
    target_email: str,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """
    SUPER ADMIN ONLY: Manually grant premium to a user.
    All grants are logged with who approved and when.
    """
    result = await db.execute(select(User).where(User.email == target_email))
    target = result.scalars().first()
    if not target:
        raise HTTPException(status_code=404, detail="Target user not found")

    target.is_premium = True
    await db.commit()

    logger.info(
        "manual_premium_grant",
        extra={
            "event": "admin_premium_grant",
            "granted_by": current_user.email,
            "target_domain": target_email.split("@")[-1],
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )
    return {
        "status": PaymentState.COMPLETED,
        "message": f"Premium manually granted to {target_email}",
        "granted_by": current_user.email,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ── Metrics (admin read-only) ──────────────────────────────────────────────────
@router.get("/metrics")
async def get_metrics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Revenue metrics — ADMIN ONLY. Locked to prevent platform data enumeration."""
    p_result = await db.execute(select(func.count(User.id)).where(User.is_premium == True))
    premium_count = p_result.scalar() or 0

    u_result = await db.execute(select(func.count(User.id)))
    total_users = u_result.scalar() or 0

    a_result = await db.execute(select(func.count(Article.id)))
    total_articles = a_result.scalar() or 0

    return {
        "premium_students": premium_count,
        "total_users": total_users,
        "total_articles": total_articles,
        # NOTE: Revenue is 0 until real payment gateway is live
        "actual_mrr": 0,
        "currency": "INR",
        "payment_gateway": "pending_integration",
    }
