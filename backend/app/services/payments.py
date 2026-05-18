import os
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from app.models.user import User
from app.core.database import async_session_maker
from sqlalchemy import update

class PaymentService:
    """
    SHESH9094 PAYMENTS: Membership and subscription management.
    Handles the transition from Aspirant to Diamond status.
    """

    def __init__(self):
        self.stripe_key = os.getenv("STRIPE_SECRET_KEY")
        if self.stripe_key and "mock" not in self.stripe_key:
            try:
                import stripe
                stripe.api_key = self.stripe_key
                self.stripe_active = True
            except ImportError:
                self.stripe_active = False
        else:
            self.stripe_active = False

    async def initialize_diamond_checkout(self, user_id: int, plan_id: str) -> Dict[str, Any]:
        """
        Prepares a checkout session for the user using the real Stripe API.
        """
        print(f"[*] Initializing Diamond Checkout for User {user_id} [Plan: {plan_id}]")
        
        if not self.stripe_active:
            raise NotImplementedError("Stripe SDK is not installed or STRIPE_SECRET_KEY is missing/invalid. Cannot process real transactions.")
            
        import stripe
        try:
            # Create a real Stripe checkout session
            session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[{
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {
                            'name': 'SHESH9094 Diamond Intelligence Tier',
                        },
                        'unit_amount': 9900 if plan_id == 'annual' else 900,
                    },
                    'quantity': 1,
                }],
                mode='payment',
                success_url=f"https://app.shesh9094.ai/dashboard?upgrade=success&session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"https://app.shesh9094.ai/dashboard?upgrade=cancelled",
                client_reference_id=str(user_id)
            )
            return {
                "checkout_url": session.url,
                "transaction_id": session.id,
                "status": "pending_authorization"
            }
        except Exception as e:
            raise RuntimeError(f"Stripe Checkout Failed: {e}")

    async def grant_diamond_access(self, user_id: int):
        """
        Elevates a user to Diamond status in the database.
        """
        async with async_session_maker() as session:
            await session.execute(
                update(User)
                .where(User.id == user_id)
                .values(
                    is_premium=True,
                    role_clearance="DIAMOND",
                    subscription_id=f"SUB_{os.urandom(4).hex().upper()}"
                )
            )
            await session.commit()
            print(f"[+] User {user_id} successfully elevated to DIAMOND tier.")

    def calculate_renewal_date(self, period: str) -> datetime:
        """
        Determines when the next intelligence node fee is due.
        """
        if period == "monthly":
            return datetime.now() + timedelta(days=30)
        return datetime.now() + timedelta(days=365)

payment_service = PaymentService()
